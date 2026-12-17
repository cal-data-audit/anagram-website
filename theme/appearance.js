(() => {
  const key = 'anagram-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="color-scheme"]');
  const styles = document.getElementById('dark-styles');
  const toggle = document.querySelector('.theme-toggle');
  const chartSources = document.querySelectorAll('picture source[srcset$="#dark"]');
  const systemTheme = () => system.matches ? 'dark' : 'light';

  function apply(value) {
    const theme = value === 'dark' || value === 'light' ? value : null;
    meta.content = theme || 'light dark';
    styles.media = theme ? (theme === 'dark' ? 'all' : 'not all') : system.media;
    const dark = (theme || systemTheme()) === 'dark';
    // SVGs use :target to follow the page even when the OS theme differs.
    for (const source of chartSources) {
      source.media = dark ? source.dataset.size || 'all' : 'not all';
    }
    const action = dark ? 'Switch to light mode' : 'Switch to dark mode';
    toggle.setAttribute('aria-label', action);
    toggle.title = action;
  }

  apply(meta.content);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    // Returning to the system's current theme clears the override.
    const theme = meta.content === 'light dark' ? systemTheme() : meta.content;
    const next = theme === 'dark' ? 'light' : 'dark';
    const override = next === systemTheme() ? null : next;
    apply(override);
    try {
      if (override) localStorage.setItem(key, override);
      else localStorage.removeItem(key);
    } catch { /* This tab can still switch themes without storage. */ }
  });
  system.addEventListener('change', () => apply(meta.content));
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
})();
