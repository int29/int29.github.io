// Without JavaScript the complete project grid remains readable.
(() => {
  const grid = document.getElementById('home-projects');
  const pager = grid.nextElementSibling;
  const cards = [...grid.children];
  const size = Number(grid.dataset.pageSize);
  const pages = Math.ceil(cards.length / size);
  let page = 0;

  function show(index, focusIndex) {
    page = (index + pages) % pages;
    const start = page * size;
    cards.forEach((card, i) => { card.hidden = i < start || i >= start + size; });
    pager.querySelector('span').textContent = (page + 1) + ' / ' + pages;
    if (focusIndex !== undefined) {
      cards[Math.min(start + focusIndex, cards.length - 1)].querySelector('a').focus();
    }
  }

  const [prev, next] = pager.querySelectorAll('button');
  prev.onclick = () => show(page - 1);
  next.onclick = () => show(page + 1);
  grid.parentElement.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const card = event.target.closest('.project-tile');
    show(page + (event.key === 'ArrowLeft' ? -1 : 1), card ? cards.indexOf(card) % size : undefined);
  });
  let start;
  grid.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive:true });
  grid.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      show(page + (dx < 0 ? 1 : -1));
      grid.parentElement.scrollIntoView({block:'start'});
    }
  }, { passive:true });
  show(0);
  pager.removeAttribute('inert');
})();
