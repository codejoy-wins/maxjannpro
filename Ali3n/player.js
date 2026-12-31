'use strict';
const byId = id => document.getElementById(id);
const audio = byId('music');
const hosts = [...document.querySelectorAll('[data-dj]')];
const remaining = { Vesper: [], Vector: [] };
const lastPick = {};
const volume = byId('volume');
const seek = byId('seek');
const play = byId('play');
const canvas = byId('spectrum');
const brush = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motion = byId('motion');
let host = 'Vesper', track = null, selection = 0, logged = false;
let context, analyser, gain, bins, frame;
let bassGlow = 0, activeHost = null;
let onAir = false, motionEnabled = !reducedMotion.matches, stageVisible = true;

// Only the music element owns transport. Muted DJ loops follow actual playback,
// never a click alone. A slow, blocked, or missing video leaves the portrait up.
function wantsLoop(button) {
  return onAir && !audio.paused && !audio.ended && !audio.error &&
    button.dataset.dj === host && motionEnabled && stageVisible && !document.hidden;
}

function syncHosts() {
  hosts.forEach(button => {
    const clip = button.querySelector('video');
    button.classList.toggle('on-air', onAir && button.dataset.dj === host);
    if (!clip) return;
    if (!wantsLoop(button)) {
      button.classList.remove('performing');
      if (!clip.paused) clip.pause();
    } else if (clip.paused && !clip.error) {
      clip.muted = true;
      if (!clip.hasAttribute('src')) clip.src = clip.dataset.src;
      clip.play().catch(() => {
        // An older play() may reject after the user has already switched back.
        if (clip.paused) button.classList.remove('performing');
      });
    }
  });
}

function setMotion(enabled) {
  motionEnabled = enabled;
  document.documentElement.dataset.motion = enabled ? 'on' : 'off';
  motion.setAttribute('aria-pressed', String(enabled));
  motion.title = enabled ? 'Turn motion off' : 'Turn motion on';
  syncHosts();
  visualize();
}

