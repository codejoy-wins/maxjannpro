// Leave checkout links empty for inquiries only. Enter confirmed HTTPS URLs here.
const SHOP = {
  contact: 'maxwellljann@gmail.com',
  checkout: { future:'', shorts:'', pants:'', past:'', present:'', chess:'', album:'' },
  release: '2027-01-17T00:00:00-06:00',
  streaming: 'https://distrokid.com/hyperfollow/maxjann/cyberalbum'
};

const MEDIA={
  "chess": "assets/chess.webp",
  "cyberprophet": "assets/cyberprophet.webp",
  "afterglow": "assets/afterglow.mp3",
  "future": "assets/future-lined.webp",
  "white": "assets/white.webp",
  "pantsdetail": "assets/pantsdetail.webp",
  "shift": "assets/shift.webp",
  "centerfold": "assets/centerfold.webp",
  "present": "assets/present.webp",
  "record": "assets/record.webp",
  "original": "assets/original.mp3",
  "past": "assets/past.webp",
  "pants": "assets/pants.webp",
  "shorts": "assets/shorts.webp",
  "cover": "assets/cover.webp",
  "fit": "assets/fit.webp",
  "shortsdetail": "assets/shortsdetail.webp",
  "hoodie": "assets/hoodie.webp",
  "pair": "assets/pair.webp"
};

