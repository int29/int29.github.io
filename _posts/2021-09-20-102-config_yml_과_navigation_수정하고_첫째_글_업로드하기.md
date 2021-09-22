---
layout: post
title:  "[깃허브 블로그 02] config.yml 과 navigation 수정하고 첫째 글 업로드하기"
author: int29
categories: [ETC]
tags: [github.io, Web]
image: assets/images/etc/header.jpg
description: "다운받은 깃허브 블로그 테마를 커스터마이징 하고 포스트를 작성하는 세부방법에 대한 포스트입니다."
featured: false
hidden: false
toc: false
---
다운받은 깃허브 블로그 테마를 커스터마이징 하고 포스트를 작성하는 세부방법에 대한 포스트.

<hr>
**Github.io 블로그 만들기 시리즈 목록** <br>
1. [시리즈 1편 : 101. github.io 테마 세팅하기 ]({{ site.baseurl }}/101_github_io_테마_세팅하기/)
<hr>

지킬(jekyll) 테마의 경우 `config.yml`을 통해 테마의 기본적인 정보들을 컨트롤하게 되어있다. 본격적으로 블로그를 커스터마이징하기 전에 블로그 타이틀이나, 작성자와 같은 기본적인 정보를 수정해보자.

_config.yml에 입력한 정보들을 통해 이후 다른 layout에서 사용하기 때문에 아래와 같이 수정하여 기본적인 정보들을 먼저 수정해야한다.

##### 1. _config.yml 수정

###### # Site 수정

Site관련 항목은 주로 사이트에 대한 meta정보을 다루고 있다. google_analytics 항목부터는 선택영역이니, 필요한 경우 채우도록 하자. 

> 주의 : baseurl의 경우 공란으로 남겨야 css나 img와 같은 경로가 정상적으로 설정됨.

```bash
# 파일명 : ./_config.yml 
# Site
name: "int29's DS Blog" #(1)
title: "int29's DS Blog" #(2)
description: "DS에대한 모든것을 공부하고 남기는곳" #(3)
logo: 'assets/images/tech.png' #(4)
favicon: 'assets/images/tech.png' #(5)
baseurl: 
google_analytics: '' #GA ID입력
disqus: 'demowebsite'
mailchimp-list: '' #mailchimp
include: ["_pages"]
permalink: /:title/
```

> _config.yml의 1번부터 5번에 대응하는 웹요소의 경우 아래 사진을 통해 확인 가능하다.
(favicon의 경우 아직 업데이트가 안됐음.)

![01]({{ site.baseurl }}/assets/images/etc/102_01.png)

###### # Authors 수정

Authors관련 항목은 블로그 글쓴이에 대한 정보를 핸들링하는 곳이다. 기본적인 정보는 아래와 같이 적어 완성 가능하다. 

```bash
# Authors
authors:
  int29:  # Authors 항목
    name: int29 # 이름
    display_name: int29 # 웹에 표시될 이름
    gravatar: 
    email: 
    web: https://int29.github.io # Author 대표홈페이지
    twitter: 
    description: "개발과 연구가 너무 좋은 직장인" # Author 소개
```

##### 2. 상단 Navigation 수정

Navigation이란 상단의 메뉴바를 의미한다. 연재를 시작할 주제인 ML, DL관련한 네비게이션을 만들예정이다. 

![02]({{ site.baseurl }}/assets/images/etc/102_02.png)

네비게이션을 수정하거나 생성하기 위해서는 `_layout` 디렉토리의 `default.html`을 수정하고 `ml.html,` `dl.html`을 생성한 다음. `_page` 디렉토리에 `ML.md`, `DL.md` 파일을 생성해주어야 한다.

##### (1) default.html 에 ML/DL 항목 추가하기

`default.html` 의 `<div class="collapse navbar-collapse" id="navbarMediumish">` div에서 상단 네비게이션을 컨트롤 할 수 있다. 불필요한 메뉴들을 지운후 아래와 같이 ML과 DL 아이템을 추가하도록 하자.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">

<......중략......>

<!-- Begin Menu Navigation
================================================== -->
<nav class="navbar navbar-expand-lg navbar-light bg-white fixed-top mediumnavigation nav-down">

