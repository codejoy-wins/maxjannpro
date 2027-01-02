(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const labels = [...document.querySelectorAll('.stills a')];
  const buttons = labels.map((link,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = link.innerHTML;
    b.setAttribute('aria-controls','frame');
    b.setAttribute('aria-pressed', String(i === 0 && $('still').src === link.querySelector('img').src));
    b.onclick = () => selectScene(i, true);
    link.replaceWith(b);
    return b;
  });
  $('hint').textContent = 'Choose a still, then play from that moment on YouTube.';
  function selectScene(index, jump) {
    const link = labels[index], img = link.querySelector('img');
    const time = link.querySelector('time').textContent;
    $('still').src = img.src;
    $('still').alt = link.dataset.alt;
    $('scene-name').textContent = link.querySelector('span').textContent;
    $('film-link').href = link.href;
    $('film-link').setAttribute('aria-label', 'Play '+$('title').textContent.trim()+' on YouTube from '+time);
    $('when').textContent = 'Play from '+time;
    buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    const frame = $('frame').getBoundingClientRect();
    if (jump && (frame.top < -8 || frame.bottom > innerHeight)) {
      $('frame').scrollIntoView({block:'start'});
    }
  }
  const toggle = $('find');
  if (!toggle) return;
  toggle.hidden = false;
  toggle.onclick = () => {
    const zoom = toggle.closest('.lens').classList.toggle('enlarged');
    toggle.setAttribute('aria-pressed',String(zoom));
    toggle.querySelector('span').textContent = zoom ? 'See the whole eye' : 'Find the boat';
  };
})();
