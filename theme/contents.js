(() => {
  const contents = document.querySelector('.contents');
  const narrow = window.matchMedia('(max-width: 77.999rem)');
  function setLayout() { contents.open = !narrow.matches; }
  setLayout();
  narrow.addEventListener('change', setLayout);
  contents.addEventListener('click', (event) => {
    if (narrow.matches && event.target.closest('a')) contents.open = false;
  });

  const sections = Array.from(contents.querySelectorAll('a'), link => ({
    link, heading: document.getElementById(link.hash.slice(1))
  }));
  let previous, pending = false;
  function update() {
    pending = false;
    let current;
    for (const section of sections) {
      if (section.heading.getBoundingClientRect().top > 40) break;
      current = section;
    }
    if (current === previous) return;
    previous?.link.removeAttribute('aria-current');
    contents.querySelector('.current-section')?.classList.remove('current-section');
    if (current) {
      current.link.setAttribute('aria-current', 'location');
      const item = current.link.closest('li');
      (item.parentElement.closest('li') || item).classList.add('current-section');
    }
    previous = current;
  }
  contents.dataset.tracking = '';
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('load', update);
  update();
})();