<......중략......>

    <div class="collapse navbar-collapse" id="navbarMediumish">
        <!-- Begin Menu -->
            <ul class="navbar-nav ml-auto">

                {% raw %} {% if page.url == "/" %} {% endraw %}
                <li class="nav-item active">
                {% raw %} {% else %} {% endraw %}
                <li class="nav-item">
                {% raw %} {% endif %} {% endraw %}
	            <a class="nav-link" href="{% raw %}{{ site.baseurl }}{% endraw %}/index.html">Home</a>
                </li>		
                <!--ML/DL메뉴 아이템 추가-->
                {% raw %} {% if page.url == "/ml" %} {% endraw %}
                <li class="nav-item active">
                {% raw %} {% else %} {% endraw %}
                <li class="nav-item">
                {% raw %} {% endif %} {% endraw %}
                <a class="nav-link" href="{% raw %}{{ site.baseurl }}/{% endraw %}ml">ML</a>
                </li>

                {% raw %} {% if page.url == "/dl" %} {% endraw %}
                <li class="nav-item active">
                {% raw %} {% else %} {% endraw %}
                <li class="nav-item">
                {% raw %} {% endif %} {% endraw %}
                <a class="nav-link" href="{% raw %}{{ site.baseurl }}{% endraw %}/ml">DL</a>
                </li>
            </ul>
        <!-- End Menu -->
<......후략......>
```

아래 중괄호 `{ }` 는 liquid tag로 웹개발에서 범용적으로 사용되는 tag 방식이다. `{{ site.baseurl }}` 처럼 별도의 파일내에 변수를 정의해놓고 해당 변수를 liquid tag로 불러오는 방식이다. `_config.yml`에 `baseurl`항목을 이미 정의해놨고 liquid tag를 통해 `_config.yml`의 `baseurl`을 로드한다. 꼭 변수를 불러오는 기능 말고도, 조건문 / 반목문 / 필터링 등 여러 기능들을 활용할 수 있다.

> liquid tag에 대한 자세한 정보는 아래 사이트에서 확인하길 바람.
(liquid tag의 경우 자세한 설명은 liquid tag에 대해 공부하면 쉽게 파악이 가능하여 설명은 생략한다.)
[https://shopify.github.io/liquid/basics/introduction/](https://shopify.github.io/liquid/basics/introduction/)

```html
{% raw %} {% if page.url == "/" %} {% endraw %}
<li class="nav-item active">
{% raw %} {% else %} {% endraw %}
<li class="nav-item">
{% raw %} {% endif %} {% endraw %}
<a class="nav-link" href="{% raw %}{{ site.baseurl }}{% endraw %}/index.html">Home</a>
</li>
<!--ML/DL메뉴 아이템 추가-->
{% raw %} {% if page.url == "/ml" %} {% endraw %}
<li class="nav-item active">
{% raw %} {% else %} {% endraw %}
<li class="nav-item">
{% raw %} {% endif %} {% endraw %}
<a class="nav-link" href="{% raw %}{{ site.baseurl }}{% endraw %}/ml.html">ML</a>
</li>

{% raw %} {% if page.url == "/dl" %} {% endraw %}
<li class="nav-item active">
{% raw %} {% else %} {% endraw %}
<li class="nav-item">
{% raw %} {% endif %} {% endraw %}
<a class="nav-link" href="{% raw %}{{ site.baseurl }}{% endraw %}/dl.html">DL</a>
</li>
```

위 태그와 코드는 아래 사진처럼 각 메뉴를 클릭할 경우 active된 상태를 짙은 글씨로 표현해주는 기능이다.

코드를 잠깐 해석해보자면 `{ % if page.url == "/ml" % }`는 현재의 페이지URL이 `baseurl+ "/ml"` 이라면 ML은  

`<li class="nav-item active">` 로 `<li>`태그 `class`를 정의하여 `nav-item active` 클래스에 해당하는 짙은 글씨 css를 적용하고, 아니라면 `<li class="nav-item">`로 `nav-item`의 css를 적용하라는 코드이다. 결과는 아래 사진과 같이 액티브된 경우 짙은 글씨로 표현한다. 

![03]({{ site.baseurl }}/assets/images/etc/102_04.png)

#### (2) ml.html, dl.html 파일 추가하기

아래와 같이 default.html로 메뉴바를 추가했지만, `href="{% raw %}{{ site.baseurl }}{% endraw %}/ml.html` 에 대한 html파일이 없어 ML / DL 메뉴를 추가해도 에러가 뜰 것이다. 따라서 ml.html과 dl.html을 추가하도록 하자. 

ml.html은 default.html과 같은 _layout 디렉토리에 아래와 같이 추가한다.

