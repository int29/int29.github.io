# int29 사이트 디자인

- 기준은 A 레이아웃, H3 궤도 구체, L4 코드 브래킷, C3 지형 스캔이다. 홈과 /design-system/을 함께 확인한다.
- 색상, 글꼴, 크기, 간격, 모서리, 그림자는 assets/css/tokens.css에서 가져온다. 새로운 공통 값이 필요하면 의미가 드러나는 토큰을 추가하고 가이드에도 예시를 넣는다.
- 공통 스타일은 assets/css/journal.css에서 관리한다. 예전 테마 파일과 tests/designs의 시안 스타일은 실제 페이지에서 불러오지 않는다.
- 일반 페이지는 page, 글은 post, 목록은 categories 레이아웃을 사용한다. 새 섹션은 _includes/heading.html, 글 목록은 postbox.html, 대표 프로젝트는 project-cover.html을 재사용한다. 사용법은 README.md를 참고한다.
- 프로젝트는 _layouts/projects.html에서 개요와 기록을 함께 표시한다. 첫 글의 project_id와 후속 글의 project_ref로 연결하고 _includes/project-record.html을 재사용한다.
- Markdown 글에는 화면별 CSS를 넣지 않는다. 내부 링크는 relative_url을 적용하고 숨김 글은 목록에서 제외한다.
- 변경 후 README의 빌드와 브라우저 검사를 실행한다. 모바일과 데스크톱에서 긴 한글 제목, 키보드 포커스, 가로 넘침, 이미지 로딩을 확인한다.
