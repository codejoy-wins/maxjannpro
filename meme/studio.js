'use strict';
const $ = id => document.getElementById(id);
const paths = {
 undo:'M9 4 3 10l6 6M4 10h10a7 7 0 0 1 7 7v2',
 redo:'m15 4 6 6-6 6m5-6H10a7 7 0 0 0-7 7v2',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 upload:'M12 16V3M6 9l6-6 6 6M4 15v5h16v-5',
 down:'m6 9 6 6 6-6',link:'M9 15l6-6m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 move:'M12 2v20m-3-17 3-3 3 3M9 19l3 3 3-3M2 12h20M5 9l-3 3 3 3m14-6 3 3-3 3',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 text:'M4 8V4h16v4m-8-4v16m-4 0h8',plus:'M5 12h14M12 5v14',
 brush:'M9 13 19 3a2 2 0 0 1 3 3L12 16M3 20c4-2 0-6 5-7 5-1 7 9-5 7Z',
 center:'M12 2v20M3 6h6v12H3zm12 0h6v12h-6z',
 left:'M3 5h18M3 10h11M3 15h18M3 20h11',
 middle:'M3 5h18M7 10h10M3 15h18M7 20h10',
 right:'M3 5h18M10 10h11M3 15h18M10 20h11',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zm6 6h4v4h-4zm-6 6h4v4H7z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.1',
 x:'M6 6l12 12M18 6 6 18'
};
const icon = name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
document.querySelectorAll('dialog').forEach(d=>{
 const b=document.createElement('button');b.className='icon close';b.innerHTML=icon('x');b.ariaLabel='Close';b.onclick=()=>d.close();d.append(b);
 d.addEventListener('click',e=>{if(e.target===d&&!d.matches(':hover'))d.close()});
});
let timer;
function notify(text){
 $('notice').textContent=text;$('notice').hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,4300);
}
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const fonts={Anton:'400 @px Anton, Impact, sans-serif',DM:'700 @px DM, Arial, sans-serif',Impact:'900 @px Impact, Haettenschweiler, sans-serif',Georgia:'bold @px Georgia, serif',Mono:'bold @px monospace',Comic:'bold @px "Comic Sans MS","Chalkboard SE",cursive'};
const defaults={font:'Anton',scale:10,color:'#ffffff',edge:'#000000',stroke:true,weight:10,italic:false,caps:true,align:'center'};
const fxDefaults=!("filter" in ctx)?{}:{Brightness:100,Contrast:100,Saturation:100,Grayscale:0};
const caption=(text,y,style=defaults)=>({text,x:.5,y,style:{...style}});
const fresh=(src,top,bottom)=>({src,layers:[caption(top,0),caption(bottom,1)],active:0,sync:true,fx:{...fxDefaults}});
let state=fresh(null,'',''),boxes=[],back=[],forward=[],lastKey='',lastTime=0,drag=null;
const current=()=>state.layers[state.active];
const copy=()=>({...state,layers:state.layers.map(l=>({...l,style:{...l.style}})),fx:{...state.fx}});
function historyButtons(){
 $('undo').disabled=!back.length;$('redo').disabled=!forward.length;
}
function checkpoint(key=''){
 const now=Date.now();
 if(state.src&&(!key||key!==lastKey||now-lastTime>600))back.push(copy());
 // Limit retained decoded photos as well as the number of edits.
 while(back.length>55||new Set(back.map(s=>s.src)).size>3)back.shift();
 lastKey=key;lastTime=now;forward=[];historyButtons();
}
function travel(from,to){
 if(!from.length||drag)return;
 lastKey='';to.push(copy());state=from.pop();syncUI();historyButtons();
}
$('undo').onclick=()=>travel(back,forward);
$('redo').onclick=()=>travel(forward,back);
function fit(){
 const stage=$('stage'),r=Math.min((stage.clientWidth-48)/canvas.width,(stage.clientHeight-48)/canvas.height);
 $('frame').style.width=canvas.width*r+'px';$('frame').style.height=canvas.height*r+'px';
}
new ResizeObserver(fit).observe($('stage'));
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
function wrap(text,max){
 const lines=[];
 for(const paragraph of text.split('\n')){
  let line='';
  for(const word of paragraph.trim().split(/\s+/)){
   const next=line?line+' '+word:word;
   if(ctx.measureText(next).width<=max){line=next;continue}
   if(line)lines.push(line);
   line='';
   if(ctx.measureText(word).width<=max){line=word;continue}
   const glyphs=segmenter?Array.from(segmenter.segment(word),v=>v.segment):Array.from(word);
   for(const ch of glyphs){
    if(line&&ctx.measureText(line+ch).width>max){lines.push(line);line=''}
    line+=ch;
   }
  }
  lines.push(line);
 }
 return lines;
}
// Positions use fractions of available space so the text stays inside the image.
function drawLayer(l,w,h){
 if(!l.text.trim())return null;
 const s=l.style,text=s.caps?l.text.toUpperCase():l.text;
 const pad=Math.min(w,h)*.028;
 let size=Math.min(w,h)*s.scale/100,lines,lh,th,tw,stroke,asc,desc;
 for(let n=0;n<45;n++){
  ctx.font=(s.italic?'italic ':'')+fonts[s.font].replace('@',size);
  stroke=s.stroke?size*s.weight/100:0;
  lines=wrap(text,w-pad*2-stroke-size*.24);
  const met=lines.map(line=>ctx.measureText(line));
  const ref=ctx.measureText('Ågj');
  asc=Math.max(ref.actualBoundingBoxAscent,...met.map(m=>m.actualBoundingBoxAscent));
  desc=Math.max(ref.actualBoundingBoxDescent,...met.map(m=>m.actualBoundingBoxDescent));
  lh=Math.max(size*1.16,asc+desc+stroke);
  th=lh*(lines.length-1)+asc+desc+stroke;
  tw=Math.max(...met.map(m=>m.width))+stroke+size*.22;
  if(th<=h*.44&&tw<=w-pad*2)break;
  size*=.9;
 }
 const x=pad+l.x*(w-pad*2-tw),y=pad+l.y*(h-pad*2-th);
 ctx.lineWidth=stroke;ctx.lineJoin='round';ctx.strokeStyle=s.edge;ctx.fillStyle=s.color;
 lines.forEach((line,i)=>{
  const free=tw-ctx.measureText(line).width,margin=size*.11+stroke/2;
  const left=x+(s.align==='center'?free/2:s.align==='left'?margin:free-margin);
  const base=y+asc+stroke/2+i*lh;
  if(stroke)ctx.strokeText(line,left,base);
  ctx.fillText(line,left,base);
 });
 return {x,y,tw,th,dx:w-pad*2-tw,dy:h-pad*2-th};
}
function draw(){
 if(!state.src)return;
 const {width:w,height:h}=state.src;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;fit()}
 ctx.clearRect(0,0,w,h);
 const f=state.fx;
 ctx.filter='brightness('+f.Brightness+'%) contrast('+f.Contrast+'%) saturate('+f.Saturation+'%) grayscale('+f.Grayscale+'%)';
 ctx.drawImage(state.src,0,0);ctx.filter='none';
 boxes=state.layers.map(l=>drawLayer(l,w,h));
 $('size').textContent=w+' × '+h+' px';
 canvas.setAttribute('aria-label',state.layers.map(l=>l.text).join(' · ')+' — use arrows to move selected text');
 $('download').disabled=false;
 if(drag)guide();
 updateMini();
}
function guide(){
 const b=boxes[state.active];if(!b)return;
 Object.assign($('guide').style,{display:'block',left:b.x/canvas.width*100+'%',top:b.y/canvas.height*100+'%',width:b.tw/canvas.width*100+'%',height:b.th/canvas.height*100+'%'});
}
function point(e){
 const r=canvas.getBoundingClientRect();
 return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
}
function hit(e){
 const [x,y]=point(e),t=8*canvas.width/canvas.clientWidth;
 for(let i=boxes.length-1;i>=0;i--){
  const b=boxes[i];if(b&&x>=b.x-t&&x<=b.x+b.tw+t&&y>=b.y-t&&y<=b.y+b.th+t)return i;
 }
 return -1;
}
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return;
 const i=hit(e);if(i<0)return;
 activate(i);canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
 const [x,y]=point(e);
 drag={id:e.pointerId,x,y,startX:current().x,startY:current().y,changed:false};
 guide();
};
canvas.onpointermove=e=>{
 canvas.style.cursor=drag?'grabbing':hit(e)>=0?'grab':'default';
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=point(e),b=boxes[state.active];
 if(!drag.changed){checkpoint();drag.changed=true}
 const next=clamp(drag.startX+(x-drag.x)/Math.max(b.dx,1),0,1);
 current().x=Math.abs(next-.5)<.022?.5:next;
 current().y=clamp(drag.startY+(y-drag.y)/Math.max(1,b.dy),0,1);draw();
};
canvas.onlostpointercapture=()=>{drag=null;$('guide').style.display='none'};
canvas.onkeydown=e=>{
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
 if(!dir)return;
 e.preventDefault();checkpoint('move');
 const l=current(),k=e.shiftKey?.05:.008;
 l.x=clamp(l.x+dir[0]*k,0,1);l.y=clamp(l.y+dir[1]*k,0,1);draw();
};
function activate(i){
 state.active=i;[...$('fields').children].forEach((n,j)=>n.classList.toggle('active',i===j));styleUI();
}
function grow(t){t.style.height='0';t.style.height=t.scrollHeight+'px'}
function syncUI(){
 $('fields').replaceChildren();
 state.layers.forEach((l,i)=>{
  const name=['Top text','Bottom text'][i]||'Text '+(i+1);
  const field=document.createElement('div');field.className='field';
  field.innerHTML='<label for="t'+i+'">'+name+'</label><div class="input row"><textarea id="t'+i+'" rows="1" maxlength="300" placeholder="Enter caption"></textarea><button class="icon" aria-label="'+(i<2?'Clear ':'Remove ')+name+'">'+icon('x')+'</button></div>';
  $('fields').append(field);
  const t=field.querySelector('textarea');t.value=l.text;grow(t);
  t.onfocus=()=>activate(i);
  t.oninput=()=>{checkpoint('text'+i);l.text=t.value;grow(t);draw()};
  field.querySelector('button').onclick=()=>{
   checkpoint();
   if(i<2){l.text='';t.value='';t.focus();grow(t);draw()}
   else{state.layers.splice(i,1);state.active=Math.min(i,state.layers.length-1);syncUI()}
  };
 });
 $('add').disabled=state.layers.length>=8;
 $('sync').checked=state.sync;activate(state.active);
 for(const key in state.fx)slider($(key),state.fx[key]);
 draw();
}
window.addEventListener('resize',()=>document.querySelectorAll('textarea').forEach(grow));
$('add').onclick=()=>{
 checkpoint();const n=state.layers.length;
 state.layers.push(caption('',[.5,.28,.72,.4,.6,.82][n-2],current().style));
 state.active=n;syncUI();$('t'+n).focus();
};
$('recenter').onclick=()=>{checkpoint();state.layers.forEach((l,i)=>{l.x=.5;l.y=[0,1,.5,.28,.72,.4,.6,.82][i]});draw()};
function slider(node,v){
 node.value=v;node.style.setProperty('--p',(v-node.min)/(node.max-node.min)*100+'%');
 if(node.nextElementSibling?.tagName==='OUTPUT')node.nextElementSibling.textContent=v+'%';
}
const pressed=(node,yes)=>node.setAttribute('aria-pressed',String(yes));
function styleUI(){
 const s=current().style;
 $('font').value=s.font;slider($('scale'),s.scale);slider($('weight'),s.weight);
 for(const key of ['italic','caps'])pressed($(key),s[key]);
 $('stroke').checked=s.stroke;$('weight').disabled=$('edge').disabled=!s.stroke;
 $('weight').style.opacity=s.stroke?1:.32;
 $('edge').value=s.edge;$('edge').parentElement.style.background=s.edge;
 $('color').value=s.color;
 for(const b of $('palette').children)pressed(b,b.dataset.c===s.color);
 $('color').parentElement.classList.toggle('chosen',!$('palette').querySelector('[aria-pressed=true]'));
 for(const b of $('align').children)pressed(b,b.dataset.align===s.align);
}
function change(key,v,continuous=false){
 checkpoint(continuous?key+state.active:'');
 for(const l of state.sync?state.layers:[current()]){
  l.style[key]=v;
  if(key==='align')l.x={left:0,center:.5,right:1}[v];
 }
 styleUI();draw();
}
$('sync').onchange=()=>{
 checkpoint();state.sync=$('sync').checked;
 if(state.sync){for(const l of state.layers)l.style={...current().style};draw()}
};
for(const key of ['scale','weight'])$(key).oninput=e=>change(key,+e.target.value,true);
for(const key of ['color','edge'])$(key).oninput=e=>change(key,e.target.value,true);
for(const key of ['caps','italic'])$(key).onclick=()=>change(key,!current().style[key]);
$('stroke').onchange=e=>change('stroke',e.target.checked);
$('font').onchange=e=>change('font',e.target.value);
for(const b of $('align').children)b.onclick=()=>change('align',b.dataset.align);
for(const [name,c] of Object.entries({White:'#ffffff',Black:'#000000',Gold:'#ffcf63',Coral:'#ff626c',Mint:'#65e3b0',Blue:'#65baff',Lilac:'#b997ff'})){
 const b=document.createElement('button');b.className='swatch';b.dataset.c=c;b.style.background=c;b.title=name;b.ariaLabel=name;
 b.onclick=()=>change('color',c);$('palette').append(b);
}
if('filter' in ctx){
 for(const key in fxDefaults){
  const label=document.createElement('label');label.className='range';
  label.innerHTML=key+'<input type="range" min="0" max="'+(key==='Grayscale'?100:200)+'" id="'+key+'"><output></output>';
  $('effects').append(label);
  $(key).oninput=e=>{checkpoint(key);state.fx[key]=+e.target.value;slider(e.target,state.fx[key]);draw()};
 }
 $('clearFX').onclick=()=>{checkpoint();state.fx={...fxDefaults};syncUI()};
}else{document.querySelector('details').hidden=true;state.fx={}}
// Freeze the first frame, apply orientation through the browser decoder and cap memory.
let ticket=0;
async function decode(src){
 const image=new Image();image.src=src;await image.decode();
 const w=image.naturalWidth,h=image.naturalHeight;
 if(!w||!h)throw Error('Invalid dimensions');
 const ratio=Math.min(1,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)));
 const photo=document.createElement('canvas');
 photo.width=Math.max(1,Math.round(w*ratio));photo.height=Math.max(1,Math.round(h*ratio));
 const c=photo.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(image,0,0,photo.width,photo.height);
 c.getImageData(0,0,1,1);
 return photo;
}
function install(photo,top,bottom,initial=false){
 if(!initial&&state.src)checkpoint();
 state=fresh(photo,top,bottom);syncUI();
}
async function template(i,initial=false){
 const id=++ticket;
 const [,src,top,bottom]=templates[i];
 try{
  const photo=await decode(src);
  if(id!==ticket)return;
  if(initial){state.src=photo;draw()}else install(photo,top,bottom);
 }catch{notify('Template unavailable. Try uploading an image.')}
}
templates.forEach(([name,src],i)=>{
 const b=document.createElement('button'),img=new Image();img.alt='';img.src=src;
 b.append(img,name);$('choices').append(b);
 b.onclick=()=>{$('library').close();template(i)};
});
$('reset').onclick=()=>template(0);
$('templates').onclick=()=>$('library').showModal();
$('help').onclick=()=>$('tips').showModal();
$('link').onclick=()=>{$('error').textContent='';$('address').showModal();$('url').focus()};
$('upload').onclick=()=>$('file').click();
async function importBlob(blob,id,signal){
 if(blob.size>50*1024*1024)throw Error('Choose a file smaller than 50 MB.');
 if(!blob.size||/svg/i.test(blob.type))throw Error('Choose a PNG, JPEG, WebP or another supported photo.');
 const src=URL.createObjectURL(blob);
 try{
  const photo=await decode(src);
  if(id!==ticket||signal?.aborted)return;
  // Remove sample captions on the first upload, keep custom captions when swapping photos.
  const demo=templates.some(t=>state.layers.length===2&&t[2]===state.layers[0].text&&t[3]===state.layers[1].text);
  checkpoint();
  if(demo)state=fresh(photo,'','');
  else {state.src=photo;state.fx={...fxDefaults}}
  syncUI();notify(demo?'Image ready. Add your captions.':'Image ready.');
 }finally{URL.revokeObjectURL(src)}
}
async function local(file){
 if(!file)return;
 try{await importBlob(file,++ticket)}
 catch(e){notify(e.name==='Error'?e.message:'Could not open this file. Try a JPEG or PNG.')}
}
$('file').onchange=e=>{local(e.target.files[0]);e.target.value=''};
let controller;
$('address').onclose=()=>{if(controller)controller.abort();controller=null};
$('importForm').onsubmit=async e=>{
 e.preventDefault();$('error').textContent='';
 const id=++ticket;const control=controller=new AbortController();
 const deadline=setTimeout(()=>control.abort(),20000);
 $('load').disabled=true;$('load').textContent='Loading…';
 try{
  const url=new URL($('url').value.trim());
  if(!['http:','https:'].includes(url.protocol))throw Error('Use a direct HTTPS image link.');
  const r=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:control.signal});
  if(!r.ok||r.headers.get('content-type')?.includes('text/html'))throw new TypeError();
  const data=await r.blob();
  if(control.signal.aborted)throw Error('The request timed out. Try uploading the photo.');
  await importBlob(data,id,control.signal);
  if(id===ticket&&!control.signal.aborted)$('address').close();
 }catch(err){
  $('error').textContent=err.name==='Error'?err.message:'Unable to load this image. Check the link or upload the file instead.';
 }finally{
  clearTimeout(deadline);$('load').disabled=false;$('load').textContent='Load image';
 }
};
document.addEventListener('paste',e=>{
 if(!document.querySelector('dialog[open]')&&e.clipboardData.files.length){
  e.preventDefault();local(e.clipboardData.files[0]);
 }
});
document.addEventListener('dragover',e=>{
 if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('stage').classList.add('over')}
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('stage').classList.remove('over')});
document.addEventListener('drop',e=>{
 e.preventDefault();$('stage').classList.remove('over');
 if(!document.querySelector('dialog[open]'))local(e.dataTransfer.files[0]);
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
});
// Only the canvas pixels are exported. Selection guides are separate HTML.
function encode(format){
 let source=canvas;
 if(format==='jpeg'){
  source=document.createElement('canvas');source.width=canvas.width;source.height=canvas.height;
  const c=source.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,source.width,source.height);c.drawImage(canvas,0,0);
 }
 return new Promise((resolve,reject)=>source.toBlob(b=>b?resolve(b):reject(Error()),'image/'+format,.95));
}
async function save(share=false){
 if(!state.src)return;
 const format=$('format').value;
 const filename='meme-'+Date.now()+(format==='png'?'.png':'.jpg');
 try{
  const blob=await encode(format);
  if(share){
   const files=[new File([blob],filename,{type:blob.type})];
   if(navigator.canShare?.({files})){await navigator.share({files});return}
   notify('Sharing unavailable. Downloading instead.');
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }catch(e){if(e.name!=='AbortError')notify('Could not save. Open the enlarged preview and save the image directly.')}
}
$('download').onclick=()=>save();
$('options').onclick=()=>{
 $('resolution').textContent=canvas.width+' × '+canvas.height+' pixels · No watermark';
 $('share').hidden=!navigator.canShare||!navigator.share;
 $('settings').showModal();
};
$('saveAs').onclick=()=>{$('settings').close();save()};
$('share').onclick=()=>{$('settings').close();save(true)};
$('expand').onclick=async()=>{
 try{$('proof').src=URL.createObjectURL(await encode('png'));$('large').showModal()}
 catch{notify('Preview unavailable. Try a smaller photo.')}
};
$('large').onclose=()=>URL.revokeObjectURL($('proof').src);
$('savePreview').onclick=()=>{$('large').close();save()};
// Keep a scaled live preview in the toolbar while editing on small screens.
function updateMini(){
 if(!$('mini').offsetWidth)return;
 const mini=$('sample'),r=Math.min(188/canvas.width,104/canvas.height);
 mini.width=Math.max(1,Math.round(canvas.width*r));mini.height=Math.max(1,Math.round(canvas.height*r));
 mini.getContext('2d').drawImage(canvas,0,0,mini.width,mini.height);
}
new IntersectionObserver(entries=>{
 const rect=entries[0].boundingClientRect;
 document.querySelector('header').classList.toggle('mini',rect.bottom<=63);
 updateMini();
},{rootMargin:'-62px 0px 0px 0px',threshold:[0,.01]}).observe(canvas);
$('mini').onclick=()=>{$('stage').scrollIntoView({block:'center'});};
state=fresh(null,templates[0][2],templates[0][3]);syncUI();fit();template(0,true);
Promise.allSettled([document.fonts.load('48px Anton'),document.fonts.load('bold 48px DM')]).then(()=>{draw();document.querySelectorAll('textarea').forEach(grow)});