```html
---
title: "ML"
layout: default
permalink: "/ml.html"
---

<div class="row listrecent">
{% raw %} {% for category in site.categories %} {% endraw %}
{% raw %} {% if category[0] == "ml" %} {% endraw %}
<div class="section-title col-md-12 mt-4">
<h2 id="{{ category[0] | replace: " ","-" }}"><span class="text-capitalize">{% raw %} {{ category[0] }} {% endraw %} 과 관련된 글</span></h2>
</div>

{% raw %} {% assign pages_list = category[1] %} {% endraw %}
    {% raw %} {% for post in pages_list %} {% endraw %}
        {% raw %} {% if post.title != null %} {% endraw %}
            {% raw %} {% if group == null or group == post.group %} {% endraw %}
                {% raw %} {% include postbox.html %} {% endraw %}
            {% raw %} {% endif %} {% endraw %}
        {% raw %} {% endif %} {% endraw %}
{% raw %} {% endfor %} {% endraw %}

{% raw %} {% assign pages_list = nil %} {% endraw %}
{% raw %} {% assign group = nil %} {% endraw %}

{% raw %} {% endif %} {% endraw %}
{% raw %} {% endfor %} {% endraw %}
</div>
```

![04]({{ site.baseurl }}/assets/images/etc/102_03.png)

상단`---` 사이에 존재하는 정보를 통해 어떤 layout 디렉토리내 html을 활용하는지, 해당 html파일이 어떤 url로 표시되어야 하는지 설정할 수 있다. 간단하게 layout, permalink를 정의해보자. 

layout 옵션은 어떤 layout내 어떤 html파일을 사용할지이다. default로 설정하면 defualt.html을 사용한다는 의미이다. 필수값이며 없다면 정상적으로 템플릿이 작동하지 않을것이다.

permalink 옵션은 어떤 url로 접근해야하는지에 대해 정의한것으로 default.html에 추가한, `href="{{ site.baseurl }}/ml.html` 과 동일하게 맞춰줘야 작동이 필요하다. 

DL 메뉴 또한 ml과 마찬가지로 아래와같이 신규로 생성해준다.

```html
---
title: "DL"
layout: default
permalink: "/dl.html"
---

<div class="row listrecent">
{% raw %} {% for category in site.categories %} {% endraw %}
{% raw %} {% if category[0] == "ml" %} {% endraw %}
<div class="section-title col-md-12 mt-4">
<h2 id="{{ category[0] | replace: " ","-" }}"><span class="text-capitalize">{{ category[0] }}과 관련된 글</span></h2>
</div>

{% raw %} {% assign pages_list = category[1] %} {% endraw %}
    {% raw %} {% for post in pages_list %} {% endraw %}
        {% raw %} {% if post.title != null %} {% endraw %}
            {% raw %} {% if group == null or group == post.group %} {% endraw %}
                {% raw %} {% include postbox.html %} {% endraw %}
            {% raw %} {% endif %} {% endraw %}
        {% raw %} {% endif %} {% endraw %}
{% raw %} {% endfor %} {% endraw %}

{% raw %} {% assign pages_list = nil %} {% endraw %}
{% raw %} {% assign group = nil %} {% endraw %}

{% raw %} {% endif %} {% endraw %}
{% raw %} {% endfor %} {% endraw %}
</div>
```

##### (3) _pages 디렉토리에 ml.md, dl.md 추가하기

`_pages` 디렉토리에 아래와같이 `ml.md`와 `dl.md`를 생성해주자. 해당 템플릿구조상 명시적으로 페이지에 대한 마크다운 파일이 필요하기 때문이다. 

`ml.md` 파일
```html
---
layout: ml
title: ML
permalink: /ml
---
```

`dl.md` 파일
```html
---
layout: dl
title: DL
permalink: /dl
---
```
그후 페이지를 살펴보면 잘 작성되는것을 알 수 있다.

##### 3. 블로그 글 작성하기
블로그에 글을 작성하기 위해서는 _posts 디렉토리에 마크다운 파일을 업로드해주면 된다. 대신 2021-09-20 처럼 파일명 앞에 yyyy-mm-dd 형태를 적어줘야한다. 

