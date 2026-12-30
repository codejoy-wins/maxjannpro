'use strict';
(() => {
  const q = s => document.querySelector(s);
  const list = s => Array.from(document.querySelectorAll(s));

  // Let a downloaded copy take visitors to the rest of the live site.
  const local = location.protocol === 'file:';
  const links = list('a[href^="/"]');
  if (local) links.forEach(a => { a.href = new URL(a.getAttribute('href'), 'https://maxjann.com/'); });
  for (const a of list('.doors a span,.actions a,.field a,#directory a')) {
    a.insertAdjacentHTML('beforeend','<svg class="ic" aria-hidden="true"><use href="#arrow"/></svg>');
  }

  const sections = list('.bar nav a').map(link => ({link, node:q(link.hash)}));
  let scheduled = false;
  function currentSection() {
    scheduled = false;
    const threshold = q('.mast').offsetHeight + Math.min(innerHeight * .27,220);
    const active = sections.filter(s => s.node.getBoundingClientRect().top <= threshold).pop() || sections[0];
    sections.forEach(({link}) => {
      if (active.link === link) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function refresh() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(currentSection); }
  }
  currentSection();
  addEventListener('scroll', refresh, {passive:true});
  addEventListener('resize', refresh);

  const pilot = q('#pilot');
  const cue = q('#cue');
  cue.hidden = false;
  cue.addEventListener('click', () => {
    pilot.currentTime = 54;
    pilot.focus({preventScroll:true});
    pilot.scrollIntoView({block:'center'});
    pilot.play().catch(() => { pilot.focus(); });
  });

  const directory = q('#directory');
  const groups = list('#directory section');
  function clean(text) {
    return text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  }
  const pages = groups.flatMap(group => {
    const title = group.querySelector('h3').textContent;
    return [...group.querySelectorAll('a')].map(link => ({
      link, group:group.id, title, name:clean(link.querySelector('strong').textContent),
      index:clean([title,link.querySelector('strong').textContent,link.textContent,link.dataset.tags || '',link.pathname].join(' '))
    }));
  });
  const covers = new Map(list('.doors a').map(a => [a.hash.slice(1), a.querySelector('img').src]));
  const picks = pages.filter(p => !['people'].includes(p.group) && !p.link.href.endsWith('/shop/'));
  const surprise = q('#surprise');
  function choose() {
    const pool = picks.filter(p => p.link.href !== surprise.href);
    surprise.href = pool[Math.floor(Math.random() * pool.length)].link.href;
  }
  choose();
  addEventListener('pageshow',choose);
  surprise.addEventListener('click', () => setTimeout(choose,120));

  const dialog = q('#guide');
  if (typeof dialog.showModal !== 'function') return;
  directory.hidden = true;
  const query = q('#query');
  const results = q('#results');
  const all = q('#all');
  let groupID = '';
  const heading = q('#guide-title');
  function render() {
    const value = clean(query.value);
    const context = value ? '' : groupID;
    const terms = value.split(' ');
    const matches = pages.filter(p => (!context || p.group === context) && terms.every(t => p.index.includes(t)));
    if (value) matches.sort((a,b) => Number(b.name.includes(value)) - Number(a.name.includes(value)));
    heading.textContent = context ? groups.find(g => g.id === context).querySelector('h3').textContent : 'Find a page';
    if (covers.has(context)) dialog.style.setProperty('--guide-art', 'url("' + covers.get(context) + '")');
    else dialog.style.removeProperty('--guide-art');
    q('#count').textContent = matches.length + (matches.length === 1 ? ' destination' : ' destinations');
    all.hidden = !(context || query.value.length);
    results.replaceChildren(...matches.map(p => p.link.cloneNode(true)));
    if (context && matches.length) results.firstElementChild.classList.add('suggestion');
    if (!matches.length) {
      const message = document.createElement('p');
      message.textContent = 'No matches. Try “guitar”, “chess” or “Gem”.';
      results.append(message);
    }
    results.scrollTop = 0;
  }
  function open(id) {
    if (dialog.open) return;
    groupID = id === 'directory' ? '' : id;
    query.value = '';
    render();
    dialog.showModal();
    if (!groupID) query.focus({preventScroll:true});
  }
  list('[data-guide]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open(link.hash.slice(1));
    });
  });
  function openFromHash() {
    const id = location.hash.slice(1);
    if (id === 'directory' || groups.some(g => g.id === id)) open(id);
  }
  addEventListener('hashchange',openFromHash);
  openFromHash();
  all.addEventListener('click', () => {
    groupID = '';
    query.value = '';
    render();
    query.focus();
  });
  query.addEventListener('input',render);
  query.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      const first = results.querySelector('a');
      if (!first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    }
  });
  addEventListener('keydown', event => {
    if (event.key !== '/' || event.metaKey || event.altKey || event.ctrlKey || event.target.matches('input,textarea,video,[contenteditable]')) return;
    event.preventDefault();
    if (dialog.open) query.focus();
    else open('directory');
  });
  results.addEventListener('click',event => {
    if (event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.shiftKey) dialog.close();
  });
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
})();
