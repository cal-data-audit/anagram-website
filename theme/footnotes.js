(() => {
  const scope = '.post-content';
  for (const link of document.querySelectorAll(scope + ' a[href^="#"]')) {
    const dest = document.getElementById(link.hash.slice(1));
    if (!dest || !(link.matches('a.cite') || /^#fn[:\d-]/.test(link.hash))) continue;
    const trigger = link.closest('sup') || link;
    const markdownNumber = /^#fn(\d+)$/.exec(link.hash)?.[1];
    trigger.dataset.noteLabel = markdownNumber || link.textContent.trim().replace(/^\[|\]$/g, '');
    dest.dataset.noteNumber = trigger.dataset.noteLabel;
    const kind = link.matches('a.cite') ? 'Reference' : 'Footnote';
    trigger.dataset.noteTitle = kind + ' ' + trigger.dataset.noteLabel;
  }

  // The Markdown draft separates adjacent citation links with optional word breaks.
  for (const link of document.querySelectorAll(scope + ' a.cite[data-note-label]')) {
    if (!/^\d+$/.test(link.dataset.noteLabel)) continue;
    let previous = link.previousSibling;
    while (previous && (previous.nodeName === 'WBR' ||
      (previous.nodeType === Node.TEXT_NODE && /^\s*,?\s*$/.test(previous.textContent)))) {
      previous = previous.previousSibling;
    }
    link.textContent = link.dataset.noteLabel;
    if (previous?.classList?.contains('citation-group')) {
      while (previous.nextSibling !== link) previous.nextSibling.remove();
      previous.lastChild.before(', ', link);
    } else {
      const group = document.createElement('span');
      group.className = 'citation-group';
      link.before(group);
      group.append('[', link, ']');
    }
  }

  jQuery.bigfoot({
    scope, popoverCreateDelay: 0, anchorPattern: /^#(?:ref-|fn[:\d-])/i, actionOriginalFN: 'ignore', useFootnoteOnlyOnce: false,
    buttonMarkup: '<span class="bigfoot-footnote__container"><button type="button" class="bigfoot-footnote__button" data-footnote-identifier="{{FOOTNOTEID}}" data-footnote-number="{{FN:data-note-number}}" data-bigfoot-footnote="{{FOOTNOTECONTENT}}" aria-label="{{SUP:data-note-title}}" aria-expanded="false">{{SUP:data-note-label}}</button></span>',
    activateCallback: panel => {
      const id = panel.attr('data-footnote-identifier');
      const button = document.querySelector('button[data-footnote-identifier="' + id + '"]');
      panel.attr({ id: 'note-popup-' + id, 'aria-label': button.getAttribute('aria-label') });
      panel.find('.n, .footnote-backref, .reversefootnote').remove();
      button.setAttribute('aria-controls', 'note-popup-' + id);
    }
  });
  new MutationObserver(changes => {
    for (const { target } of changes) {
      if (target.matches('button.bigfoot-footnote__button')) {
        const open = target.classList.contains('is-active');
        target.setAttribute('aria-expanded', String(open));
        if (!open) target.removeAttribute('aria-controls');
      }
    }
  }).observe(document.querySelector(scope), {subtree:true, attributes:true, attributeFilter:['class']});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      document.querySelector('.bigfoot-footnote__button.is-active')?.focus({preventScroll:true});
    }
  }, true);
})();