`---` 이 부분안에서 설정값을 지정하여, 카테고리/태그/제목 등 업로드하는 글에 대한 정보를 컨트롤 할 수 있다.
* layout : _layouts 디렉토리 내에 어떤 html파일을 사용할지에 대한 옵션값이며 별도 커스터마이징이 필요하지 않다면 post로 적어주면 된다.
* title : 글 제목을 지정하는 옵션이다.
* author : 글쓴이를 지정하는 옵션이며, 해당 글쓴이가 _config.yml에 등록되지 않은 사용자라면 정상적으로 반영되지 않는다.
* categories : 리스트(`[]`) 형태로 여러개의 카테고리를 지정할 수 있다. (navigation에 해당하는 ML/DL을 이 카테고리를 통해 지정하기 때문에 ML/DL등 한개의 값만 추가하는걸 추천한다.)
* tags : 태깅을 관리하는 부분으로 차후 시리즈 기능으로 활용예정이다. categories 옵션과 마찬가지로 리스트형태로 사용한다.
* image : 헤더이미지를 핸들링하는 부분으로 `{{ site.baseurl }}` 을 지정해줄 필요가 없다.
* description : 설명부분으로 딱히 필요는 없다.
* featured : 불리언값을 갖으며, featured에 올리는지 아닌지를 설정한다.
* hidden : 홈 화면의 all stories에 노출할지 아닐지를 지정한다.
* rating : 별점을 의미한다.
* beforetoc : toc 상단에 노출할 메시지를 정할수 있다.
* toc : 불리언 값으로 toc 기능을 사용할지 여부를 결정한다.
```
---
layout: post
title:  "ML 빠르게 다시 복습하기"
author: int29
categories: [ML]
tags: [ml,Scikit-Learn]
image: assets/images/11.jpg
description: "My review of Inception movie. Acting, plot and something else in this short description."
featured: true
hidden: true
rating: 4.5
beforetoc: "Markdown editor is a very powerful thing. In this article I'm going to show you what you can actually do with it, some tricks and tips while editing your post."
toc: true
---
```

해당 옵션을 마쳤다면 마크다운 양식에 맞게 작성후에 저장하면 자동으로 글이 반영된다.

##### 4. 깃허브에 커밋하기
모든 수정 및 포스트작성을 마쳤고 로컬에서 온전히 실행이 되는것을 확인했다. 이제는 실제 github.io 블로그에 적용하면 모든 단계가 마무리된다.

```bash
git add -A
git commit -m "커밋 메시지 자유롭게"
git push origin master
```

##### 기타 수정

아래는 필수적인 수정 외에 커스텀하게 수정한 부분이다.
navigation 메뉴의 이동과 관련없이 사이트 이름과 소개는 고정적으로 따라다니는데, home 화면 외에는 불필요한 부분이기 때문에 home화면 이외에는 나타나지 않도록 default.html을 수정하도록 하자.

Site Title 부분은 아래와 같이 수정해주자. 

![05]({{ site.baseurl }}/assets/images/etc/102_05.png)


```html
<!-- Site Title
================================================== -->
{% raw %} {% if page.url == "/" %} {% endraw %}
<div class="mainheading">
    <h1 class="sitetitle">{% raw %} {{ site.name }} {% endraw %}</h1>
    <p class="lead">
        {% raw %} {{ site.description }} {% endraw %}
    </p>
</div>
{% raw %} {% endif %} {% endraw %}
```

메일구독기능의 경우 현재 필요하지 않고, 유용성이 적을것같아 삭제한다. 아래 부분을 default.html파일에서 삭제하면 된다.

```html

<!-- Bottom Alert Bar
================================================== -->
{% raw %} {% if site.mailchimp-list %} {% endraw %}
<div class="alertbar">
	<div class="container text-center">
		<span><img src="{{ site.baseurl }}/{{ site.logo }}" alt="{{site.title}}"> &nbsp; Never miss a <b>story</b> from us, subscribe to our newsletter</span>
        <form action="{{site.mailchimp-list}}" method="post" name="mc-embedded-subscribe-form" class="wj-contact-form validate" target="_blank" novalidate>
            <div class="mc-field-group">
            <input type="email" placeholder="Email" name="EMAIL" class="required email" id="mce-EMAIL" autocomplete="on" required>
            <input type="submit" value="Subscribe" name="subscribe" class="heart">
            </div>
        </form>
	</div>
</div>
{% raw %} {% endif %} {% endraw %}

```

메인화면은 Featured와 All Stroies 로 나뉘어 있는데, Featured를 `시리즈 1화모음` 으로, All Stories는 최신글모음 으로 수정하자.  

![06]({{ site.baseurl }}/assets/images/etc/102_06.png)

이 부분은 index.html 파일을 수정하여 해결가능하다. (최상위 디렉토리에 존재) 아래와 같이 Featured 주석부분의 <h2> 태그와 Posts Index 주석부분의 <h2>태그를 수정하자

```html
<!-- Featured
================================================== -->
<section class="featured-posts">
    <div class="section-title">
        <h2><span>시리즈1화 모음</span></h2>
    </div>
    <div class="row">

<...중략...>

<!-- Posts Index
================================================== -->
<section class="recent-posts">

    <div class="section-title">

        <h2><span>최신글 모음</span></h2>
		</div>

<...후략...>
```

아래와 같이 잘 변경된것을 확인할수 있다.

![07]({{ site.baseurl }}/assets/images/etc/102_07.png)