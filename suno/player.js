(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const songs = window.CYBERALBUM, n = songs.length, audio = $('#audio');
const sides = ['original','afterglow'], labels = {original:'Original',afterglow:'Afterglow'};
const pad = v => String(v).padStart(2,'0');
const time = v => Math.floor(v/60)+':'+pad(Math.floor(v%60));
let index = 0, side = 'afterglow', pending = null, revision = 0;
const song = () => songs[index], recording = () => song()[side];
const position = () => pending ?? audio.currentTime;
const duration = () => Number.isFinite(audio.duration) && audio.readyState ? audio.duration : recording().duration;
const pressed = el => el.getAttribute('aria-pressed') === 'true';
const press = (el,v) => el.setAttribute('aria-pressed', v);
const icon = (el,id,label) => {
  el.querySelector('use').setAttribute('href','#'+id);
  el.setAttribute('aria-label',label);
  el.title = label;
};

$('#count').textContent = n+' tracks  /  2 discs';
sides.forEach((key,i) => {
  $(i?'#glowTime':'#origTime').textContent = time(songs.reduce((t,s)=>t+s[key].duration,0));
});
const rows = songs.map((s,i) => {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = '<span class="num"></span><button class="song"><img width="42" height="42" alt=""><span></span></button><span class="genre"></span>';
  row.querySelector('.num').textContent = pad(i+1);
  row.querySelector('img').src = s.art;
  row.querySelector('.song span').textContent = s.title;
  row.querySelector('.genre').textContent = s.genre;
  row.querySelector('.song').onclick = () => choose(i,side);
  for (const key of sides) {
    const b = document.createElement('button');
    b.className = 'stamp '+key;
    b.textContent = time(s[key].duration);
    b.setAttribute('aria-label',s.title+' · '+labels[key]+' · '+b.textContent);
    b.onclick = () => choose(i,key);
    row.append(b);
  }
  $('#queue').append(row);
  return row;
});

// Interpolate only within the current passage, including intro and outro.
function equivalent(t) {
  const s = song(), a = sides.indexOf(side), b = 1-a;
  const points = [[0,0],...(s.anchors||[]),[s.original.duration,s.afterglow.duration]];
  let prev = points[0];
  for (const next of points.slice(1)) {
    if(t <= next[a]) return prev[b]+(next[b]-prev[b])*(t-prev[a])/(next[a]-prev[a]);
    prev = next;
  }
  return prev[b];
}
function choose(i,key) {
  if (i !== index) load(i,key,0,true);
  else if (key !== side) flip();
  else toggle();
}
function flip() {
  load(index,sides[1-sides.indexOf(side)],audio.ended?0:equivalent(position()),!audio.paused);
}
function load(i,key,t,playNow) {
  revision++;
  index = i;
  side = key;
  const s = song(), r = recording();
  document.body.classList.toggle('original',key==='original');
  $('#title').textContent = s.title;
  $('#title').classList.toggle('long',s.title.length>13);
  $('#title').classList.toggle('extended',s.title.length>26);
  $('#credit').innerHTML = '<b>Max Jann</b><span>/</span>';
  $('#credit').append(s.genre);
  $('#number').textContent = 'Track '+pad(i+1)+' / '+pad(n);
  $('#cover').src = $('#back img').src = s.art;
  $('#cover').alt = s.title+' cover';
  $('#back span').textContent = s.title;
  $('#flip').textContent = labels[key];
  $('#flip').setAttribute('aria-label','Switch from '+labels[key]+' to '+labels[sides[1-sides.indexOf(key)]]);
  $('#cue').hidden = !s.anchors?.[s.cueIndex];
  $('#cue').textContent = '↳ Jump to '+s.cue;
  all('[data-side]').forEach(b=>press(b,b.dataset.side===key));
  rows.forEach((row,j)=>{
    row.classList.toggle('active',j===i);
    row.querySelectorAll('.stamp').forEach(b=>b.setAttribute('aria-current',j===i && b.classList.contains(key)));
  });
  $('#error').textContent = '';
  pending = t;
  audio.src = 'audio/'+r.file;
  $('#save').href = audio.src;
  audio.load();
  status('Ready');
  update();
  if(playNow) play();
  if ('mediaSession' in navigator && window.MediaMetadata) {
    navigator.mediaSession.metadata = new MediaMetadata({title:s.title+' · '+labels[key],artist:'Max Jann',album:'Cyberalbum',artwork:[{src:s.art}]});
  }
}
function status(label) {
  $('#state').textContent = label;
  all('.play').forEach(b=>icon(b,audio.paused?'triangle':'bars',audio.paused?'Play':'Pause'));
}
function play() {
  const token = revision;
  audio.play().catch(err=>{
    if (token!==revision || err.name==='AbortError' || audio.error) return;
    status('Paused');
    $('#error').textContent = 'Playback paused by browser. Press Play to resume.';
  });
}
function toggle() {
  if(audio.error) load(index,side,0,true);
  else if(audio.paused) play();
  else audio.pause();
}
function step(delta) {load((index+delta+n)%n,side,0,true)}
function seek(t) {
  if(audio.readyState) audio.currentTime = Math.min(t,duration());
  else pending = t;
  update();
}
audio.onloadedmetadata = () => {
  if (!audio.readyState) return;
  const t = pending;
  pending = null;
  if(t) seek(t);
  update();
};
audio.onplaying = () => {$('#error').textContent = '';status('Playing')};
audio.onwaiting = () => {if(!audio.paused) status('Loading')};
audio.onpause = () => {if(audio.paused && !audio.error) status(audio.ended?'Ended':position()?'Paused':'Ready')};
audio.onended = () => {
  if(!audio.ended) return;
  status('Ended');
  if (!pressed($('#auto'))) return;
  if (direction || index < n-1) step(direction || 1);
};
audio.onerror = () => {
  if(!audio.error) return;
  status('Unavailable');
  $('#error').textContent = 'Could not play audio/'+recording().file+'. Press Play to retry.';
};

const canvas = $('canvas'), ctx = canvas.getContext('2d');
function update() {
  const t = position(), d = duration(), f = Math.min(1,t/d);
  $('#seek').value = Math.round(f*10000);
  $('#seek').setAttribute('aria-valuetext',time(t)+' of '+time(d));
  $('#elapsed').textContent = time(t);
  $('#duration').textContent = time(d);
  $('#compactSeek').value = $('#seek').value;
  $('#compactSeek').setAttribute('aria-valuetext',time(t)+' of '+time(d));
  $('#rainbow').style.setProperty('--pos',f*100+'%');
  const wave = recording().wave, w = canvas.width, h = canvas.height;
  const accent = getComputedStyle(document.body).getPropertyValue('--accent');
  ctx.clearRect(0,0,w,h);
  const count = Math.min(wave?.length||1,Math.max(1,Math.floor(canvas.clientWidth/3)));
  for(let j=0;j<count;j++) {
    const height = wave?.length ? Math.max(2,h*wave[Math.floor(j*wave.length/count)]/100) : h*.12;
    ctx.fillStyle = j/count<f ? accent : side==='afterglow'?'#a48b5f':'#488c86';
    ctx.fillRect(j*w/count,(h-height)/2,w/count*(count===1?1:.62),height);
  }
  ctx.fillStyle = accent;
  ctx.fillRect(Math.min(w-2,w*f),0,2*devicePixelRatio,h);
}
new ResizeObserver(()=>{
  canvas.width = Math.round(canvas.clientWidth*devicePixelRatio);
  canvas.height = Math.round(canvas.clientHeight*devicePixelRatio);
  update();
}).observe(canvas);
audio.ontimeupdate = update;
$('#compactSeek').oninput = $('#seek').oninput = e => seek(duration()*e.target.value/10000);
$('#cue').onclick = () => {seek(song().anchors[song().cueIndex][sides.indexOf(side)]);play()};
all('.play').forEach(b=>b.onclick=toggle);
all('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
all('[data-side]').forEach(b=>b.onclick=()=>{if(b.dataset.side!==side)flip()});
$('#flip').onclick = flip;
let direction = 0;
$('#last').textContent = pad(n);
function setLoop(next) {
  direction = next;
  press($('#loop'), next === 1);
  press($('#reverse'), next === -1);
  if (next) press($('#auto'), true);
  $('#mode').textContent = next < 0 ? 'Reverse repeat · 01 → '+pad(n)+' → '+pad(n-1)
    : next > 0 ? 'Repeat album · '+pad(n)+' → 01 → 02' : '';
}
$('#auto').onclick = () => {
  const enabled = !pressed($('#auto'));
  press($('#auto'), enabled);
  if (!enabled) setLoop(0);
};
$('#loop').onclick = () => setLoop(direction === 1 ? 0 : 1);
$('#reverse').onclick = () => setLoop(direction === -1 ? 0 : -1);
$('#gain').oninput = e => {audio.volume = Number(e.target.value);audio.muted = false};
$('#mute').onclick = () => {
  if(audio.volume===0){audio.volume=1;audio.muted=false}
  else audio.muted=!audio.muted;
};
audio.onvolumechange = () => {
  const silent = audio.muted || !audio.volume;
  icon($('#mute'),silent?'silent':'sound',silent?'Unmute':'Mute');
  $('#gain').value = silent?0:audio.volume;
};
$('#notes').onclick = () => $('dialog').showModal();
$('dialog').onclick = e => {if(e.target===$('dialog') && !e.target.matches(':hover')) e.target.close()};
$('#back').onclick = () => $('#deck').scrollIntoView();
const controls = $('.controls'), mini = $('#mini');
function syncMini() {
  mini.hidden = controls.getBoundingClientRect().bottom > 4;
}
window.addEventListener('scroll',syncMini,{passive:true});
window.addEventListener('resize',syncMini);
new ResizeObserver(syncMini).observe($('#deck'));
syncMini();
document.addEventListener('keydown',e=>{
  if(e.code==='Space' && e.target===document.body && !e.repeat){e.preventDefault();toggle()}
});
if('mediaSession' in navigator){
  const actions = {nexttrack:()=>step(1),previoustrack:()=>step(-1),play,pause:()=>audio.pause(),seekto:e=>seek(e.seekTime)};
  for(const [key,fn] of Object.entries(actions)){
    try{navigator.mediaSession.setActionHandler(key,fn)}catch{}
  }
}
const requested = new URLSearchParams(location.search).get('track');
load(Math.max(0,songs.findIndex(s=>s.id===(requested==='fly'?'amor-fati':requested==='facebook'?'fakebook':requested))),'afterglow',0,false);
})();
