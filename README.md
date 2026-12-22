# int29 논문&기술와 프로젝트

[int29.github.io](https://int29.github.io)에 게시하는 Jekyll 블로그입니다.
홈에는 프로젝트와 최신 글이 표시됩니다.

## 로컬 실행

Ruby **3.3.13**, Bundler **2.5.22**, Jekyll **4.4.1**을 사용합니다.
Ruby 버전은 `.ruby-version`, gem 버전은 `Gemfile.lock`에 고정되어 있습니다.
macOS 기본 Ruby 2.6 대신 rbenv 등의 도구로 지정된 Ruby를 설치해 주세요.

```sh
gem install bundler -v 2.5.22
bundle install
bundle exec jekyll serve
```

브라우저에서 <http://localhost:4000>을 엽니다. `_config.yml`을 수정하면 서버를 다시 시작해야 합니다.

Ruby를 별도로 설치하지 않으려면 Docker를 사용합니다.

```sh
docker compose up --build
```

접속 주소는 동일합니다. 처음 실행할 때 gem을 설치하며, 이후에는 Docker 볼륨에 저장된 gem을 재사용합니다.
종료할 때는 `Ctrl+C`를 누르거나 `docker compose down`을 실행합니다.

## 디자인 시스템

[로컬 가이드](http://localhost:4000/design-system/)에서 실제 컴포넌트와 현재 화면 너비에 맞는 글자 크기를 확인합니다. 이 페이지는 검색 색인과 사이트맵에서 제외되지만 URL로 열 수 있습니다.

| 역할 | 기준 | 수정 위치 |
|---|---|---|
| 홈 | A 레이아웃, H3 궤도 구체 | `index.html`, `assets/js/orb.js` |
| 로고와 파비콘 | L4 코드 브래킷 | `assets/images/mark.svg` |
| 프로젝트 커버 | C3 지형 스캔 | `_includes/project-cover.html`, `assets/images/terrain.webp` |
| 색상, 글자 크기, 간격, 모서리 | 역할별 CSS 변수 | `assets/css/tokens.css` |
| 공통 레이아웃과 상태 | 기본, 호버, 키보드 포커스, 모바일 | `assets/css/journal.css` |

콘텐츠는 최대 1140px, 긴 글은 820px로 제한합니다. 760px 이하에서는 한 열로 배치합니다. 기본 간격은 4px 단위입니다. 대표 동작에만 `.actions` 안의 `.primary` 링크를 사용합니다. 글 본문에는 Markdown 제목, 목록, 표, 코드 블록을 사용하면 `.article-post` 스타일이 적용됩니다.

새 섹션을 만들 때는 아래처럼 공통 템플릿을 사용합니다. 제목 오른쪽의 전체 보기 링크가 필요 없으면 `url`을 생략합니다.

```liquid
{% include heading.html title="최근 글" url=site.posts_path %}
{% assign visible = site.posts | where_exp: 'post', 'post.hidden != true' %}
{% for post in visible limit:site.home_recent_count %}
  {% include postbox.html %}
{% endfor %}
```

새 프로젝트는 아래 글 작성 양식만 채우면 됩니다. 별도 페이지에서 같은 커버를 사용할 때는 다음처럼 연결합니다.

```liquid
{% include project-cover.html url=post.url label="개인 프로젝트" title=post.title description=post.description %}
```

새 공통 스타일은 토큰과 함께 `_pages/design-system.html`에 추가합니다. 브라우저 검사는 색상 직접 입력, 정의되지 않은 토큰, 커버와 로고 로딩, 가이드의 가로 넘침을 확인합니다.

## 파일 구조와 글 작성

- `_config.yml`: 제목, 설명, 작성자, 메뉴, 페이지당 글 수 등 사이트 설정
- `_posts/`: `YYYY-MM-DD-고유이름.md` 형식의 글. 하위 디렉토리로 분류 가능
- `_pages/`: 메뉴에서 여는 카테고리 페이지와 태그 페이지
- `_layouts/`: 전체 화면, 글 상세, 카테고리 목록의 레이아웃
- `_includes/`: 글 카드, 페이지 이동 등 공통 요소
- `post_assets/`: 글에 사용하는 이미지
- `assets/css/journal.css`: 추가 스타일
- `_site/`: 빌드 결과. 직접 수정하거나 커밋하지 않음

글의 기본 형식은 다음과 같습니다. `layout`과 `author`는 기본값이 있어 생략할 수 있습니다.

```yaml
---
title: "글 제목"
categories: [ML]
kind: practice
tags: [ML, Python]
image: post_assets/ML/example/header.png
description: "목록에 표시할 짧은 설명"
---
```

프로젝트도 `_posts/`에 작성합니다. `Projects` 카테고리를 지정하면 홈과 프로젝트 메뉴에 최신순으로 표시됩니다. 공개 가능한 항목만 작성하고 선택 사항인 `role`, `repository`는 필요에 따라 생략합니다.

```markdown
---
title: "프로젝트 이름"
categories: [Projects]
project_id: example-api
project_overview: "주요 사용자, 입력 데이터, 서비스의 동작"
goal: "해결하려는 문제와 목표"
problem: "구현 과정에서 확인한 제약"
finding: "검증 조건과 확인한 결과"
log_stage: "설계"
log_title: "요구사항과 설계 결정"
description: "누가 어떤 문제를 해결하는 서비스인지 한 문장으로 설명"
role: "직접 담당한 업무"
tags: [Python, FastAPI]
repository: "https://github.com/사용자/저장소"
---

## 해결하려던 문제

## 설계와 구현

## 검증 방법과 결과
```

### 프로젝트 기록 연결

프로젝트마다 고유한 `project_id`를 지정합니다. 생략하면 파일명의 날짜 뒤 부분을 사용합니다.
홈 카드는 `/projects/#project-example-api`처럼 해당 개요로 연결됩니다. 선택 항목은 값이 있을 때만 보입니다.
후속 글은 아래처럼 같은 식별자를 `project_ref`로 지정합니다. 별도의 프로젝트 카드가 생기지 않습니다.

```yaml
---
title: "요청 처리 지연 분석"
categories: [Dev]
project_ref: example-api
log_stage: "성능 분석"
log_summary: "요청 크기별로 처리 시간을 비교했습니다."
log_branch: true
---
```

첫 글과 공개된 후속 글을 발행일 순으로 연결합니다. `log_title`을 생략하면 글 제목을 씁니다.
중간 글의 `log_branch: true`는 별도 조사나 실험을 녹색 분기로 표시합니다. 양 끝 글은 기본 선에 놓입니다.
그래프는 글의 순서와 분류를 표현하며 Git 저장소에 연결하지 않습니다.

기존 `author: FunCools` 글도 `int29` 프로필로 연결됩니다.

현재 글 주소는 파일명의 날짜를 제외한 부분을 사용합니다.
예를 들어 `2023-07-13-003_01.md`는 `/003_01/`입니다.
게시 후 파일명을 바꾸면 기존 링크도 바뀌므로 주의해 주세요.
내부 링크와 이미지는 다음처럼 작성하면 하위 경로에 배포할 때도 동작합니다.

```liquid
[관련 글]({{ '/003_01/' | relative_url }})
![설명]({{ '/post_assets/example.png' | relative_url }})
```

## 상단 메뉴와 글 분류

로고를 누르면 홈으로 돌아갑니다. 상단 프로젝트 메뉴에는 전체 목록과 각 프로젝트가, 논문&기술 메뉴에는 전체 글과 모든 분야 및 하위 유형이 표시됩니다.
프로젝트에서 겪은 문제와 구현·실험 과정은 해당 프로젝트에 기록합니다.
논문&기술에는 프로젝트와 독립적으로 읽을 수 있는 논문 리뷰와 이론, 개념 실습을 올립니다.
전체는 모든 분야의 공개 글을 최신순으로 한 번씩 보여줍니다.
분야는 `category_urls` 순서로 표시하며 Projects는 제외합니다.
분야별 전체에는 유형이 없는 글도 포함되며 하위 유형은 `navbar_list`의 `children`으로 설정합니다.

글의 `categories`로 주제를, `kind`로 글의 성격을 지정합니다.

| 설정 | 값 |
| --- | --- |
| `categories` | `ML`, `DL`, `LLM`, `Kaggle`, `Projects`(개인 프로젝트), `Dev`(개발 환경), `ETC`(블로그 운영) |
| `kind` | `concept`(개념), `paper`(논문 리뷰), `practice`(구현·실습) |

예를 들어 LLM 논문 리뷰는 아래처럼 분류합니다.

```yaml
---
title: "읽은 논문 제목"
categories: [LLM]
kind: paper
tags: [Transformer, Attention]
---
```

기존 글은 `kind`를 생략하면 `practice`로 분류됩니다.
프로젝트·개발의 하위 메뉴는 `categories`만으로 구분하므로 `kind`는 선택입니다.
기술 이름(Optuna, RAG, LoRA 등)은 태그나 시리즈로 묶고 메뉴를 늘리지 않아도 됩니다.
빈 분류 페이지에는 등록된 글이 없다는 안내가 표시됩니다.
기존 `/ML`, `/Kaggle`, `/ETC`와 개별 글 주소는 유지합니다.

메뉴 이름·순서·링크는 `_config.yml`의 `navbar_list`에서 수정합니다.
`children`이 있으면 하위 메뉴가 되고, 부모에 `url`을 지정하면 첫 항목에 전체 글 링크가 생깁니다.
기존처럼 `- ML`만 적는 단일 메뉴도 사용할 수 있습니다.

```yaml
navbar_list:
  - title: ML
    url: /ML
    category: ML
    children:
      - title: 논문 리뷰
        url: /ml/papers/
        category: ML
        kind: paper
```

새 분류를 추가할 때는 링크에 해당하는 페이지도 `_pages/`에 만듭니다.

```yaml
---
layout: categories
title: "머신러닝 · 논문 리뷰"
category: ML
kind: paper
nav_section: ML
permalink: /ml/papers/
---
```

`category`와 `kind`가 목록을 필터링하고 `nav_section`은 선택된 상위 메뉴를 표시합니다.
카테고리를 새로 만들면 `_config.yml`의 `category_urls`, `category_labels`에도 링크와 표시 이름을 등록합니다.

홈과 상단 메뉴는 `_pages/projects.md`의 제목과 경로를 공유합니다. `_includes/portfolio.html`에서 두 화면의 목록을 만듭니다.
`Projects` 글과 `project_title`이 있는 글을 최신순으로 모읍니다. 시리즈는 첫 글에만 `project_title`을 설정하세요.
첫 카드에는 C3를 쓰고 이후에는 디자인 가이드의 선 그래픽을 순서대로 적용합니다. 프로젝트별로 고정하려면 `project_style`에 `terrain`, `tide`, `fold`, `orbit`, `signal`, `slope` 중 하나를 지정합니다. 별도 이미지가 있으면 `project_cover: /assets/images/my-project.webp`처럼 내부 경로를 지정합니다.
카드에는 `project_label`, `project_description`, `stack`을 따로 지정할 수 있습니다. 생략하면 카테고리 이름, 글 설명, 태그를 사용합니다.

홈에 프로젝트가 한 개면 최근 글 옆에, 두 개부터는 독립된 그리드에 표시합니다. 데스크톱은 3열, 모바일은 1열입니다.
7개부터 버튼, 방향키 또는 스와이프로 6개씩 이동합니다. 상단 프로젝트 메뉴는 전체 목록을 열고, 홈 카드와 목록의 각 항목은 해당 프로젝트 상세 화면으로 연결됩니다.
목록은 가장 최근에 기록이 추가된 순으로 정렬합니다. 두 개부터 검색과 정렬이 나타나며, 분야가 두 가지 이상이면 `project_label`별로 필터링할 수 있습니다.
상세에서는 가로 카드로 프로젝트를 전환합니다. 화살표 키와 모바일 스와이프를 지원하며 목록으로 돌아가면 같은 페이지에서 사용하던 검색어, 정렬, 분야, 스크롤 위치를 유지합니다.
최근 글은 논문&기술 최신 6편이며 `_config.yml`의 `home_recent_count`로 조정합니다.
`_plugins/journal_sections.rb`에서 Projects 카테고리 또는 project_id, project_title, project_ref 중 하나가 있는 글은 프로젝트로 분류합니다. Kaggle 등 주제가 겹쳐도 프로젝트 글은 논문&기술, 최근 글과 태그에서 제외합니다. 이전·다음 글은 같은 프로젝트 또는 논문&기술 안에서만 연결됩니다. 상단 글 검색은 없으며 프로젝트 목록에서만 프로젝트를 검색할 수 있습니다.
논문&기술(`/posts/`)의 페이지당 글 수는 `paginate`로 조정합니다.

`hidden: true`는 목록에서 제외하지만 글 주소로는 접근할 수 있습니다.
미완성 글을 공개하지 않으려면 `published: false`를 사용하거나 `_drafts/`에 보관하세요.
피드는 `jekyll-feed`가 `/feed.xml`에 Atom 형식으로 생성합니다.

## 방문자 통계

종료된 Universal Analytics 설정을 제거했습니다. 현재 통계는 꺼져 있습니다.
GA4에서 발급받은 `G-`로 시작하는 측정 ID를 `_config.yml`의 `google_analytics`에 넣으면
`JEKYLL_ENV=production` 빌드에서만 스크립트가 포함됩니다. 개발 서버에서는 수집하지 않습니다.

## 빌드와 검증

```sh
JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter
python3 scripts/check_site.py _site
```

검사 스크립트는 내부 링크·이미지, 중복 제목, 문서 언어, 피드와 사이트맵,
불필요한 파일의 배포 포함 여부를 확인합니다. 외부 사이트의 응답은 검사하지 않습니다.

브라우저 검사는 Node.js 22 이상을 사용합니다.

```sh
npm ci --prefix tests
npx --prefix tests playwright install chromium
npm test --prefix tests
```

따옴표·역슬래시가 들어간 글, 숨긴 글, 분류 필터, 페이지 이동, `/preview` 하위 경로 배포를
임시 복사본에서 추가로 확인할 수 있습니다. 현재 작성 중인 글은 수정하지 않습니다.

```sh
python3 tests/build_fixture.py --local
# 로컬 Ruby 대신 Docker 사용
python3 tests/build_fixture.py
```

검사 화면은 `tests/artifacts/`에 저장되며 Git에서 제외됩니다.

## GitHub Pages 배포

`.github/workflows/pages.yml`이 `master` 푸시와 Pull Request에서 빌드·링크·브라우저 검사를 수행합니다.
검사를 통과한 `master` 푸시 또는 수동 실행만 Pages에 배포합니다. Pull Request는 배포하지 않습니다.
기본 Jekyll 3 빌드 대신 저장소에 고정된 Jekyll 4 환경을 사용합니다.

최초 전환 시 GitHub 저장소의 **Settings → Pages → Build and deployment → Source**를
**GitHub Actions**로 바꾸고 변경사항을 `master`에 푸시하세요.
로컬 파일 수정만으로 공개 사이트가 바뀌지는 않습니다.

## 테마와 라이선스

[Mediumish](https://github.com/wowthemesnet/mediumish-theme-jekyll)는 Sal / WowThemes의 MIT 라이선스 테마입니다.
원본 저작권과 라이선스는 `LICENSE.txt`에 보존되어 있습니다.

### Jupyter 노트북 게시

신뢰할 수 있는 nbformat 4 파일을 `_notebooks/analysis.ipynb`에 저장하고, `_posts/YYYY-MM-DD-analysis.md`에 아래와 같이 연결합니다.

```yaml
---
title: 승객 데이터 분석
description: 출발 행성과 동면 여부에 따른 전송 비율을 비교합니다.
categories: [Kaggle]
tags: [Python, pandas]
project_ref: spaceship-titanic
notebook: analysis.ipynb
---
```

독립 글은 `project_ref`를 생략합니다. 원본 저장소와 Colab의 공개 URL이 있으면 `repository`, `colab`에 각각 지정합니다. Jekyll의 `_plugins/notebooks.rb`가 게시 글에 연결된 파일만 읽고 정적 HTML과 다운로드 파일을 만듭니다. GitHub Actions 빌드에서 Python 커널은 실행하지 않습니다. 게시 전에 셀을 실행해 결과를 저장하고 비밀 키, 경로, 민감한 데이터와 메타데이터를 제거하세요. 원본 전체가 공개되며 Markdown은 일반 글처럼 HTML을 허용합니다.

기본 pandas HTML 표, PNG/JPEG, 텍스트, 로그, 경고와 오류, Plotly JSON을 지원합니다. 정렬과 페이지 이동은 파일에 저장된 행에만 적용됩니다. 전체 결과가 필요하면 출력 시 잘림을 해제하세요. 일반 HTML 위젯과 JavaScript 출력은 실행하지 않습니다. 수식은 MathJax, 복잡한 Plotly 차트는 외부 CDN을 사용합니다. 단일 양수 세로 막대는 자체 렌더러를 사용합니다.

로컬 가상 목록은 `python3 tests/build_fixture.py --demo`로 생성합니다. 외부에 보관한 예시를 포함하려면 `--examples <article과 notebook 폴더의 상위 경로>`를 추가합니다. `DEMO=1 PORT=4034 node tests/designs/preview.cjs`로 서버를 실행합니다. 노트북 예시가 있을 때는 `node tests/notebook.cjs <예시 ipynb 경로>`로 검사합니다.
