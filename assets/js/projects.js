(() => {
  const directory = document.querySelector('#project-directory');
  const switcher = document.querySelector('#project-switcher');
  const back = document.querySelector('#back-to-projects');
  const panels = [...document.querySelectorAll('.project-detail')];
  const strip = switcher.querySelector('.project-strip');
  const cards = [...switcher.querySelectorAll('.project-strip a')];
  const rows = [...directory.querySelectorAll('.directory-row')];
  const search = directory.querySelector('#project-search');
  const order = directory.querySelector('#project-order');
  const filters = directory.querySelector('#project-filters');
  const empty = directory.querySelector('#directory-empty');
  const buttons = switcher.querySelector('.switch-buttons');
  let field = '';
  let lastRow;
  let listY = 0;

  function filterList() {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const row of rows) {
      const text = row.textContent.toLowerCase();
      row.hidden = Boolean(field && row.dataset.field !== field) || !terms.every(term => text.includes(term));
      if (!row.hidden) count++;
    }
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', button.dataset.field === field);
    }
    empty.hidden = count !== 0;
    document.querySelector('#project-count').textContent = count + '개';
  }
  if (search) {
    for (const button of filters.children) {
      button.onclick = () => { field = button.dataset.field; filterList(); };
    }
    search.oninput = filterList;
    empty.querySelector('button').onclick = () => {
      field = '';
      search.value = '';
      filterList();
      search.focus();
    };
    order.onchange = () => {
      const sorted = rows.slice().sort((a, b) => {
        if (order.value === 'title') return a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent, 'ko');
        if (order.value === 'count') return b.dataset.count - a.dataset.count;
        return b.dataset.date - a.dataset.date;
      });
      document.querySelector('#directory-rows').append(...sorted);
    };
    order.onchange();
    filterList();
  }

  // Scroll only the card rail so switching never moves the page vertically.
  function reveal(index) {
    if (!strip) return;
    const card = cards[index];
    strip.scrollLeft += card.getBoundingClientRect().left - strip.getBoundingClientRect().left;
  }
  if (buttons) {
    const [previous, next] = buttons.querySelectorAll('button');
    const step = () => matchMedia('(max-width:760px)').matches ? 1 : 3;
    const firstIndex = () => cards.findIndex(card => card.getBoundingClientRect().left >= strip.getBoundingClientRect().left - 1);
    const atEnd = () => strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    previous.onclick = () => reveal(strip.scrollLeft < 2 ? cards.length - 1 : Math.max(0, firstIndex() - step()));
    next.onclick = () => reveal(atEnd() ? 0 : Math.min(cards.length - 1, firstIndex() + step()));
    strip.onscroll = () => {
      const first = Math.max(0, firstIndex());
      const range = step() === 1 ? first + 1 : (first + 1) + '–' + Math.min(first + step(), cards.length);
      buttons.querySelector('span').textContent = range + ' / ' + cards.length;
    };
  }

  const directoryTitle = document.title;
  const portfolio = directory.closest('.portfolio');
  function render(moveFocus = false) {
    const index = panels.findIndex(panel => panel.id === location.hash.slice(1));
    const detail = index !== -1;
    directory.hidden = detail;
    switcher.hidden = !detail;
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    cards.forEach((card, i) => {
      if (i === index) card.setAttribute('aria-current', 'page');
      else card.removeAttribute('aria-current');
    });
    portfolio.dataset.ready = 'true';
    document.title = detail ? panels[index].getAttribute('aria-label') + ' | ' + directoryTitle : directoryTitle;
    if (detail) {
      reveal(index);
      if (buttons) strip.onscroll();
      if (moveFocus) {
        const target = strip?.contains(document.activeElement) ? cards[index] : panels[index].querySelector('h1');
        target.focus({preventScroll:true});
      }
    } else if (moveFocus) {
      (lastRow || directory.querySelector('h1')).focus({preventScroll:true});
    }
    window.scrollTo(0, detail ? 0 : listY);
  }
  function navigate(link) {
    if (link.classList.contains('directory-row')) {
      lastRow = link;
      listY = window.scrollY;
    }
    if (link.href !== location.href) history.pushState(null, '', link.href);
    render(true);
  }
  for (const link of [...rows, ...cards, back]) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      navigate(link);
    });
  }
  strip?.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = cards.indexOf(event.target.closest('a'));
    navigate(cards[(index + (event.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length]);
  });
  window.addEventListener('hashchange', () => render(true));
  window.addEventListener('pageshow', event => { if (event.persisted) render(); });
  window.addEventListener('resize', () => {
    const index = cards.findIndex(card => card.hasAttribute('aria-current'));
    if (index >= 0) { reveal(index); if (buttons) strip.onscroll(); }
  });
  render();
})();
