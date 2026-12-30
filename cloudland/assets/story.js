'use strict';
(() => {
  // Keep local previews connected to the rest of maxjann.com.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href^="/"]').forEach(a => {
      a.href = new URL(a.getAttribute('href'), 'https://www.maxjann.com/').href;
    });
  }

  const get = selector => document.querySelector(selector);
  const story = get('#the-story');
  const text = get('.reader');
  const bar = get('.reader-bar');
  const smaller = get('#smaller');
  const larger = get('#larger');
  const night = get('#night');
  const progress = get('#progress');
  const live = get('#announce');
  const scales = [.88, 1, 1.13, 1.28, 1.45];
  let size = 1;
  let pending = false;
  function showProgress() {
    pending = false;
    const bounds = story.getBoundingClientRect();
    const fraction = -bounds.top / Math.max(1, bounds.height - innerHeight);
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, fraction)) + ')';
  }
  function update() {
    if (!pending) { requestAnimationFrame(showProgress); pending = true; }
  }
  function applySize() {
    story.style.setProperty('--scale', scales[size]);
    smaller.disabled = size === 0;
    larger.disabled = size === scales.length - 1;
    update();
  }
  function resizeText(delta) {
    // Keep the paragraph currently being read in view as the lines reflow.
    const edge = bar.getBoundingClientRect().bottom + 12;
    const anchor = Array.from(text.children).find(p => p.getBoundingClientRect().bottom > edge);
    const y = anchor?.getBoundingClientRect().top;
    size = Math.max(0, Math.min(scales.length - 1, size + delta));
    applySize();
    if (anchor) scrollBy({top: anchor.getBoundingClientRect().top - y, behavior: 'instant'});
    live.textContent = 'Text size ' + Math.round(100 * scales[size]) + '%';
  }
  smaller.addEventListener('click', () => resizeText(-1));
  larger.addEventListener('click', () => resizeText(1));
  night.addEventListener('click', () => {
    const enabled = story.classList.toggle('night');
    night.querySelector('use').setAttribute('href', enabled ? '#sun' : '#moon');
    night.setAttribute('aria-pressed', String(enabled));
    night.title = enabled ? 'Return to paper' : 'Night reading';
  });
  get('.size').hidden = night.hidden = false;
  applySize();
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  document.fonts?.ready.then(update);

  // Full-resolution JPEG links still work without dialog support.
  const gallery = get('#gallery');
  if (typeof gallery.showModal !== 'function') return;
  const canvas = get('#canvas');
  const art = canvas.querySelector('img');
  const zoom = get('#scale');
  function setView(large, event) {
    const box = art.getBoundingClientRect();
    const x = event ? (event.clientX - box.left) / box.width : .5;
    const y = event ? (event.clientY - box.top) / box.height : .5;
    canvas.classList.toggle('large', large);
    zoom.setAttribute('aria-pressed',String(large));
    zoom.querySelector('span').textContent = large ? 'Fit to screen' : 'Actual size';
    zoom.querySelector('use').setAttribute('href',large ? '#expand' : '#zoom');
    canvas.scrollLeft = large ? art.offsetWidth * x - canvas.clientWidth / 2 : 0;
    canvas.scrollTop = large ? art.offsetHeight * y - canvas.clientHeight / 2 : 0;
  }
  document.querySelectorAll('[data-art]').forEach(a => {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      gallery.showModal();
      setView(false);
    });
  });
  zoom.addEventListener('click', () => setView(!canvas.classList.contains('large')));
  art.addEventListener('click', e => setView(!canvas.classList.contains('large'), e));
  canvas.addEventListener('click', e => { if (e.target === canvas) gallery.close(); });
  canvas.addEventListener('keydown',e => {
    if (e.key === 'Enter') setView(!canvas.classList.contains('large'));
  });
})();