function drawTrack(name) {
  const bag = remaining[name];
  if (!bag.length) {
    bag.push(...decks[name]);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (bag.length > 1 && bag.at(-1) === lastPick[name]) {
      [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
    }
  }
  lastPick[name] = bag.pop();
  return lastPick[name];
}

function setVolume() {
  const level = Number(volume.value) / 100;
  volume.setAttribute('aria-valuetext', volume.value + ' percent');
  if (gain) gain.gain.setTargetAtTime(level, context.currentTime, .015);
  else audio.volume = level;
}

function enableSound() {
  const Engine = window.AudioContext || window.webkitAudioContext;
  if (!Engine) return;
  if (!context) {
    context = new Engine();
    analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = .8;
    bins = new Uint8Array(analyser.frequencyBinCount);
    gain = context.createGain();
    analyser.connect(gain);
    gain.connect(context.destination);
    context.createMediaElementSource(audio).connect(analyser);
    gain.gain.value = Number(volume.value) / 100;
    audio.volume = 1;
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

function visualize() {
  cancelAnimationFrame(frame);
  if (!brush || document.hidden) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  brush.setTransform(ratio, 0, 0, ratio, 0, 0);
  brush.clearRect(0, 0, w, h);
  const live = analyser && onAir && motionEnabled;
  if (live) {
    analyser.getByteFrequencyData(bins);
    if (activeHost && stageVisible && activeHost.classList.contains("performing")) {
      // A softened reflection on the vinyl follows low frequencies in the current song.
      const low = (bins[1] + bins[2] + bins[3] + bins[4]) / (4 * 255);
      bassGlow += (low ** 3 * .28 - bassGlow) * .24;
      activeHost.style.setProperty("--bass", bassGlow.toFixed(3));
    }
  }
  const bars = Math.max(2, Math.floor(w / 5));
  for (let i = 0; i < bars; i++) {
    const u = i / (bars - 1);
    const distance = Math.abs(2 * u - 1);
    const sample = live ? bins[Math.floor(2 * Math.pow(220, distance))] / 255 : 0;
    const height = 1.5 + sample * sample * (h - 2);
    brush.fillStyle = 'hsla(' + (285 + u * 285) + ',82%,73%,' + (live ? .9 : .4) + ')';
    brush.fillRect(i * w / bars, h - height, 2.5, height);
  }
  if (live) frame = requestAnimationFrame(visualize);
}

function message(text) {
  byId('message').textContent = text;
  byId('message').hidden = !text;
}

function showError() {
  onAir = false;
  byId('state').textContent = host + ' / Unavailable';
  message('This track could not be loaded. Press play to retry, or tap the DJ for another pick.');
  syncTransport();
}

function syncTransport() {
  const action = audio.paused || audio.ended || audio.error ? 'Play' : 'Pause';
  play.setAttribute('aria-label', action + ' music');
  play.title = action + ' music';
  syncHosts();
  visualize();
}

async function startAudio() {
  const ticket = selection;
  try { enableSound(); } catch { /* Native playback remains available without analysis. */ }
  message('');
  if (audio.error) audio.load();
  try {
    await audio.play();
  } catch (err) {
    if (selection !== ticket || err.name === 'AbortError') return;
    if (err.name === 'NotAllowedError') {
      onAir = false;
      byId('state').textContent = host + ' / Ready';
      message('Press play to start this track.');
      syncTransport();
    } else showError();
  }
}
function pick(name) {
  onAir = false;
  host = name;
  activeHost = hosts.find(button => button.dataset.dj === name);
  bassGlow = 0;
  activeHost.style.removeProperty("--bass");
  track = drawTrack(name);
  selection++;
  logged = false;
  hosts.forEach(button => button.classList.toggle('active', button.dataset.dj === name));
  byId('title').textContent = track.fullsong;
  byId('artist').textContent = track.artist;
  byId('state').textContent = name + ' / Cueing';
  document.title = track.fullsong + ' · DJ ALI3N';
  const art = byId('art');
  art.hidden = true;
  art.removeAttribute('src');
  if (track.picture) art.src = '/static/img/' + encodeURIComponent(track.picture);
  audio.src = '/static/audio/' + encodeURIComponent(track.song) + '.mp3';
  syncTransport();
  updateTime();
  startAudio();
}
function formatTime(value) {
  return Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');
}
function updateTime() {
  const ready = Number.isFinite(audio.duration) && audio.duration > 0;
  seek.disabled = !ready;
  seek.value = ready ? 100 * audio.currentTime / audio.duration : 0;
  byId('elapsed').textContent = formatTime(audio.currentTime || 0);
  byId('duration').textContent = ready ? formatTime(audio.duration) : '–:––';
  seek.setAttribute('aria-valuetext', byId('elapsed').textContent);
}
hosts.forEach(button => {
  button.querySelector('.count').textContent = decks[button.dataset.dj].length + ' tracks';
  button.onclick = () => pick(button.dataset.dj);
  const clip = button.querySelector('video');
  if (!clip) return;
  clip.onplaying = () => {
    if (!wantsLoop(button)) clip.pause();
    button.classList.toggle('performing', wantsLoop(button) && !clip.paused && !clip.error);
  };
  clip.onpause = clip.onwaiting = clip.onerror = () => {
    if (clip.paused || clip.error || clip.readyState < 3) button.classList.remove('performing');
  };
});
play.onclick = () => {
  if (!track) pick(host);
  else if (audio.paused || audio.error) startAudio();
  else audio.pause();
};
byId('skip').onclick = () => pick(host);
byId('art').onload = () => { byId('art').hidden = false; };
byId('art').onerror = () => { byId('art').hidden = true; };
volume.oninput = setVolume;
seek.oninput = () => { if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(seek.value) / 100; };
audio.onplay = syncTransport;
audio.onplaying = audio.onseeked = () => {
  if (!track || audio.paused || audio.ended || audio.error || audio.seeking || audio.readyState < 3) return;
  onAir = true;
  message('');
  byId('state').textContent = host + ' / On air';
  if (!logged) {
    const history = byId('history');
    if (!history.dataset.started) { history.replaceChildren(); history.dataset.started = 'true'; }
    const row = document.createElement('li');
    row.textContent = host + ' · ' + track.fullsong + ' — ' + track.artist;
    history.prepend(row);
    logged = true;
  }
  syncTransport();
};
audio.onpause = () => {
  if (!audio.paused) return;
  onAir = false;
  if (track && !audio.ended && !audio.error) byId('state').textContent = host + ' / Paused';
  syncTransport();
};
audio.onwaiting = () => {
  if (audio.paused || audio.ended || audio.error) return;
  onAir = false;
  byId('state').textContent = host + (logged ? ' / Buffering' : ' / Cueing');
  syncTransport();
};
audio.onended = () => { if (audio.ended) pick(host); };
audio.onerror = () => { if (audio.error) showError(); };
audio.ontimeupdate = audio.ondurationchange = updateTime;
motion.onclick = () => setMotion(!motionEnabled);
document.addEventListener('visibilitychange', syncTransport);
reducedMotion.addEventListener('change', event => setMotion(!event.matches));
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    syncHosts();
  }).observe(document.querySelector('.hosts'));
}
window.addEventListener('resize', visualize);
setVolume();
setMotion(motionEnabled);
