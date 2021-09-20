---
layout: post
title:  "102. config.yml 과 navigation 수정하고 첫째 글 업로드하기"
author: int29
categories: [ETC]
tags: [github.io, Web]
image: assets/images/etc/header.jpg
description: "다운받은 깃허브 블로그 테마를 커스터마이징 하고 포스트를 작성하는 세부방법에 대한 포스트입니다."
featured: false
hidden: false
toc: true
---
다운받은 깃허브 블로그 테마를 커스터마이징 하고 포스트를 작성하는 세부방법에 대한 포스트입니다.

## 102. config.yml 과 navigation 수정하고 첫째 글 업로드하기

제일 처음  github.io 블로그를 시작했을 때, 예쁘고 잘 카테고리되어 있으며 글 목록이 한눈에 들어오는 테마를 찾았었다. 하지만 내가 딱 원한는 테마를 발견할 수 없어 결국 카테고리 네비게이션 시스템에 잘 정리된 티스토리로 블로그를 운영하였었다.

일일 방문자와 글수는 많지 않지만, 몇개월간 티스토리 블로그를 운영하며 느낀점은 크게 2가지였다. 

1. 검색을 통해 유입한 유저들이 전체의 90%이상이었으며
2. 유입한 유저들은 시리즈물일 경우 포스트 상단의 네비게이션 링크를 통해 다른글들도 살펴보는 유저들이 압도적으로 많았다는것이다. 

근데, 티스토리의 경우 코드 블록 삽입이 너무 불편하고, 개별 코드블록마다 편집을 해야 하여 기술블로그를 운영하기 귀찮은점들이 많았다. 따라서 마크다운으로 생성 편집하기 쉬운 github.io 블로그와 티스토리 블로그를 동시에 운영해야할 필요성을 느끼게 되었고 다시금 github.io 블로그 생성을 시도하게 되었다.

테마를 고를 때 살펴봤던 부분은 Featured 부분이 존재하는지 였다. 이 Featured 구역을 통해서 개별 연재 시리즈의 1화들을 소개하여, 유입 유저의 체류시간과 유저 평균 PV(PageViewCount)를 늘리기 위해 필수적인 부분이었다.

내가 사용한 테마는 Mediumish 테마로 글 목록이 카드섹션이라 조금 불편하더라도, Featured 옵션과 커스터마이징이 쉬운 테마 위주로 골랐다. 해당 테마는 아래링크를 통해 무료로 다운로드 받을 수 있다.

[https://wowthemesnet.github.io/mediumish-theme-jekyll/](https://wowthemesnet.github.io/mediumish-theme-jekyll/)

### 01. 로컬에서 테마실행 환경 세팅하기

github.io 저장소에 수정마다 push하여 변경을 살펴볼수 있으나, 수정사항의 반영이 1분~2분정도 늦고 에러가 나올경우 어느곳에서 에러가 나오는지 파악하기가 어려워 개발단계에서는 딱히 좋은 액션이 아니다. 따라서 로컬에서 개발&테스트하고, 개별 테스트에 대해서 만족하면 저장소에 커밋하는 환경의 세팅이 필요하다.

```bash
# 참고 : https://mizykk.tistory.com/124

brew install rbenv ruby-build
rbenv install 2.6.5
rbenv global 2.6.5

# vi 에디터 실행
vi ~/.zshrc
```

위 설치한 rbenv를 시스템 PATH에 아래와같이 추가한 후 `:wq` 버튼을 눌러 저장한다.

```bash
# vi 에디터 화면
# 파일명 : ~/.zshrc
export PATH={$Home}/.rbenv/bin:$PATH && \
eval "$(rbenv init -)"
```

위 추가한 시스템PATH를 `source ~/.zshrc` 명령어를 통해 업데이트해준후 bundler를 설치한다.

```bash
# 업데이트한 PATH를 적용함
source ~/.zshrc

# bundler 설치
gem install bundler
```

Mediumish 테마의 디렉토리에 들어온후 아래와 같이 터미널 명령어를 입력하여 테마를 실행한다

```bash
# Mediumish 테마 디렉토리 안에서 실행.
# 테마실행에 필요한 파일들을 설피함.
bundle install

# 다운받은 테마를 로컬웹서버로 작동시킴
bundle exec jekyll serve
```

브라우저에 [localhost:4000](http://localhost:4000) 를 입력하면 아래와 같은 페이지가 나타난다 404 페이지 오류가 나더라도 당황하지 않고 m 버튼을 눌러 home으로 들어가면 된다.

![01]({{ site.baseurl }}/assets/images/etc/101_01.png)