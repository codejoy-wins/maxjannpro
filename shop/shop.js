// Add only confirmed HTTPS product checkout URLs. Empty entries stay in preview mode.
const checkout = {past:'', present:'', future:'', chess:'', album:''};
const email = 'maxwellljann@gmail.com';
const $ = s=>document.querySelector(s);
const products=[
 ['Past','Black & gold','Original design','past.webp','The pullover I wear while building Cloudland. A single gold orbit crosses the Delta, MAXJANN.COM runs down the sleeve, and 117 sits at the hem.','Product rendering based on Max’s hoodie'],
 ['Present','White & gold','Magazine edition','hoodie.webp','The white pullover Reina wears in Artificial Beauty. A gold outline catches the same late light as the centerfold.','Editorial concept from Issue 00'],
 ['Future','Black & gold','Zip hoodie concept','future.webp','The mark moves to the heart. Gold traces the zip and cuffs, with a circuit pattern running along the sleeves. This is the one I want to wear next.','Design study · Details may change']
];
const dialog=$('dialog'),detail=$('#detail');
const buy=k=>/^https:\/\//i.test(checkout[k]);
const ask=name=>'mailto:'+email+'?subject='+encodeURIComponent('Cloudland shop — '+name)+'&body='+encodeURIComponent('Hi Max,\n\nI’m interested in '+name+'. Could you send pricing and availability?'+(name.includes('hoodie')?'\nMy preferred size is ':'')+'\n');
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.cloudlandLooks||'[]').filter(i=>products[i]))}catch{}
function update(){
 $('#saved span').textContent=saved.size;
 document.querySelectorAll('.heart').forEach((el,i)=>el.setAttribute('aria-pressed',saved.has(i)));
 try{localStorage.cloudlandLooks=JSON.stringify([...saved])}catch{}
}
function toggle(i){saved.has(i)?saved.delete(i):saved.add(i);update()}
function show(html){
 detail.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function zoom(file,alt){
 show('<span id="title" hidden></span><img>');
 $('#title').textContent=alt;$('#detail img').src=file;$('#detail img').alt=alt;
}
document.querySelectorAll('.zoom').forEach(el=>el.onclick=()=>zoom(el.firstChild.src,el.firstChild.alt));
$('#spread').onclick=()=>zoom('assets/centerfold.webp','Artificial Beauty · Issue 00 centerfold');
function product(i){
 const [name,color,type,file,copy,caption]=products[i],k=name.toLowerCase();
 show('<div class="split"><img alt="'+name+' hoodie" src="assets/'+file+'"><article class="pad"><small>Delta Halo</small><h2 id="title">'+name+'</h2><p>'+color+' · '+type+'</p><p>'+copy+'</p><a class="cta" id="order">'+(buy(k)?'Shop '+name+' ↗':'Ask about availability ↗')+'</a><span class="note">'+caption+(buy(k)?'':'<br>Email inquiry only · No orders yet')+'</span>'+(i?'<button class="more" id="alt">View '+(i===1?'centerfold':'design details')+' ＋</button>':'')+'<button class="more" id="keep"></button></article></div>');
 $('#order').href=buy(k)?checkout[k]:ask('the Delta Halo '+name+' hoodie');
 if(i)$('#alt').onclick=()=>{const img=$('.split img');const other=img.src.endsWith(file);img.src='assets/'+(other?(i===1?'centerfold.webp':'circuit.webp'):file);$('#alt').textContent=other?'Back to portrait':'View alternate ＋'};
 const label=()=>$('#keep').textContent=saved.has(i)?'♥  Saved · Remove':'♡  Save this look';
 label();$('#keep').onclick=()=>{toggle(i);label()};
}
products.forEach(([name,color,type,file],i)=>{
 const card=document.createElement('div');card.className='card';
 card.innerHTML='<button><span class="frame"><img loading="lazy" src="assets/'+file+'" alt="'+color+' Delta Halo"></span><h3>'+name+'<span>↗</span></h3><span class="note">'+color+' · '+type+'</span></button><button class="heart" aria-label="Save '+name+'">'+$('#saved svg').outerHTML+'</button>';
 card.firstChild.onclick=()=>product(i);card.lastChild.onclick=()=>toggle(i);
 $('#looks').append(card);
});
update();
$('#saved').onclick=function list(){
 show('<div class="pad"><small>Cloudland</small><h2 id="title">Saved <i>looks</i></h2>'+(saved.size?'<p>Saved in this browser.</p>':'<p>Tap the heart on a hoodie to keep it here.</p><a class="cta" href="#apparel">Explore hoodies ↓</a>')+'</div>');
 if(!saved.size)$('#detail a').onclick=()=>dialog.close();
 saved.forEach(i=>{
 const row=document.createElement('div');row.className='row';
 row.innerHTML='<img src="assets/'+products[i][3]+'" alt=""><button>'+products[i][0]+' ↗</button><button>Remove</button>';
 row.children[1].onclick=()=>product(i);row.lastChild.onclick=()=>{toggle(i);list()};
 $('.pad').append(row);
 });
};
$('#chessLink').href=buy('chess')?checkout.chess:ask('Cyberprophet Chess');
if(buy('chess')){$('#chessLink').textContent='Shop chess ↗';$('#chessStatus').textContent='Concept artwork · See product page for release details'}
if(Date.now()>=Date.parse('2027-01-17T00:00:00-06:00'))$('#release').textContent='Streaming links ↗';
if(buy('album')){$('#release').href=checkout.album;$('#release').textContent='Buy Cyberalbum ↗'}
const scenes=[['centerfold.webp','Reina Ryder','Present'],['future.webp','Reina Ryder','Future'],['past.webp','Delta Halo','Past']];
let scene=0;
function change(step){
 scene=(scene+step+3)%3;
 const [file,name,edition]=scenes[scene],pic=$('.photo img');
 pic.src='assets/'+file;pic.alt=name+' — '+edition;
 $(".photo").classList.toggle("portrait",scene!==0);
 $('#expand span').textContent=name+'  /  '+edition;
 $('#count').textContent='0'+(scene+1);$('.line').style.setProperty('--progress',(scene+1)*100/3+'%');
}
document.querySelectorAll('.controls button').forEach((el,i)=>el.onclick=()=>change(i?1:-1));
$('#expand').setAttribute('aria-label','Enlarge current look');
$('#expand').onclick=()=>zoom($('.photo img').src,$('.photo img').alt);
const player=$('.player'),play=$('#play'),seek=$('input'),audio=new Audio();
audio.preload='none';audio.src='assets/original.mp3';
function time(){
 seek.value=audio.currentTime;
 $('output').textContent='0:'+String(Math.max(0,Math.ceil(27-audio.currentTime))).padStart(2,'0');
}
function state(){
 $('.record').classList.toggle('playing',!audio.paused);
 play.textContent=audio.paused?'▶':'Ⅱ';play.setAttribute('aria-label',audio.paused?'Play preview':'Pause preview');
}
function start(){audio.play().catch(e=>{if(e.name!=='AbortError')$('output').textContent='Retry'})}
audio.onplay=audio.onpause=state;audio.ontimeupdate=time;
audio.onended=()=>{audio.currentTime=0;state()};
play.onclick=()=>audio.paused?start():audio.pause();
seek.oninput=()=>audio.currentTime=Number(seek.value);
for(const disc of ['original','afterglow'])$('#'+disc).onclick=function(){
 if(this.getAttribute('aria-pressed')==='true')return;
 const pos=audio.currentTime,playing=!audio.paused;
 audio.src='assets/'+disc+'.mp3';audio.currentTime=pos;
 player.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
 this.setAttribute('aria-pressed','true');player.style.setProperty('--accent',disc==='original'?'#76eedb':'#f2ce87');
 if(playing)start();else state();
};
// A local star field. Only the stars near the pointer form new constellations.
const sky=$('canvas'),ctx=sky.getContext('2d'),hero=$('.hero'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,x=-500,y=-500,frame,last=0,visible=false;
const stars=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random()*6.28]);
function resize(){
 const d=Math.min(devicePixelRatio,2);
 w=sky.clientWidth;h=sky.clientHeight;sky.width=w*d;sky.height=h*d;ctx.scale(d,d);draw(0)
}
function draw(t){
 ctx.clearRect(0,0,w,h);
 const near=[];
 for(const [a,b,c] of stars){
 const u=a*w,v=b*h+Math.sin(t*.0004+c)*6,r=Math.hypot(u-x,v-y);
 if(r<144)near.push([u,v]);
 const alpha=(.5+.35*Math.sin(t*.001+c))*(a<.48?1:.24);
 ctx.fillStyle='rgba(255,218,151,'+(r<144?.92:alpha)+')';
 ctx.beginPath();ctx.arc(u,v,r<144?1.7:c*.18+.25,0,7);ctx.fill();
 }
 ctx.strokeStyle='#ffd99457';ctx.lineWidth=.65;
 near.forEach(([u,v],i)=>{let dest=[x,y],min=108;for(const p of near.slice(i+1)){const r=Math.hypot(u-p[0],v-p[1]);if(r<min){min=r;dest=p}}ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(...dest);ctx.stroke()});
}
function tick(t){if(t-last>40){draw(t);last=t}frame=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(frame);if(visible&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick)}
hero.onpointermove=e=>{x=e.clientX;y=e.clientY-hero.getBoundingClientRect().top};
hero.onpointerleave=()=>x=-500;
new ResizeObserver(resize).observe(hero);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(hero);
reduce.onchange=run;document.addEventListener('visibilitychange',run);
