(() => {
  const filter = document.querySelector('.book-filter');
  if (filter) {
    const search = filter.querySelector('input');
    const books = [...document.querySelectorAll('.books-grid li')];
    const count = document.querySelector('[data-book-count]');
    const empty = document.querySelector('.empty');
    const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

    const update = () => {
      const term = normalize(search.value);
      let found = 0;
      for (const book of books) {
        const visible = normalize(book.dataset.title).includes(term);
        book.hidden = !visible;
        if (visible) found += 1;
      }
      count.textContent = term ? `${found} / ${books.length} 册` : `${books.length} 册`;
      empty.hidden = found > 0;
    };

    filter.hidden = false;
    search.addEventListener('input', update);
    window.addEventListener('pageshow', update);
    update();
  }

  const controls = document.querySelector('.type-controls');
  const sizes = new Set(['small', 'medium', 'large']);
  const storageKey = 'nanhuaijin-reading-size';
  const currentUrl = new URL(window.location.href);
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // The URL also carries the preference when file access restricts storage.
  }
  const fromUrl = currentUrl.searchParams.get('font');
  const initialSize = sizes.has(fromUrl) ? fromUrl : (sizes.has(saved) ? saved : 'medium');
  const buttons = controls ? [...controls.querySelectorAll('button')] : [];
  const localLinks = [...document.querySelectorAll('a[href]')]
    .map((link) => [link, link.getAttribute('href')])
    .filter(([, href]) => /^(?![a-z]+:|\/\/|#)[^?#]+\.html(?:[?#]|$)/i.test(href));

  const applySize = (size) => {
    document.documentElement.dataset.textSize = size;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.size === size));
    }
    for (const [link, originalHref] of localLinks) {
      const url = new URL(originalHref, currentUrl);
      url.searchParams.set('font', size);
      const path = originalHref.split(/[?#]/, 1)[0];
      link.setAttribute('href', `${path}${url.search}${url.hash}`);
    }
  };

  if (controls) {
    controls.hidden = false;
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const size = button.dataset.size;
        applySize(size);
        try {
          localStorage.setItem(storageKey, size);
        } catch {
          // Page links retain the selected size in their query string.
        }
      });
    }
  }
  if (initialSize !== 'medium' || fromUrl) applySize(initialSize);
})();
