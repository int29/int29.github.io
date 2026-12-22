// Keep a project's fragment intact when skipping the header.
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  const main = document.querySelector('#main-content');
  main.focus({ preventScroll:true });
  main.scrollIntoView({block:'start'});
});

const navigation = document.querySelector('#navbarMediumish');
function closeNavigation(event) {
  const menu = navigation.querySelector('details[open]');
  if (!menu) return;
  if (event.key === 'Escape') {
    menu.querySelector('summary').focus();
  } else if (menu.contains(event.target) && !event.target.closest('a')) {
    return;
  }
  menu.open = false;
}
document.addEventListener('click', closeNavigation);
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target)) closeNavigation(event);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeNavigation(event);
});
