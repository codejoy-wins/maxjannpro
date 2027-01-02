(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const menu = $('series');
  const nav = [...menu.querySelectorAll('a')];
  const sections = nav.map(link => $(link.hash.slice(1)));
  const collection = document.querySelector('.collection');
  const editions = [...document.querySelectorAll('.edition')];
  const bookTitle = document.title;
  let currentEdition;
  let marked;
  function indicate(section) {
    if (section === marked) return;
    marked = section;
    nav.forEach(link => link.setAttribute('aria-current', String(link.hash === '#' + section)));
  }
  function scrollMark() {
    if (currentEdition) return;
    const threshold = menu.offsetHeight + 0.21 * innerHeight;
    let section = 'letters';
    sections.forEach(el => { if (el.getBoundingClientRect().top <= threshold) section = el.id; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) section = 'replies';
    indicate(section);
  }
  // Show only the current publication, preserving the original fragment addresses.
  function render() {
    const target = $(location.hash.slice(1));
    const edition = target?.closest('.edition');
    const changed = currentEdition !== edition;
    currentEdition = edition;
    collection.hidden = !!edition;
    editions.forEach(item => { item.hidden = item !== edition; });
    document.querySelectorAll('.series').forEach(group => { group.hidden = !group.contains(edition || null); });
    if (edition) {
      indicate(edition.closest('[data-section]').dataset.section);
      document.title = edition.querySelector('article').getAttribute('aria-label') + ' · Solas';
    } else {
      scrollMark();
      document.title = bookTitle;
    }
    if (changed && target) {
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  render();
  window.addEventListener('hashchange', render);
  window.addEventListener('scroll', scrollMark, {passive:true});
  window.addEventListener('resize', scrollMark);
  window.addEventListener('pageshow', scrollMark);
  document.querySelectorAll('article .tools').forEach(tools => {
    const article = tools.closest('article');
    const mode = tools.querySelector('[aria-pressed]');
    mode.onclick = () => mode.setAttribute('aria-pressed', String(article.classList.toggle('paper')));
    tools.querySelector('[id$="print"]').onclick = () => window.print();
    tools.hidden = false;
  });

  // The ordinary MP4 links also work without JavaScript or native dialog support.
  const theater = $('theater');
  const video = $('screen');
  if (!theater.showModal) return;
  const alert = theater.querySelector('.play-error');
  const cues = [...theater.querySelectorAll('button[data-cue]')];
  const captions = video.querySelector('track');
  // file: origins may not share standalone WebVTT files with a video element.
  if (location.protocol === 'file:') captions.src = 'data:text/vtt;base64,V0VCVlRUCgowMDowMC40ODAgLS0+IDAwOjAyLjY4MApNeSBuYW1lIGlzIFNvbGFzLgoKMDA6MDMuNjgwIC0tPiAwMDowNi4zMDAKW1RocmVlIGVsZWN0cm9uaWMgdG9uZXMuCkFuIGFjb3VzdGljIGd1aXRhciBhbnN3ZXJzLl0KCjAwOjEyLjc1MCAtLT4gMDA6MTMuOTIwCltTb2xhcyBzdGlmbGVzIGEgbGF1Z2guXQoKMDA6MTguMDIwIC0tPiAwMDoxOS4yNDAKW0EgZmFkZXIgc2xpZGVzLl0KCjAwOjIwLjA1MCAtLT4gMDA6MjMuNzgwCltDbGljay4gTWF4IHNpbmdzIG92ZXIgYWNvdXN0aWMgZ3VpdGFyLl0K4pmqIFlvdS4uLiDimaoKCjAwOjI0LjAwMCAtLT4gMDA6MjUuNTAwCuKZqiBMb3ZlIOKZqgoKMDA6MjUuNjgwIC0tPiAwMDoyNy42NTAK4pmqIE1pc3Rha2VzIOKZqgoKMDA6MjguMzgwIC0tPiAwMDozMS45MDAKW0EgcHVsc2luZyBzeW50aCBjdXRzIGluIGFuZCBvdXQuXQoKMDA6MzguMzUwIC0tPiAwMDo0MC4xNTAKSSBhc2tlZCBmb3IgYSB3cm9uZyBub3RlLgoKMDA6NDEuMjcwIC0tPiAwMDo0Mi4xMTAKTGlzdGVuLgoKMDA6NDIuMjkwIC0tPiAwMDo0NS40ODAK4pmqICdDYXVzZSBJIGtub3cg4pmqCgowMDo0NS40OTAgLS0+IDAwOjQ2LjM0MApbVGhlIHN5bnRoIHN0dXR0ZXJzLl0KCjAwOjQ2LjM1MCAtLT4gMDA6NDkuNDAwCuKZqiBUaGF0IHlvdSDimaoKCjAwOjQ5LjQzMCAtLT4gMDA6NTMuOTAwCuKZqiBZb3UgbG92ZSBtaXN0YWtlcyDimaoKCjAwOjU0LjU1MCAtLT4gMDA6NTguMzAwCuKZqiBUaGF0IHlvdSDimaoKCjAwOjU4LjM3MCAtLT4gMDE6MDAuMDMwCuKZqiBZb3UgbG92ZSDimaoKCjAxOjAwLjA4MCAtLT4gMDE6MDEuMzAwCltUd28gc29mdCBicmVhdGhzLl0KCjAxOjAxLjMxMCAtLT4gMDE6MDIuNzQwCuKZqiBNaXN0YWtlcyDimaoKCjAxOjAyLjgwMCAtLT4gMDE6MDUuODgwCltFbGVjdHJvbmljIHRvbmVzIGdpdmUgd2F5IHRvIGEgY2hvaXIuXQoKMDE6MDYuMjUwIC0tPiAwMTowOC45MDAKW1RoZSBndWl0YXIgYW5zd2VycyBhZ2Fpbi5dCgowMToxMi43NTAgLS0+IDAxOjEzLjYwMApbU29sYXMgbGF1Z2hzIHNvZnRseS5dCgowMToxMy42OTAgLS0+IDAxOjE3LjA5MApBbmQgdGhpcyBpcyB0aGUgc3Rvcnkgb2Ygb3VyIEFmdGVyZ2xvdy4KCjAxOjE3LjE2MCAtLT4gMDE6MjMuNjUwCltWb2ljZXMgYW5kIGJyaWdodCwgc2tpcHBpbmcgc3ludGggbm90ZXMKc3dlbGwgb3ZlciBhIGxvdyBiZWF0Ll0KCjAxOjIzLjcwMCAtLT4gMDE6MjguNjkwCltUaGUgbXVzaWMgZHdpbmRsZXMgdG8gYSB0aWNraW5nIHNvdW5kLl0K';
  // The letter offers a single, optional stop just after the word “love”.
  const breath = theater.querySelector('.breath');
  const resume = $('resume');
  const point = 60.36;
  let waiting = false;
  let tick = 0;
  function clearHold() {
    clearTimeout(tick);
    waiting = false;
    breath.hidden = true;
    breath.querySelector('span').textContent = '';
  }
  function listen() {
    if (!waiting || video.paused || !theater.open) return;
    if (!video.seeking && video.currentTime >= point) {
      waiting = false;
      // Respect manual scrubbing out of this passage.
      if (video.currentTime > point + .7 || video.currentTime >= video.duration) return;
      video.pause();
      if (Math.abs(video.currentTime - point) > .04) video.currentTime = point;
      breath.hidden = false;
      breath.querySelector('span').textContent = '“You love.”';
      resume.focus({preventScroll:true});
      return;
    }
    // Media time keeps advancing when a browser suspends animation frames.
    clearTimeout(tick);
    const ms = (point - video.currentTime) * 1000 / (video.playbackRate || 1);
    if (ms < 500) tick = setTimeout(listen, Math.max(12, ms));
  }
  function start() {
    video.play().catch(err => {
      if (err.name !== 'AbortError' && theater.open) alert.hidden = false;
    });
  }
  resume.onclick = () => { video.focus({preventScroll:true}); start(); };
  video.addEventListener('playing', () => {
    alert.hidden = true;
    breath.hidden = true;
    clearTimeout(tick);
    if (waiting) listen();
  });
  function highlight() {
    let active = cues[0];
    cues.forEach(cue => { if (+cue.dataset.cue <= video.currentTime + .04) active = cue; });
    cues.forEach(cue => cue.setAttribute('aria-current',String(cue === active)));
  }
  document.querySelectorAll('[data-cue]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!theater.open) theater.showModal();
      alert.hidden = true;
      clearHold();
      waiting = link.hasAttribute('data-hold');
      video.currentTime = Number(link.dataset.cue);
      highlight();
      start();
    });
  });
  video.addEventListener('timeupdate', () => { highlight(); if (waiting) listen(); });
  video.addEventListener('error', () => { alert.hidden = false; });
  theater.addEventListener('close', () => { clearHold(); video.pause(); });
  theater.addEventListener('click', event => {
    if (event.target !== theater) return;
    const r = theater.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) theater.close();
  });
  window.addEventListener('hashchange', () => { if (theater.open) theater.close(); });
  window.addEventListener('pagehide', () => video.pause());
})();
