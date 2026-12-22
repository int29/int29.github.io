const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(process.argv[2] || '_site');
// Shared styles must use declared design tokens. Artwork and syntax themes
// have their own palettes and are checked separately from UI components.
const readCSS = name => fs.readFileSync(path.join(root, 'assets/css', name + '.css'), 'utf8');
const declared = new Set(Array.from(readCSS('tokens').matchAll(/(--[a-z0-9-]+)\s*:/gi), match => match[1]));
for (const file of ['journal', 'guide']) {
  const css = readCSS(file).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /(?:[: ,]\s*)(?:#[a-f0-9]{3,8}\b|(?:rgb|hsl|oklch)a?\()/i, file + ' should use color tokens');
  for (const [, token] of css.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    assert(declared.has(token), file + ' uses undefined token ' + token);
  }
}
const baseurl = process.argv[3] || '';
const artifacts = path.join(__dirname, 'artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

// Match Pages' extensionless URLs while serving the already-built files.
const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (baseurl && !pathname.startsWith(baseurl + '/')) { res.writeHead(404).end(); return; }
  pathname = pathname.slice(baseurl.length);
  const target = path.resolve(root, '.' + pathname);
  if (!target.startsWith(root + path.sep) && target !== root) { res.writeHead(403).end(); return; }
  const file = [target, path.join(target, 'index.html'), target + '.html'].find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!file) { res.writeHead(404).end(); return; }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Third-party comments do not affect navigation assertions.
    await page.route(/disqus\.com/, route => route.abort());
    await page.goto(origin + baseurl + '/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('title').count(), 1);
    assert.equal(await page.locator('html').getAttribute('lang'), 'ko-KR');
    assert.equal(await page.locator('script[src*="googletagmanager"]').count(), 0);

    assert(await page.locator('.brand img').evaluate(img => img.naturalWidth === 32 && img.src.endsWith('/mark.svg')));
    assert(await page.locator('#knot').evaluate(canvas => {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels.some((channel, i) => i % 4 === 3 && channel > 0);
    }));
    if (await page.locator('.featured-posts .space').count()) assert(await page.locator('.featured-posts .space').first().evaluate(async link => {
      const image = new Image();
      image.src = getComputedStyle(link).backgroundImage.slice(5, -2);
      await image.decode();
      return image.naturalWidth > 0;
    }));

    const projectLinks = page.locator('.project-grid .space');
    const urls = await projectLinks.evaluateAll(links => links.map(a => a.href));
    assert.equal(await page.locator('.home-recent .project').count(), 0);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({width, height:1000});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Home overflow at ' + width);
    }
    const pager = page.locator('.project-pager');
    if (urls.length > 6) {
      const cards = page.locator('.project-tile:visible');
      assert.equal(await cards.count(), 6);
      const positions = await cards.evaluateAll(nodes => nodes.map(n => n.offsetTop));
      assert.equal(new Set(positions).size, 2);
      assert.equal(positions.filter(y => y === positions[0]).length, 3);
      await page.locator('.featured-posts').screenshot({path:path.join(artifacts,'project-grid.png')});
      await pager.locator('button').last().click();
      assert.equal(await cards.count(), Math.min(6, urls.length - 6));
      assert.equal(await cards.first().locator('a').evaluate(a => a.href), urls[6]);
      await pager.locator('button').last().press('ArrowLeft');
      assert.equal(await cards.count(), 6);
      await page.setViewportSize({width:320, height:780});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.setViewportSize({width:1440, height:1000});
    } else {
      assert.equal(await pager.count(), 0);
    }
    const projectsURL = await page.locator('#navbarMediumish > li > a').first().evaluate(a => a.href);
    assert.equal(await page.locator('.featured-posts .heading a').evaluate(a => a.href), projectsURL);
    await page.goto(projectsURL);
    assert.deepEqual(await page.locator('.project-detail').evaluateAll(panels => panels.map(panel => location.href + '#' + panel.id)), urls);
    const active = page.locator('.project-detail:visible');
    const directoryRows = page.locator('.directory-row');
    assert.equal(await active.count(), 0);
    assert.equal(await directoryRows.count(), urls.length);
    assert.equal(await directoryRows.locator('.project-banner h2').count(), urls.length);
    assert.equal(await page.locator('#project-directory .project-reading, #project-directory .evidence').count(), 0);
    const suffix = urls.length > 1 ? '-multi' : '';
    for (const width of [320,768,390]) {
      await page.setViewportSize({width,height:844});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'Directory overflow at ' + width);
    }
    await page.screenshot({path:path.join(artifacts,'directory-mobile'+suffix+'.png'),fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    await page.screenshot({path:path.join(artifacts,'directory' + suffix + '.png'),fullPage:true});
    if (urls.length > 1) {
      if (await page.locator('#project-filters').isVisible()) {
        const filters = page.locator('#project-filters button');
        await filters.nth(1).click();
        assert(await page.locator('.directory-row:visible').count() < urls.length);
        await filters.first().click();
      }
      await page.setViewportSize({width:390,height:844});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await directoryRows.last().click();
      assert(await page.locator('.project-strip [aria-current]').evaluate(el => el.getBoundingClientRect().left >= 0 && el.getBoundingClientRect().right <= innerWidth));
      await page.click('#back-to-projects');
      if (urls.length > 3) assert(await page.evaluate(() => scrollY > 0));
      await page.setViewportSize({width:1440,height:1000});
      await page.fill('#project-search', 'zzz_no_match_zz');
      assert(await page.locator('#directory-empty').isVisible());
      await page.click('#directory-empty button');
      await page.selectOption('#project-order','title');
      const term = await directoryRows.first().locator('h2').innerText();
      await page.fill('#project-search',term);
      await directoryRows.first().click();
      const firstURL = page.url();
      const selected = page.locator('.project-strip [aria-current]');
      assert.equal(await selected.evaluate(el => el.href), firstURL);
      await selected.press('ArrowRight');
      assert.notEqual(page.url(), firstURL);
      await page.goBack();
      await page.waitForURL(firstURL);
      await page.click('#back-to-projects');
      assert.equal(await page.inputValue('#project-search'),term);
      assert.equal(await page.inputValue('#project-order'),'title');
      await page.fill('#project-search','');
      if (urls.length > 3) {
        await directoryRows.first().click();
        const rail = page.locator('.project-strip');
        const before = await rail.evaluate(el => el.scrollLeft);
        await page.locator('.switch-buttons button').last().click();
        assert.notEqual(await rail.evaluate(el => el.scrollLeft),before);
        await page.click('#back-to-projects');
      }
    }
    if (!urls.length) {
      assert(await page.locator('#directory-rows').getByText('등록된 프로젝트가 없습니다.').isVisible());
    } else {
      await directoryRows.first().click();
      assert.equal(await active.count(),1);
      await page.click('#back-to-projects');
      assert.equal(await active.count(),0);
      await page.goto(urls[0]);
      const flow = active;
      await flow.waitFor({state:'visible',timeout:4000});
      assert(await flow.locator('.history-link').count()>0);
      assert.equal(await page.locator('h1:visible').count(),1);
      await page.reload({waitUntil:'networkidle'});
      assert.equal(await page.evaluate(()=>scrollY),0);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.screenshot({path:path.join(artifacts,'project-detail'+suffix+'.png'),fullPage:true});
      for(const width of [320,390,768]) {
        await page.setViewportSize({width,height:844});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if(width===390) await page.screenshot({path:path.join(artifacts,'project-detail-mobile.png'),fullPage:true});
      }
      await page.setViewportSize({width:1440,height:1000});
      await page.goto(origin + baseurl + '/');

    }
    // Dropdowns support click, keyboard navigation, outside click and child links.
    const firstMenu = page.locator('.mediumnavigation .nav-item.dropdown').first();
    const toggle = firstMenu.locator('button.dropdown-toggle');
    assert.equal(await page.locator('#site-search, #search-query, #search-results-modal, script[src*="search.js"]').count(),0);
    await toggle.focus();
    await toggle.press('ArrowUp');
    assert(await firstMenu.locator('.dropdown-item').last().evaluate(el => el === document.activeElement));
    assert.equal(await firstMenu.locator('.dropdown-item:not(.all-posts) span').filter({hasText: /^0편$/}).count(), 0);
    await page.keyboard.press('Home');
    assert(await firstMenu.locator('.dropdown-item').first().evaluate(el => el === document.activeElement));
    await page.keyboard.press('End');
    assert(await firstMenu.locator('.dropdown-item').last().evaluate(el => el === document.activeElement));
    await toggle.focus();
    await toggle.press('ArrowDown');
    assert(await firstMenu.locator('.dropdown-item').first().evaluate(element => element === document.activeElement));
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert(await toggle.evaluate(element => element === document.activeElement));
    await toggle.click();
    await page.locator('#topics').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    await page.screenshot({ path: path.join(artifacts, 'navigation-desktop.png') });
    await page.locator('main').click({ position: { x: 10, y: 100 } });
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await toggle.click();
    const childLink = firstMenu.locator('.dropdown-item').last();
    const childHref = await childLink.getAttribute('href');
    await childLink.click();
    await page.waitForURL(origin + childHref);
    if(childHref !== baseurl+'/posts/') {
      assert.equal(await firstMenu.locator('.dropdown-item.active').count(), 1);
      assert(await firstMenu.evaluate(element => element.classList.contains('active')));
    }
    await page.goto(origin + baseurl + '/', { waitUntil: 'networkidle' });

    if (urls.length) {
      const more = page.locator('.featured-posts a:is(.space, .text-dark)').first();
      const href = await more.getAttribute('href');
      assert(!href.startsWith('//'));
      await more.click();
      await page.waitForURL(origin + href);
      const record = active.locator('.history-link').first();
      const destination = await record.getAttribute('href');
      await record.click();
      await page.waitForURL(origin + destination);
      if(await page.locator('.post-top-meta').count()) assert.equal(await page.locator('.post-top-meta .author-thumb').getAttribute('alt'), 'int29');
      assert.equal(await page.locator('.post-top-meta .follow').count(), 0);
      await page.goto(origin + baseurl + '/', { waitUntil: 'networkidle' });

    }
    // Compare the complete project history with every blog page, including mixed categories.
    await page.goto(projectsURL);
    const projectPosts = new Set(await page.locator('.history-link').evaluateAll(nodes=>nodes.map(a=>a.href)));
    const blogPosts = new Set();
    let blogURL = origin + baseurl + '/posts/';
    while (blogURL) {
      await page.goto(blogURL);
      const entries = await page.locator('main .entry a').evaluateAll(nodes=>nodes.map(a=>a.href));
      if(blogPosts.size) assert(entries.length, 'Empty pagination page');
      for (const url of entries) {
        assert(!projectPosts.has(url) && !blogPosts.has(url), url);
        blogPosts.add(url);
      }
      const next = page.locator('.pagination a').filter({hasText:'다음'});
      blogURL = await next.count() ? await next.evaluate(a=>a.href) : null;
    }
    assert.equal(await page.locator('#topics .all-posts span').textContent(), blogPosts.size+'편');
    for(const route of ['/', '/tags','/Kaggle','/ML']) {
      await page.goto(origin + baseurl + route);
      const links = await page.locator('main .entry a').evaluateAll(nodes=>nodes.map(a=>a.href));
      assert(links.every(url=>blogPosts.has(url)),route);
    }
    for(const group of [projectPosts,blogPosts]){
      for(const url of group){
        await page.goto(url, {waitUntil:'domcontentloaded'});
        const neighbors = await page.locator('.neighbors a').evaluateAll(nodes=>nodes.map(a=>a.href));
        assert(neighbors.every(link=>group.has(link)),url);
      }
    }

    if (fs.existsSync(path.join(root, 'posts/page3/index.html'))) {
      await page.goto(origin + baseurl + '/posts/page3/', { waitUntil: 'networkidle' });
      const firstPage = page.locator('.pagination a').filter({ hasText: /^1$/ });
      assert.equal(await firstPage.getAttribute('href'), baseurl + '/posts/');
      await firstPage.click();
      await page.waitForURL(origin + baseurl + '/posts/');
    }

    await page.goto(origin + baseurl + '/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(artifacts, 'home-desktop'+suffix+'.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin + baseurl + '/', { waitUntil: 'networkidle' });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: path.join(artifacts, 'home-mobile'+suffix+'.png'), fullPage: true });
    for (const target of [new URL(projectsURL).pathname.slice(baseurl.length), '/posts/']) {
      const link = page.locator('#navbarMediumish > li > a[href="' + baseurl + target + '"]');
      await link.click();
      await page.waitForURL(origin + baseurl + target);
      assert.equal(await link.getAttribute('aria-current'), 'page');
      assert.equal(await page.locator('#navbarMediumish > li > [aria-current]').count(), 1);
    }
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.evaluate(() => window.scrollTo(0, 300));
    const panelFits = () => page.locator('#topics').evaluate(el => {
      const bounds = el.getBoundingClientRect();
      return bounds.width > 0 && bounds.left >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
    });
    assert(await panelFits());

    assert.equal(await page.locator('.mediumnavigation').evaluate(element => element.getBoundingClientRect().top), 0);
    await page.screenshot({ path: path.join(artifacts, 'navigation-mobile.png') });
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#site-search').count(), 0);

    await page.goto(origin + baseurl + '/design-system/');
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({width, height: 900});
      await toggle.click();
      assert(await panelFits(), 'Topic menu overflow at ' + width);
      await page.keyboard.press('Escape');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Guide overflow at ' + width);
      assert(await page.locator('.guide .primary').evaluate(button =>
        getComputedStyle(button).backgroundColor === getComputedStyle(document.querySelector('.guide h1')).color));
    }
    await page.screenshot({ path: path.join(artifacts, 'design-system.png'), fullPage: true });
    assert.deepEqual(errors, []);
    console.log('Browser checks passed: dropdowns, keyboard controls, active links, separate project and blog archives, pagination and mobile menu.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
