#!/usr/bin/env python3
"""Build an isolated pagination/baseurl/serialization fixture; requires Docker."""

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--local', action='store_true', help='Use the installed Ruby instead of Docker')
parser.add_argument('--demo', action='store_true', help='Save an isolated local portfolio demo under tests/artifacts')
parser.add_argument('--examples', type=Path, help='Optional external directory containing article/ and notebook/ fixtures')
args = parser.parse_args()
with tempfile.TemporaryDirectory(prefix="int29-jekyll-regression-") as temporary:
    source = Path(temporary) / "source"
    shutil.copytree(repo, source, ignore=shutil.ignore_patterns(
        ".git", ".idea", "_site", ".jekyll-cache", ".jekyll-metadata",
        "node_modules", "vendor", "artifacts", "*.pptx", "__pycache__"
    ))
    (source / "fixture.yml").write_text('paginate: 2\nbaseurl: /preview\n', encoding="utf-8")
    title = 'Quotes "and" \\frac{a}{b} <q>한글</q>'
    posts = source / "_posts"
    posts.mkdir(exist_ok=True)
    # Regression cases are created only inside the temporary fixture.
    for n in range(4):
        (posts / f'2024-07-0{n+1}-fixture-blog-{n}.md').write_text(
            f'---\ntitle: Fixture {n}\ncategories: [ML, 데이터분석]\n---\n', encoding='utf-8')
    (posts / '2024-07-05-fixture-project.md').write_text(
        '---\ntitle: Fixture project\nproject_id: fixture-project\nproject_title: Fixture project\ncategories: [Kaggle]\n---\n', encoding='utf-8')
    for n in range(2):
        (posts / f'2024-07-0{n+6}-fixture-record-{n}.md').write_text(
            f'---\ntitle: Record {n}\nproject_ref: fixture-project\nlog_branch: true\ncategories: [Kaggle]\n---\n', encoding='utf-8')
    (posts / "2024-08-11-review-special.md").write_text(
        '---\ntitle: ' + json.dumps(title, ensure_ascii=False) + '\ncategories: [ML]\nkind: paper\n---\n'
        '직렬화 확인: \\frac{a}{b}, "quotes", C:\\users\\blog\n', encoding="utf-8"
    )
    (posts / "2024-08-12-review-hidden.md").write_text(
        '---\ntitle: hidden-search-canary\ncategories: [ML, DL]\nkind: concept\nhidden: true\n---\n'
        'hidden-search-canary\n', encoding="utf-8"
    )
    (posts / "2024-08-13-review-dev.md").write_text(
        '---\ntitle: Analytics API\nproject_label: 백엔드 · 예시\nproject_question: 여러 서비스에서 같은 지표를 어떻게 조회할까?\nproject_overview: 기간과 집계 단위를 지정하면 일별 지표를 반환하는 API를 설계했습니다.\ndescription: 지표 조회 API\ntags: [SQL, FastAPI]\ncategories: [Dev, Projects]\n---\n개발 환경 기록\n', encoding="utf-8"
    )
    examples = [
        ('Document Search', '문서 검색과 답변 근거 확인', 'FastAPI, RAG'),
        ('Model Serving API', '실시간 추론 요청 처리', 'Python, Redis'),
        ('Demand Forecast', '상품별 판매 수요 예측', 'LightGBM, MLflow'),
        ('Event Pipeline', '사용자 행동 로그 처리', 'Kafka, SQL'),
        ('Data Quality', '데이터 품질 검증', 'Python, SQL'),
    ]
    fields = ['AI', '백엔드', '머신러닝', '데이터 엔지니어링', '데이터 엔지니어링']
    summaries = [
        ('답변의 근거를 원문에서 바로 확인할 수 있을까?', '문서를 문단별로 색인하고 답변에 인용한 문장과 원문 링크를 함께 표시했습니다.'),
        ('같은 추론 요청을 매번 처리해야 할까?', '모델 버전과 입력값을 기준으로 Redis에 추론 결과를 저장했습니다.'),
        ('다음 주에 상품별로 얼마나 팔릴까?', '요일과 행사 정보를 반영한 모델을 만들고 주 단위로 예측 오차를 비교했습니다.'),
        ('늦게 도착한 이벤트는 어느 날에 집계할까?', '수집 시각과 발생 시각을 분리하고 지연된 로그가 속한 날짜의 집계를 갱신했습니다.'),
        ('대시보드에 반영되기 전에 오류를 찾을 수 있을까?', '적재 단계에서 누락된 값과 중복 키를 검사하고 문제가 생긴 행을 따로 기록했습니다.'),
    ]
    for i, (name, description, tools) in enumerate(examples):
        (posts / f"2024-08-{19-i}-sample-{i}.md").write_text(
            f"---\ntitle: {name}\nproject_label: {fields[i]} · 예시\ncategories: [Projects]\n"
            f"project_question: {summaries[i][0]}\nproject_overview: {summaries[i][1]}\ndescription: {description}\ntags: [{tools}]\n---\n", encoding="utf-8"
        )
    build = ['bundle', '_2.5.22_', 'exec', 'jekyll', 'build',
             '--config', '_config.yml,fixture.yml', '--strict_front_matter', '--trace']
    if args.local:
        subprocess.run(build, cwd=source, env={**os.environ, 'JEKYLL_ENV': 'production'}, check=True)
    else:
        command = ['docker', 'compose', 'run', '--rm', '--no-deps',
                   '-v', f'{source}:/srv/jekyll', '-e', 'JEKYLL_ENV=production',
                   'jekyll', 'sh', '-c', 'bundle install && ' + ' '.join(build)]
        subprocess.run(command, check=True)
    output = source / "_site"
    menu = (output / 'posts/index.html').read_text().split('id="nav-research"')[1].split('</details>')[0]
    assert '데이터분석' in menu and '딥러닝' not in menu and 'Kaggle' not in menu
    assert 'Fixture 0' in (output / 'posts/category' / '데이터분석'.encode().hex() / 'index.html').read_text()
    assert not (output / 'assets/search.json').exists()
    assert 'hidden-search-canary' not in (output / 'ML.html').read_text()
    assert 'review-dev' not in (output / 'projects/dev/index.html').read_text().split('<main', 1)[1]
    assert (output / 'posts/page3/index.html').is_file()
    assert '/preview/review-special/' in (output / 'ml/papers/index.html').read_text()
    assert '/preview/review-special/' not in (output / 'ml/practice/index.html').read_text()
    assert '아직 등록된 글이 없습니다.' in (output / 'dl/concepts/index.html').read_text()
    recent_projects = (output / 'projects/index.html').read_text().split('<main', 1)[1]
    assert recent_projects.count('class="fork"') >= 1
    assert recent_projects.count('href="/preview/review-dev/"') == 1
    subprocess.run(['python3', str(repo / 'scripts/check_site.py'), str(output), '--baseurl', '/preview'], check=True)
    # The browser also checks page 3 -> page 1 under the project prefix.
    subprocess.run([os.environ.get('NODE_BINARY', 'node'), str(repo / 'tests/browser.cjs'), str(output), '/preview'], check=True)
    if args.demo:
        (source / 'fixture.yml').write_text('paginate: 10\nbaseurl: /preview\n')
        for n, (category, kind, title) in enumerate([
            ('ML', 'concept', '편향과 분산은 왜 함께 줄이기 어려울까'),
            ('DL', 'paper', 'ResNet 논문 읽기 — 잔차 연결의 역할'),
            ('ML', 'paper', 'XGBoost 논문으로 이해하는 트리 부스팅'),
            ('LLM', 'concept', 'KV 캐시는 무엇을 저장할까'),
        ]):
            (posts / f'2024-07-0{n+1}-fixture-blog-{n}.md').write_text(
                f'---\ntitle: {title}\ncategories: [{category}]\nkind: {kind}\n---\n')
        if args.examples:
            # Only the local demo gets the long-form article study.
            study = args.examples / 'article'
            shutil.copyfile(study / 'layout.html', source / '_layouts/study.html')
            shutil.copyfile(study / 'story.md', posts / '2024-08-19-sample-0.md')
            for asset in ('story.css', 'story.js', 'documents.svg'):
                shutil.copyfile(study / asset, source / 'assets' / asset)
            notebooks = args.examples / 'notebook'
            (source / '_notebooks').mkdir(exist_ok=True)
            shutil.copyfile(notebooks / 'spaceship.ipynb', source / '_notebooks/spaceship.ipynb')
            shutil.copyfile(notebooks / 'post.md', posts / '2024-08-10-notebook-example.md')
        # Keep serialization test strings out of the visual preview.
        (posts / '2024-08-11-review-special.md').write_text(
            '---\npublished: false\n---\n', encoding='utf-8'
        )
        if args.local:
            subprocess.run(build, cwd=source, env={**os.environ, 'JEKYLL_ENV': 'production'}, check=True)
        else:
            subprocess.run(command, check=True)
        destination = repo / 'tests/artifacts/demo/preview'
        # Replace generated output so deleted pages and assets cannot linger.
        destination.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=destination.parent) as swap:
            pending = Path(swap) / 'new'
            shutil.copytree(output, pending)
            if destination.exists():
                destination.rename(Path(swap) / 'previous')
            pending.rename(destination)
    print('Regression checks passed: content filters, combined categories, quotes, hidden entries, pagination and baseurl.')