(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
const icon=(name,cls='')=>`<svg class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const pic=(key,alt='',cls='')=>`<img data-img="${key}" alt="${alt}" class="${cls}" decoding="async">`;
function loadMedia(root=document){
 all('[data-img]:not([src])',root).forEach(img=>{img.src=MEDIA[img.dataset.img]});
}
MEDIA.album=$('.art img').src;
MEDIA.studio=$('#studio').src;
loadMedia();
function checkout(id){
 try{const u=new URL(SHOP.checkout[id]);return u.protocol==='https:'?u.href:''}catch{return ''}
}
function mail(name,fit=''){
 const body='Hi Max,\r\n\r\nI’m interested in '+name+'. Could you send me pricing and availability?'+(fit?'\r\nMy preferred size is '+fit+'.':'')+'\r\n\r\nThanks!';
 return 'mailto:'+SHOP.contact+'?subject='+encodeURIComponent('Cloudland shop — '+name)+'&body='+encodeURIComponent(body);
}
$('#contact').href='mailto:'+SHOP.contact;
$('#inquire').href=mail('the Delta Halo collection');
$('#chessLink').href=checkout('chess')||mail('the Cyberprophet chess set');
if(checkout('chess'))$('#chessLink').innerHTML='Shop the set '+icon('ext');
$('#release').href=checkout('album')||SHOP.streaming;
if(checkout('album'))$('#release').innerHTML='Buy Cyberalbum '+icon('ext');
else if(Date.now()>=Date.parse(SHOP.release))$('#release').innerHTML='Streaming links '+icon('ext');

// Keep the first three storage IDs from the original Cloudland shop.
const pieces=[
 {id:'past',kind:'hoodie',name:'Past Hoodie',color:'Black / Gold',swatch:'#111',series:'Original edition',
  text:'The pullover I wear while building Cloudland. A single gold line circles the Delta, and the sleeve carries the address where it all started.',
  details:['Classic pullover with a pouch pocket','MAXJANN.COM down the right sleeve','Gold 117 at the left cuff'],
  images:[['past','The original black pullover']]},
 {id:'present',kind:'hoodie',name:'Present Hoodie',color:'White / Gold',swatch:'#fff',series:'Magazine edition',
  text:'The white pullover Reina Ryder wears in Artificial Beauty. In the afternoon light, the gold thread catches the sun before you see the outline of the Delta.',
  details:['White drawcords with gold tips','Fine gold Delta and orbit','Front pouch pocket and ribbed cuffs'],
  images:[['present','Front view'],['hoodie','Reina Ryder in the Present Hoodie'],['centerfold','Artificial Beauty · Issue 00']]},
 {id:'future',kind:'hoodie',name:'Future Hoodie',color:'Black / Gold / Turquoise',swatch:'#141212',series:'Delta Halo',
  text:'The orbit comes all the way around. A turquoise halo crosses the gold Delta on the chest. Turn the hoodie over and the circle becomes a vinyl record.',
  details:['Soft, open hood with a gold lining','Asymmetric neckline with a triangular zip pull','Side pockets and a gold 117 at the cuff'],
  images:[['future','Revised neckline and gold lining'],['pair','With the Afterglow Shorts'],['record','Vinyl back · Early collar study'],['studio','Reina Ryder in the Future Hoodie']]},
 {id:'shorts',kind:'shorts',name:'Afterglow Shorts',color:'White / Gold / Turquoise',swatch:'#fff',series:'Delta Halo',
  text:'I wanted white shorts that sit just above the knee, with enough room for a phone. The back pocket hides a little record, stitched groove by groove into the fabric.',
  details:['Relaxed leg with a planned 9-inch inseam','Deep hand pockets and a separate zip pocket','Adjustable waistband with gold-tipped drawcords'],
  images:[['shorts','Front view'],['white','On body · Above the knee'],['shortsdetail','Back pocket, embroidery and zip'],['pair','With the Future Hoodie'],['fit','Shorts and work pants · Fit comparison']]},
 {id:'pants',kind:'pants',name:'117 Work Pants',color:'Graphite / Gold',swatch:'#414144',series:'Delta Halo',
  text:'Designed for a long shift. The straight leg leaves room to move, and a zipped thigh pocket keeps your phone out from under you when you sit down.',
  details:['Stretch twill with shaped knees','Deep front pockets and a low-profile phone zip','Tonal Delta on the back pocket and 117 at the waist'],
  images:[['pants','Front view'],['shift','On body · Pocket placement'],['pantsdetail','Phone pocket, waistband and back'],['fit','Shorts and work pants · Fit comparison']]}
];
const catalog=[2,3,4,0,1], saved=new Set(), sizes={};
let persistent=true,kind='all',list=false;
try{for(const n of JSON.parse(localStorage.getItem('cloudlandLooks')||'[]'))if(catalog.includes(n))saved.add(n)}catch{persistent=false}
const cards=$('#cards'),drawer=$('#drawer'),panel=$('#panel'),light=$('#light');
function heart(n,cls='heart'){
 return `<button class="${cls}" data-save="${n}" aria-label="Save ${pieces[n].name}" aria-pressed="${saved.has(n)}">${icon('heart')}</button>`;
}
function syncSaved(){
 $('#count').textContent=saved.size||'';
 $('#saved').classList.toggle('on',saved.size>0);
 $('#saved').setAttribute('aria-label','Saved items, '+saved.size);
 all('[data-save]').forEach(btn=>{
  const n=Number(btn.dataset.save),on=saved.has(n);
  btn.setAttribute('aria-pressed',on);
  btn.title=(on?'Remove from saved':'Save item');
 });
}
let notice;
function toggle(n){
 if(saved.has(n))saved.delete(n);else saved.add(n);
 try{localStorage.setItem('cloudlandLooks',JSON.stringify([...saved]));persistent=true}catch{persistent=false}
 syncSaved();
 if(!drawer.open){
  const t=$('#toast');
  t.textContent=(saved.has(n)?'Saved':'Removed')+' · '+pieces[n].name;
  t.classList.add('show');clearTimeout(notice);notice=setTimeout(()=>t.classList.remove('show'),1600);
 }
}
function collection(){
 const current=catalog.filter(n=>kind==='all'||pieces[n].kind===kind);
 cards.classList.toggle('list',list);
 all('#layouts button').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===list));
 all('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 cards.innerHTML=current.map(n=>{
  const p=pieces[n],alt=p.images[1]?.[0];
  return `<article class="card">
   <button class="browse" data-piece="${n}"><span class="garment">${pic(p.id)}${alt?pic(alt,'','swap '+alt):''}${n>=2?'<span class="tag">New</span>':''}</span>
   <span class="caption"><span class="text"><strong>${p.name}</strong><span class="tone">${p.color}</span></span>${icon('ext')}</span></button>${heart(n)}</article>`;
 }).join('')+(!list&&kind==='all'?`<button class="looktile" data-look>${pic('pair')}<span><span class="micro">Lookbook</span><span class="name">The full fit</span></span>${icon('ext')}</button>`:'');
 loadMedia(cards);
 $('#result').textContent=current.length+(current.length===1?' piece':' pieces')+' shown';
}
cards.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-save'))toggle(Number(b.dataset.save));
 else if(b.hasAttribute('data-piece'))product(Number(b.dataset.piece));
 else outfit();
};
all('#filters button').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;collection()});
all('#layouts button').forEach((b,i)=>b.onclick=()=>{list=!!i;collection()});
collection();syncSaved();

// The campaign stays on the selected photograph until the visitor changes it.
const looks=[
 ['studio','Delta <i>Halo</i>',$('#dek').textContent,'Cloudland collection','Delta Halo'],
 ['white','Afterglow <i>Shorts</i>','A relaxed cut above the knee. A vinyl record stitched into the back pocket.','Delta Halo collection','White Afterglow Shorts',3],
 ['shift','117 <i>Work Pants</i>','Graphite stretch twill, a straight leg and a secure pocket for your phone.','Delta Halo collection','Graphite 117 Work Pants',4]
];
let slide=0;
looks.forEach(([key,,,,label],i)=>{
 if(i){const img=new Image();img.alt=label;img.src=MEDIA[key];$('#photos').append(img)}
 const btn=document.createElement('button');
 btn.setAttribute('aria-label','Show '+label);btn.onclick=()=>showLook(i);$('#steps').append(btn);
});
function showLook(index){
 slide=(index+looks.length)%looks.length;
 const [,title,description,eyebrow]=looks[slide];
 all('#photos img').forEach((img,i)=>{img.classList.toggle('on',i===slide);img.setAttribute('aria-hidden',i!==slide)});
 all('#steps button').forEach((b,i)=>i===slide?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 $('#headline').innerHTML=title;$('#headline').classList.toggle('long',slide!==0);
 $('#edition span').textContent=eyebrow;$('#dek').textContent=description;
 $('#current').textContent='0'+(slide+1);
 $('#outfit span').textContent=slide?'View details':'Shop the look';
}
showLook(0);
$('#prev').onclick=()=>showLook(slide-1);$('#next').onclick=()=>showLook(slide+1);
$('#outfit').onclick=()=>slide?product(looks[slide][5]):outfit();
$('#explore').onclick=()=>{if(kind!=='all'){kind='all';collection()}};
function swipe(el,fn){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>56&&Math.abs(dx)>1.65*Math.abs(dy)&&(window.visualViewport?.scale??1)===1)fn(dx<0?1:-1);
  start=null;
 },{passive:true});
}
swipe($('#lookbook'),step=>showLook(slide+step));
const nav=$('#primary'),burger=$('.burger'),links=all('a',nav);
function menu(on){
 nav.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);
 burger.innerHTML=icon(on?'close':'menu');
}
burger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!burger.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
let pinned='',frame;
function activeSection(){
 const visible=innerHeight*.37;
 let hash=$('#music').getBoundingClientRect().top<=visible?'#music':'#apparel';
 if($('#collector').getBoundingClientRect().top<=visible)hash='#collector';
 if($('#chess').getBoundingClientRect().top<=visible||scrollY+innerHeight>document.documentElement.scrollHeight-8){
  const stacked=innerWidth<=730;
  hash=(stacked?$('#magazine').getBoundingClientRect().top<=innerHeight*.48:location.hash==='#magazine')?'#magazine':'#chess';
 }
 if(pinned!==hash){links.forEach(a=>a.hash===hash?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));pinned=hash}
 frame=null;
}
['scroll','resize','hashchange'].forEach(type=>window.addEventListener(type,()=>{if(!frame)frame=requestAnimationFrame(activeSection)},{passive:true}));
activeSection();

// Shop drawers, search and saved pieces
function openPanel(body,back=null,isProduct=false){
 menu(false);drawer.classList.toggle('product',isProduct);
 const crumb=back?`<button class="back">${icon('arr','left')}${back.label}</button>`:`<span class="crumb">${icon('logo','mark')}Cloudland shop</span>`;
 panel.innerHTML=`<div class="panelbar">${crumb}<button class="round dismiss" aria-label="Close">${icon('close')}</button></div>${body}`;
 loadMedia(panel);
 $('.dismiss',panel).onclick=()=>drawer.close();
 if(back)$('.back',panel).onclick=back.run;
 if(!drawer.open)drawer.showModal();
 drawer.scrollTop=0;
 $('.dismiss',panel).focus({preventScroll:true});
}
drawer.onclick=e=>{
 const r=drawer.getBoundingClientRect();
 if(e.target===drawer&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))drawer.close();
};
function entry(n){
 const p=pieces[n];
 return `<div class="lineitem"><button data-piece="${n}">${pic(p.id)}<span><strong>${p.name}</strong><small>${p.color}</small></span></button>${heart(n)}</div>`;
}
function bindEntries(container,back,refresh){
 all('[data-piece]',container).forEach(b=>b.onclick=()=>product(Number(b.dataset.piece),back));
 all('[data-save]',container).forEach((b,i)=>b.onclick=()=>{toggle(Number(b.dataset.save));if(refresh)refresh(i)});
 all('a[href^="#"]',container).forEach(a=>a.onclick=()=>{
  if(a.hash==='#collector' && $('#query')){
    const term=$('#query').value.trim().toLowerCase().replace(/'/g,'’');
    const match=term && ceSongs.findIndex(song=>song.toLowerCase().includes(term));
    if(typeof match==='number' && match!==-1)ceShow(match+1);
  }
  drawer.close();if(a.hash==='#apparel'){kind='all';collection()}
 });
}
function savedPanel(){
 const note=saved.size?(persistent?'Your picks are saved in this browser.':'Your picks are saved until you leave this page.'):'Tap the heart on a piece to keep it here.';
 openPanel(`<div class="bag"><h2 id="paneltitle">Saved <i>pieces</i></h2><p class="smallcopy">${note}</p>
 ${saved.size?[...saved].map(entry).join(''):'<a class="cta" href="#apparel">Explore collection '+icon('arr')+'</a>'}</div>`);
 bindEntries(panel,{label:'Saved pieces',run:savedPanel},i=>{
  savedPanel();const buttons=all('.lineitem .heart',panel);
  (buttons[i]||buttons.at(-1)||$('.bag a',panel)).focus();
 });
}
$('#saved').onclick=savedPanel;
const ceSongs=["Eternalized", "Lightyears", "Cold Diamond", "Add Vice for a Friend", "Fire Girl", "JMFT", "Dead Internet Theory", "Afterlife", "Liquified", "Lovely", "Riding Too High", "Wrong Side of the Sea", "alphaBet", "Bleeding Out", "Cold Soul", "Alone", "Beautiful Winter", "Seven Eleven 117", "Adore You", "King of Paradise", "Jesus Something Christ", "Someone Else", "Amor Fati", "Lying", "If Only", "Fakebook", "California", "Santa Barbara", "Here’s to You", "Alika and the Art of Zen Maintenance", "Roya Tha Destroya", "God’s Street Park", "Rappaholic", "God If You’re Listening", "Ruler", "Future of the Past", "iDecay", "Sky", "Fantasy", "Shadow of My Legacy", "Will You Forgive Me, God?"];
const more=[
 ['collector','album','Cyberalbum · Collector’s Edition','Physical · 2-CD design preview','Music CDs 2CD 2 CD discs collecters collectors collector’s edition signed numbered copy 41 tracks afterglows album booklet '+ceSongs.join(' ')],
 ['music','album','Cyberalbum','Music · Original & Afterglow','Add Vice for a Friend play songs preview'],
 ['chess','cyberprophet','Cyberprophet Chess','Chess set · Design concept','board pieces ivory circuit'],
 ['magazine','cover','Artificial Beauty','Magazine · Issue 00','Reina Ryder centerfold Solas chess']
];
function searchPanel(value=''){
 openPanel(`<div class="bag"><h2 id="paneltitle">Search</h2><div class="finderbox">${icon('search')}<input type="search" id="query" aria-label="Search the shop" placeholder="Search the shop" autocomplete="off"><button class="textbtn" hidden>Clear</button></div><div id="matches"></div><div id="nfound" role="status"></div></div>`);
 const input=$('#query'),matches=$('#matches'),clear=$('.finderbox button');
 const run=()=>{
  const keys=input.value.trim().toLowerCase().split(/\s+/);
  const test=s=>keys.every(term=>s.toLowerCase().replace(/’/g,"'").includes(term.replace(/’/g,"'")));
  const items=catalog.filter(n=>{
   const p=pieces[n];return test([p.name,p.color,p.series,'Delta Halo',p.kind==='hoodie'?'hoodies sweatshirt':'',p.text,...p.details].join(' '));
  });
  const extras=more.filter(row=>test(row.join(' ')));
  clear.hidden=!input.value;
  matches.innerHTML=items.map(entry).join('')+extras.map(([id,key,label,sub])=>`<div class="lineitem"><a href="#${id}">${pic(key)}<span><strong>${label}</strong><small>${sub}</small></span></a>${icon('arr')}</div>`).join('');
  loadMedia(matches);bindEntries(matches,{label:'Search results',run:()=>searchPanel(input.value)});
  const count=items.length+extras.length;
  $('#nfound').textContent=count?count+(count===1?' result':' results'):'No matches. Try “hoodie”, “117” or “music”.';
 };
 input.value=value;input.oninput=run;run();
 clear.onclick=()=>{input.value='';run();input.focus()};input.focus({preventScroll:true});
}
$('#finder').onclick=()=>searchPanel();
function outfit(){
 openPanel(`<div class="bag"><h2 id="paneltitle">Shop the <i>look</i></h2><p class="smallcopy">The Future Hoodie and Afterglow Shorts share a gold Delta, a turquoise halo and a little bit of vinyl.</p>
 <button class="ashot" aria-label="Enlarge outfit">${pic('pair','Black Future Hoodie with white Afterglow Shorts')}<span class="zoomkey">${icon('zoom')}</span></button>${entry(2)}${entry(3)}</div>`);
 $('.ashot').onclick=()=>gallery([['pair','Future Hoodie and Afterglow Shorts'],['studio','Delta Halo · In the studio'],['fit','Shorts and work pants · Fit comparison']]);
 bindEntries(panel,{label:'Shop the look',run:outfit});
}
function product(n,back=null){
 const p=pieces[n],photos=p.images,url=checkout(p.id),pants=p.kind==='pants';
 const thumbs=photos.map(([key,cap],i)=>`<button aria-label="${cap}" aria-pressed="${i===0}">${pic(key)}</button>`).join('');
 const choice=pants?'<label for="fit">Waist × inseam (inches)</label><input id="fit" placeholder="e.g. 32 × 34" maxlength="26" autocomplete="off">':
 `<span id="sizeLabel">Preferred size</span><div class="sizeopts" role="group" aria-labelledby="sizeLabel">${['XS','S','M','L','XL','XXL'].map(size=>`<button aria-pressed="${sizes[n]===size}">${size}</button>`).join('')}</div>`;
 openPanel(`<div class="dress"><div class="visual">
  <button class="mainimg" aria-label="Enlarge ${p.name}">${pic(p.id,p.name)}<span class="zoomkey">${icon('zoom')}</span></button>
  ${photos.length>1?'<div class="thumbs">'+thumbs+'</div>':''}<div id="vtitle" aria-live="polite"></div></div>
  <div class="details"><div class="micro">${p.series} &nbsp; / &nbsp; ${url?'Collection':'Design preview'}</div>
  <h2 id="paneltitle">${p.name}</h2><div class="color"><span class="swatch" style="background:${p.swatch}"></span>${p.color}</div>
  <p>${p.text}</p><ul>${p.details.map(line=>'<li>'+line+'</li>').join('')}</ul>
  ${url?'':'<div class="sizing">'+choice+'</div>'}
  <div class="moreopt"><a class="cta" id="order">${url?'Shop this piece':'Ask about availability'} ${icon('ext')}</a>${heart(n,'round keep')}</div>
  <small>${url?'Confirm sizes and pricing on the product page.':'Add your size if you like. This opens an email to Max for pricing and availability.'}<br><a id="address"></a></small>
  </div></div>`,back,true);
 const shot=$('.mainimg img'),buttons=all('.thumbs button');
 let selected=0;
 function select(i){
  selected=(i+photos.length)%photos.length;
  const [key,caption]=photos[selected];
  shot.src=MEDIA[key];shot.alt=p.name+' · '+caption;
  $('#vtitle').textContent=caption;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',selected===j));
 }
 select(0);buttons.forEach((b,i)=>b.onclick=()=>select(i));
 swipe($('.mainimg'),d=>select(selected+d));
 $('.mainimg').onclick=()=>gallery(photos,selected,select);
 $('.keep').onclick=()=>toggle(n);
 $('#address').textContent=SHOP.contact;
 const update=()=>{
  const href=mail('the '+p.name,(sizes[n]||'').trim());
  $('#address').href=href;$('#order').href=url||href;
 };
 update();if(url)return;
 if(pants){
  const field=$('#fit');field.value=sizes[n]||'';
  field.oninput=()=>{sizes[n]=field.value;update()};
 }else all('.sizeopts button').forEach(b=>b.onclick=()=>{
  sizes[n]=sizes[n]===b.textContent?'':b.textContent;
  all('.sizeopts button').forEach(other=>other.setAttribute('aria-pressed',sizes[n]===other.textContent));
  update();
 });
}

// Fullscreen detail viewer
function gallery(photos,index=0,onchange){
 const viewer=$('#viewer');
 viewer.innerHTML=`<div class="phototools"><span id="caption" aria-live="polite"></span><button class="round" aria-label="Close image">${icon('close')}</button></div>
 <div id="viewport" role="button" tabindex="0" aria-label="Zoom in"><img alt=""></div>
 <div class="phototools bottom">${photos.length>1?'<button class="round" aria-label="Previous image">'+icon('arr','left')+'</button><span></span><button class="round" aria-label="Next image">'+icon('arr')+'</button>':'<span>Tap image to zoom</span>'}</div>`;
 const box=$('#viewport'),img=$('img',box),counter=$('.bottom span',viewer),close=$('.phototools button',viewer);
 function zoom(e){
  const r=box.getBoundingClientRect();
  const x=e.detail?(e.clientX-r.left)/r.width:.5,y=e.detail?(e.clientY-r.top)/r.height:.5;
  const on=box.classList.toggle('larger');
  box.setAttribute('aria-label',on?'Zoom out':'Zoom in');
  box.scrollLeft=on?x*box.scrollWidth-r.width/2:0;box.scrollTop=on?y*box.scrollHeight-r.height/2:0;
  if(photos.length===1)counter.textContent=on?'Tap image to zoom out':'Tap image to zoom';
 }
 function change(i){
  index=(i+photos.length)%photos.length;
  const [key,caption]=photos[index];img.src=MEDIA[key];img.alt=caption;
  $('#caption').textContent=caption;box.classList.remove('larger');box.setAttribute('aria-label','Zoom in');
  if(photos.length>1)counter.textContent=(index+1)+' / '+photos.length;
  if(onchange)onchange(index);
 }
 close.onclick=()=>light.close();box.onclick=zoom;
 all('.bottom button',viewer).forEach((b,i)=>b.onclick=()=>change(index+(i?1:-1)));
 light.onkeydown=e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target===box){e.preventDefault();zoom(e)}
  if(!box.classList.contains('larger')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();change(index+(e.key==='ArrowRight'?1:-1));
  }
 };
 swipe(box,d=>{if(!box.classList.contains('larger'))change(index+d)});
 change(index);light.showModal();close.focus({preventScroll:true});
}
const spreads=[['chess','Artificial Beauty · Chess spread'],['cover','Artificial Beauty · Issue 00'],['centerfold','Reina Ryder · Centerfold']];
all('.openPhoto').forEach(b=>b.onclick=()=>{
 const key=b.dataset.asset,pos=spreads.findIndex(s=>s[0]===key);
 if(pos!==-1)gallery(spreads,pos);else gallery([[key,$('img',b).alt]]);
});

// Physical discs are sequential halves of Afterglow. The player above compares versions.

const cePad=n=>String(n).padStart(2,'0');
let ceIndex=14;
function ceChart(num){
 const at=n=>{
  const theta=(n-21)*2*Math.PI/41;
  return [150+136*Math.sin(theta),150-136*Math.cos(theta)].map(x=>x.toFixed(2));
 };
 let art='';
 for(let n=1;n<=20;n++){
   const [x,y]=at(n),[a,b]=at(42-n);
   const hi=n===num||n===42-num;
   art+='<path fill="none" stroke="'+(hi?'#ffd084':'#64d5d0')+'" stroke-width="'+(hi?4:1.3)+'" opacity="'+(hi?1:0.55)+'" d="M'+x+' '+y+' Q150 '+(300-y)+' '+a+' '+b+'"/>';
 }
 for(let n=1;n<=41;n++){
  const [x,y]=at(n),picked=n===num||n===42-num;
  art+='<circle cx="'+x+'" cy="'+y+'" r="'+(picked?7:n===21?5:2.6)+'" fill="'+(picked?'#ffe2a6':n===21?'#fff9e6':'#83dfd7')+'"/>';
 }
 $('#ce-chart').innerHTML=art;
 $('#ce-pair').textContent=num===21?'21 · The center':cePad(Math.min(num,42-num))+' ↔ '+cePad(Math.max(num,42-num));
}
function ceShow(n){
 ceIndex=(n+40)%41+1;
 const mirror=42-ceIndex;
 $('#ce-num').textContent='Copy '+cePad(ceIndex)+' / 41';
 $('#ce-name').textContent=ceSongs[ceIndex-1];
 $('#ce-mirror').textContent=ceIndex===21?'The center · Opens CD II':'Mirrors '+cePad(mirror)+' · '+ceSongs[mirror-1];
 const mirrorButton=$('#ce-mirror');
 mirrorButton.disabled=ceIndex===21;
 if(mirrorButton.disabled)mirrorButton.removeAttribute('aria-label');
 else mirrorButton.setAttribute('aria-label','Explore mirror copy '+cePad(mirror)+', '+ceSongs[mirror-1]);
 const number=cePad(ceIndex);
 const ask=$('#ce-ask');
 $('span',ask).textContent='Ask about copy '+number;
 ask.href=mail('the Cyberalbum Collector’s Edition, copy '+number+' of 41 ('+ceSongs[ceIndex-1]+')');
 ceChart(ceIndex);
}
ceShow(ceIndex);
$('#ce-mirror').onclick=()=>ceShow(42-ceIndex);
$('#ce-prev').onclick=()=>ceShow(ceIndex-1);
$('#ce-next').onclick=()=>ceShow(ceIndex+1);
const ceViews=all('.ce-switch [aria-controls]');
function ceView(which){
 ceViews.forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',which===i);
   document.getElementById(btn.getAttribute('aria-controls')).hidden=which!==i;
 });
 $('#ce-tip').textContent=which?'Scan or tap the code to switch recordings mid-song.':'CD I   01–20   /   CD II   21–41';
}
ceViews.forEach((b,i)=>b.onclick=()=>ceView(i));
swipe($('.ce-scene'),d=>ceView(d===1?1:0));
$('.ce-list').onclick=()=>{
 const tracks=ceSongs.map((title,i)=>
  (i===0?'<h3>CD I &nbsp; / &nbsp; 01–20</h3>':i===20?'<h3>CD II &nbsp; / &nbsp; 21–41</h3>':'')+
  '<button data-track="'+(i+1)+'" '+(i+1===ceIndex?'aria-current="true"':'')+'><span>'+cePad(i+1)+'</span>'+title+icon('arr')+'</button>').join('');
 openPanel('<div class="ce-tracklist"><h2 id="paneltitle">The <i>Afterglows</i></h2><p>Choose a song to see its copy number and its mirror. Each pair adds up to 42. Track 21 stands at the center.</p>'+tracks+'</div>');
 all('[data-track]',panel).forEach(button=>button.onclick=()=>{
    ceShow(Number(button.dataset.track));
    drawer.close();
    $('#ce-next').focus({preventScroll:true});
    $('.ce-choose').scrollIntoView({block:'nearest'});
 });
};

// Both 27-second previews are bundled with this page.
const audio=$('#audio'),play=$('#play'),seek=$('#seek'),err=$('#audioError'),version=all('[data-disc]');
// Make each short preview seekable even on static servers without byte ranges.
// Local file previews can use the MP3s directly. Don't fetch audio until the
// visitor approaches Music, and keep the original URLs as a fallback.
audio.src=MEDIA.original;
const clips={original:MEDIA.original,afterglow:MEDIA.afterglow};
let currentClip='original';
async function prepareClip(id){
 try{
  const r=await fetch(clips[id]);
  if(!r.ok)return;
  const file=await r.blob();
  if(!file.size)return;
  MEDIA[id]=URL.createObjectURL(file);
  if(currentClip===id && audio.paused && !audio.currentTime)audio.src=MEDIA[id];
 }catch{/* The native media element will still use the packaged MP3. */}
}
if(/^https?:$/.test(location.protocol) && window.IntersectionObserver && URL.createObjectURL){
 const obs=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   obs.disconnect();
   Object.keys(clips).forEach(prepareClip);
  }
 },{rootMargin:'480px'});
 obs.observe($('#music'));
}
let triedNative=false;
audio.addEventListener('error',()=>{
 if(audio.src.startsWith('blob:') && !triedNative){
  triedNative=true;
  const t=audio.currentTime,active=play.getAttribute('aria-label')==='Pause preview';
  MEDIA[currentClip]=clips[currentClip];
  audio.src=MEDIA[currentClip];audio.currentTime=t;
  if(active)start();
 }else{
  err.textContent='The preview could not load. Use Open player below to listen.';
  state();
 }
});

function time(){
 const t=Math.min(27,Math.max(0,audio.currentTime||0));
 seek.value=t;seek.style.setProperty('--pos',(t*100/27)+'%');
 $('output').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:27';
 seek.setAttribute('aria-valuetext',Math.round(t)+' of 27 seconds');
}
function state(){
 const active=!audio.paused;
 $('.disc').classList.toggle('spinning',active);
 play.setAttribute('aria-label',active?'Pause preview':'Play preview');
 play.innerHTML=icon(active?'pause':'playIcon');
}
function start(){
 err.textContent='';
 audio.play().catch(e=>{
  if(e.name!=='AbortError'){err.textContent='Unable to start the preview. Use Open player below to listen.';state()}
 });
}
audio.onplay=audio.onpause=state;audio.ontimeupdate=time;audio.onseeked=time;
audio.onended=()=>{audio.currentTime=0;time();state()};
play.onclick=()=>audio.paused?start():audio.pause();
seek.oninput=()=>{audio.currentTime=Number(seek.value);time()};
version.forEach(b=>b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true')return;
 const pos=audio.currentTime,playing=!audio.paused;
 currentClip=b.dataset.disc;triedNative=false;audio.src=MEDIA[currentClip];audio.currentTime=pos;
 $('.player').classList.toggle('alt',b.dataset.disc==='afterglow');
 version.forEach(v=>v.setAttribute('aria-pressed',v===b));
 time();if(playing)start();else state();
});
time();
})();

