'use strict';
const byId = id => document.getElementById(id);
const journey = [];
let previousVolume = 75;
const back = byId('back'), seat = byId('window'), mute = byId('mute');
const inWindow = () => document.body.classList.contains('window-seat');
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
    button.dataset.dj === host && motionEnabled && !inWindow() && stageVisible && !document.hidden;
}

function syncHosts() {
  hosts.forEach(button => {
    const clip = button.querySelector('video');
    button.classList.toggle('on-air', onAir && button.dataset.dj === host);
    button.setAttribute('aria-label', button.classList.contains('on-air') ?
      'Skip to the next track with ' + host : 'Shuffle tracks with ' + button.dataset.dj);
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
  starMotion();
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
  volume.style.setProperty('--level', volume.value + '%');
  if (level > 0) previousVolume = Number(volume.value);
  mute.title = level > 0 ? 'Mute' : 'Unmute';
  mute.setAttribute('aria-label', mute.title);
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
  // Tiny stereo-style segmented meter. Only the active track supplies energy.
  const bars = Math.max(8, Math.floor(w / 5)), step = w / bars;
  const stops = brush.createLinearGradient(0,0,w,0);
  stops.addColorStop(0,'#be8aff'); stops.addColorStop(.47,'#ffcd8e'); stops.addColorStop(1,'#64f4df');
  brush.fillStyle = stops;
  for (let i=0;i<bars;i++) {
    const u = i/(bars-1);
    const a = live ? bins[Math.floor(2*Math.pow(205,u))]/255 : 0;
    const rows = Math.max(1, Math.floor(h/4));
    for(let j=0;j<rows;j++){
      brush.globalAlpha = j===0 ? .65 : j < a*a*rows ? .98 : .15;
      brush.fillRect(i*step,h-2-j*4,Math.max(1,step-2),2);
    }
  }
  brush.globalAlpha=1;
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
function pick(name, replay = null, stepBack = false) {
  if (track && logged && !stepBack) {
    journey.push({ host, track });
    if (journey.length > 200) journey.shift();
  }
  back.disabled = !journey.length;
  onAir = false;
  host = name;
  activeHost = hosts.find(button => button.dataset.dj === name);
  bassGlow = 0;
  activeHost.style.removeProperty("--bass");
  track = replay || drawTrack(name);
  document.body.dataset.host = name;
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
  seek.style.setProperty('--level', seek.value + '%');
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
seek.oninput = () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(seek.value) / 100;
  seek.style.setProperty('--level', seek.value + '%');
};
mute.onclick = () => {
  volume.value = Number(volume.value) ? 0 : previousVolume;
  setVolume();
};
back.onclick = () => {
  const item = journey.pop();
  if (item) pick(item.host, item.track, true);
};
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
    const tune = track, dj = host;
    const replay = document.createElement('button');
    replay.type = 'button';
    const station = document.createElement('strong');
    station.textContent = dj;
    const title = document.createElement('span');
    title.textContent = tune.fullsong + ' — ' + tune.artist;
    replay.append(document.querySelector('#play svg').cloneNode(true),station,title);
    replay.setAttribute('aria-label', 'Replay ' + title.textContent + ' with ' + dj);
    if (dj === 'Vector') replay.className = 'green';
    replay.onclick = () => {
      pick(dj,tune);
      byId('log').open = false;
      play.focus({preventScroll:true});
      play.scrollIntoView({block:'nearest'});
    };
    row.append(replay);
    history.prepend(row);
    if(history.children.length>200)history.lastElementChild.remove();
    byId('played').textContent = history.children.length;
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
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', event => setMotion(!event.matches));
else reducedMotion.addListener(event => setMotion(!event.matches));
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    syncHosts();
  }).observe(document.querySelector('.hosts'));
}
window.addEventListener('resize', visualize);
// Window seat clears the booth, leaving the transport and the set playing.
seat.onclick = () => {
  const seated = document.body.classList.toggle('window-seat');
  seat.querySelector('span').textContent = seated ? 'Show DJs' : 'Window seat';
  seat.title = seated ? 'Return to the DJs' : 'Look out the window';
  seat.setAttribute('aria-pressed',String(seated));
  byId('log').open=false;
  if(!track){
    byId('title').textContent = seated ? 'Window seat' : 'Choose your DJ';
    byId('artist').textContent = seated ? 'Press play to start Vesper’s set.' : 'Tap to play. Tap again to skip.';
  }
  window.scrollTo(0,0);
  syncHosts();
  visualize();
};
document.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey||event.defaultPrevented||event.repeat)return;
  if(event.key==='Escape' && inWindow()){
    seat.click(); seat.focus({preventScroll:true}); return;
  }
  if(event.target.closest('input,button,a,summary,[contenteditable]'))return;
  if(event.code==='Space'){event.preventDefault();play.click();}
});
const sky=byId('stars'), starBrush=sky.getContext('2d');
const stars=Array.from({length:110},()=>({
  x:Math.random(), y:Math.random(), size:Math.random()*.9+.3, speed:.4+Math.random()*.7, phase:Math.random()*6.28
}));
let starlight=0, lastSky=0;
function paintSky(now){
  starlight=requestAnimationFrame(paintSky);
  if(now-lastSky<64)return;
  lastSky=now;
  const c=starBrush, w=sky.clientWidth, h=sky.clientHeight;
  const ratio=Math.min(window.devicePixelRatio||1,1.5);
  if(sky.width!==Math.round(w*ratio)||sky.height!==Math.round(h*ratio)){
    sky.width=Math.round(w*ratio);
    sky.height=Math.round(h*ratio);
  }
  c.setTransform(ratio,0,0,ratio,0,0);
  c.clearRect(0,0,w,h);
  const t=now*.001;
  const lightCross=(x,y,r,alpha)=>{
    c.globalAlpha=alpha;
    c.fillStyle='#fff4d7';
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    if(r>.9&&alpha>.36){
      c.globalAlpha=alpha*.33;
      c.fillRect(x-r*3.4,y-.35,6.8*r,.7);
      c.fillRect(x-.35,y-r*3.4,.7,6.8*r);
    }
  };
  for(const s of stars){
    const x=(s.x+.00039*t*s.speed)%1;
    const r=Math.hypot((x-.5)/.405,(s.y-.48)/.414);
    if(r>=1||s.y>.94-x*.77)continue;
    const pulse=(1+Math.cos(s.speed*t+s.phase))*.5;
    lightCross(x*w,s.y*h,s.size,Math.min(1,(1-r)*9)*(.09+.76*pulse**3));
  }
  // A brief shooting star over the left nebula, about twice a minute.
  const u=(t+2)%27/2.35;
  if(u<1){
    const x=(.49-u*.31)*w, y=(.13+u*.26)*h;
    const tail=c.createLinearGradient(x,y,x+w*.057,y-h*.048);
    tail.addColorStop(0,'#ffe7cf');tail.addColorStop(1,'#c0a7ff00');
    c.globalAlpha=Math.sin(Math.PI*u)*.84;c.strokeStyle=tail;c.lineWidth=1;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.057,y-h*.048);c.stroke();
    lightCross(x,y,1.1,c.globalAlpha);
  }
  c.globalAlpha=1;
}
function starMotion(){
  cancelAnimationFrame(starlight);
  if(!starBrush)return;
  sky.hidden=!motionEnabled;
  if(motionEnabled&&!document.hidden)starlight=requestAnimationFrame(paintSky);
}
document.addEventListener('visibilitychange',starMotion);

setVolume();
setMotion(motionEnabled);
