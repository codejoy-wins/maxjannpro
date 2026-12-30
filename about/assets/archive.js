// The original page used site-root images. Keep those on maxjann.com.
(() => {
  const downloaded = location.protocol === 'file:';
  const copies = {
    'mj3.png':'mark.svg',
    'ElamInfinity.png':'elam.webp',
    'intersunset.png':'story.webp',
    'decision.png':'decision.webp'
  };
  function hosted(path) { return new URL(path, 'https://maxjann.com/').href; }
  if (downloaded) {
    document.querySelectorAll('a[href^="/"]').forEach(a => { a.href = hosted(a.getAttribute('href')); });
  }
  function useCopy(img) {
    const original = img.getAttribute('src');
    const copy = copies[original.split('/').pop()];
    if (copy) img.src = 'assets/' + copy;
    else if (original.startsWith('/')) {
      img.addEventListener('error', () => { img.style.display = 'none'; }, {once:true});
      img.src = hosted(original);
    }
  }
  document.addEventListener('error', e => {
    if (e.target instanceof HTMLImageElement && e.target.getAttribute('src').includes('/static/img/')) useCopy(e.target);
  },true);
  if (downloaded) document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('img[src*="/static/img/"]').forEach(useCopy);
  });
})();
