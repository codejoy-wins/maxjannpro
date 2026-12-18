const $ = selector => document.querySelector(selector);
const buttons = ['#original','#band','#two','#one'].map($);
const play = $('#play'), slider = $('input'), canvas = $('canvas');
const players = tracks.map(track => {
  const audio = new Audio();
  audio.preload = 'metadata';
  // Some local preview servers do not handle byte-range requests.
  if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
    fetch(track.src).then(r=>{
      if(!r.ok) throw Error(r.status);
      return r.blob();
    }).then(blob=>{
      audio.src=URL.createObjectURL(blob);
    }).catch(()=>{audio.src=track.src});
  } else audio.src = track.src;
  return audio;
});
let active = 0, preferred = 1;
const current = () => players[active];
const duration = () => tracks[active].points.at(-1);
const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');

function draw(){
  const t = current().currentTime, progress = t / duration();
  slider.value = progress*1000;
  slider.setAttribute('aria-valuetext',clock(t)+' of '+clock(duration()));
  $('#now').textContent=clock(t);
  $('#length').textContent=clock(duration());
  const c=canvas.getContext('2d'), wave=tracks[active].wave;
  canvas.width=canvas.clientWidth*2;
  canvas.height=canvas.clientHeight*2;
  const step=canvas.width/wave.length;
  wave.forEach((value,i)=>{
    const height=Math.max(4,value*canvas.height/100);
    c.fillStyle=i/wave.length<=progress?'#ffc275':'#a38b78';
    c.fillRect(i*step,(canvas.height-height)/2,step*.63,height);
  });
  c.fillStyle='#fff5e6';
  c.fillRect(progress*(canvas.width-3),0,3,canvas.height);
}
function render(){
  const paused=current().paused;
  play.setAttribute('aria-label',paused?'Play':'Pause');
  play.querySelector('path').setAttribute('d',paused?'M6 3 21 12 6 21Z':'M5 3H10V21H5Z M14 3H19V21H14Z');
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',[active===0,active!==0,active===1,active===2][i]));
  $('#credit').textContent = active ? 'Take '+(3-active)+' · Suno opening → Max Jann at 1:43' : 'Max Jann on vocals and acoustic guitar';
  draw();
}
function start(){
  $('#error').textContent='';
  const audio=current();
  audio.play().catch(error=>{
    if(audio===current() && error.name!=='AbortError') $('#error').textContent='Could not play this recording. Check the audio folder and try again.';
  });
}
function select(next){
  if(next===active) return;
  const from=tracks[active].points, to=tracks[next].points;
  const old=current(), resume=!old.paused, t=old.ended?0:old.currentTime;
  const j=Math.max(1,from.findIndex(n=>n>=t));
  const position=to[j-1]+(t-from[j-1])*(to[j]-to[j-1])/(from[j]-from[j-1]);
  old.pause();
  active=next;
  if(active) preferred=active;
  current().currentTime=Math.min(duration(),position);
  render();
  if(resume) start();
}
buttons.forEach((b,i)=>b.onclick=()=>select([0,preferred,1,2][i]));
play.onclick=()=>current().paused?start():current().pause();
slider.oninput=()=>{current().currentTime=slider.value*duration()/1000;draw()};
document.querySelectorAll('[data-point]').forEach(b=>b.onclick=()=>{
  current().currentTime=tracks[active].points[Number(b.dataset.point)];
  start();
});
for(const audio of players){
  for(const event of ['play','pause','ended','loadedmetadata']) audio.addEventListener(event,render);
  audio.ontimeupdate=()=>{if(audio===current()) draw()};
}
window.addEventListener('resize',draw);
render();
