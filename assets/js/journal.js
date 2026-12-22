const topics = document.querySelector('.dropdown-toggle');
const panel = document.querySelector('#topics');
const dropdown = topics.closest('.dropdown');


function setTopics(open) {
  topics.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
}

topics.addEventListener('click', () => setTopics(panel.hidden));
document.addEventListener('click', event => {
  if (!dropdown.contains(event.target) || event.target.closest('#topics a')) setTopics(false);
});
document.addEventListener('focusin', event => {
  if (!dropdown.contains(event.target)) setTopics(false);
});
window.addEventListener('pageshow', () => setTopics(false));
document.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return;
  if (!dropdown.contains(event.target)) return;
  if (event.key === 'Escape' && !panel.hidden) {
    setTopics(false);
    topics.focus();
    return;
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  setTopics(true);
  const links = [...panel.querySelectorAll('a')];
  const index = links.indexOf(event.target);
  const last = links.length - 1;
  const next = {
    ArrowDown: index === last ? 0 : index + 1,
    ArrowUp: index <= 0 ? last : index - 1,
    Home: 0,
    End: last
  };
  links[next[event.key]].focus();
});

// Keep a project's fragment intact when skipping the header.
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  const main = document.querySelector('#main-content');
  main.focus({ preventScroll:true });
  main.scrollIntoView({block:'start'});
});
