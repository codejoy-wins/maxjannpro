// Cyberalbum • optional, independent observer. Never writes to audio or the queue.
(() => {
'use strict';
try {
 const configURL=new URL('listener-config.json',document.currentScript.src);
 const audio=document.querySelector('#audio'), songs=window.CYBERALBUM;
 if(!audio||!Array.isArray(songs)||document.querySelector('#ca-choice'))return;
 const live=location.protocol==='https:' && ['maxjann.com','www.maxjann.com'].includes(location.hostname);
 const settings=live?fetch(configURL,{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null):null;
 const pref='ca.listen.v1', idKey='ca.device.v1', owner='excluded';
 const read=()=>{try{return localStorage.getItem(pref)}catch{return null}};
 const hashOwner=location.hash==='#exclude-me';
 const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 let session=false, current=null, previous=null, nextMode='manual', device='';
 function forget(choice){
   session=false;current=null;device='';
   localStorage.setItem(pref,choice);localStorage.removeItem(idKey);
 }
 if(hashOwner)forget(owner);
 if(!live&&!hashOwner&&read()!==owner)return;
 const box=document.createElement('div');box.id='ca-choice';
 box.style.cssText='font:14px/1.5 system-ui;color:#ffe3a8;background:#141414;border:1px solid #59472b;border-radius:14px;padding:12px 16px;margin:12px auto;max-width:900px';
 document.querySelector('#deck').before(box);
 function draw(){
   box.replaceChildren();
   const p=read(),excluded=p===owner;
   const msg=excluded?'Excluded · This browser sends no Cyberalbum listening stats.':blocked?'Listening stats off · Browser privacy preference.':
   p==='yes'?'Optional listening stats on · PostHog US':p==='no'?'Listening stats off':
   'Share optional listening stats? A random browser ID, plays, listening time and player choices go to PostHog US. Your browser connects directly. You can turn this off here anytime.';
   box.append(document.createTextNode(msg+' '));
   if(blocked&&!excluded)return;
   for(const [label,val] of excluded?[['Reset to off','no']]:p==='yes'?[['Turn off','no']]:p==='no'?[['Review choice','ask']]:[['Allow','yes'],['No thanks','no']]){
     const b=document.createElement('button');b.type='button';b.textContent=label;
     b.style.cssText='font:inherit;color:#ffdf99;background:#272318;margin:4px;border:1px solid #927649;padding:5px 12px;border-radius:16px;cursor:pointer';
     b.onclick=()=>{try{if(val==='yes'&&read()===owner)return draw();forget(val);draw()}catch{box.textContent='Storage unavailable · Listening stats off'}};
     box.append(b);
   }
 }
 draw();
 window.addEventListener('storage',e=>{if(!e.key||e.key===pref){current=null;session=false;draw()}});
 window.addEventListener('hashchange',()=>{if(location.hash==='#exclude-me'){forget(owner);draw()}});
 if(!live||blocked)return;
 const ok=()=>session&&read()==='yes'&&location.hash!=='#exclude-me';
 const intent=e=>{
   if(!e.isTrusted||read()!=='yes')return;
   const btn=e.target.closest('button');
   if(e.type==='keydown'?!(e.code==='Space'&&e.target===document.body):!btn?.matches('.play,.song,.stamp,[data-step],[data-side],#cue,#flip'))return;
   session=true;
   nextMode=btn?.matches('[data-side],#flip')?'switch':'manual';
 };
 document.addEventListener('click',intent,true);document.addEventListener('keydown',intent,true);
 function send(){
   if(!current||!ok()||!current.started)return;
   try{
     device=localStorage.getItem(idKey)||crypto.randomUUID();
     localStorage.setItem(idKey,device);
     const p=current;
     const props={$process_person_profile:false,track:p.track,song:songs[p.track-1].title,edition:p.edition,play_id:p.id,mode:p.mode,
       seconds:Math.floor(p.total),complete:p.complete?1:0,cycle:p.cycle};
     const who=device;
     settings.then(config=>{
     if(!config||!ok()||who!==device||!/^phc_[a-zA-Z0-9_-]{16,}$/.test(config.token)||!/^https:\/\/us[.]i[.]posthog[.]com$/.test(config.host))return;
     return fetch(config.host+'/i/v0/e/',{method:'POST',body:JSON.stringify({api_key:config.token,event:'cyber_listen_v1',distinct_id:device,properties:props}),
       headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});}).catch(()=>{});
   }catch{}
 }
 function reset(){previous=null}
 function flush(){if(current&&current.total>=1)send();reset()}
 function start(){
   reset();if(!ok())return;
   const src=audio.currentSrc||audio.src;
   if(current?.src===src)return;
   flush();current=null;
   const file=decodeURIComponent(new URL(src).pathname.split('/').pop());
   const index=songs.findIndex(s=>['original','afterglow'].some(k=>s[k]?.file===file));
   if(index<0)return;
   const edition=songs[index].original.file===file?'original':'afterglow';
   const pressed=id=>document.getElementById(id)?.getAttribute('aria-pressed')==='true';
   current={src,track:index+1,edition,id:crypto.randomUUID(),mode:nextMode,total:0,started:true,
     complete:false,sections:[],checkpoint:30,cycle:pressed('reverse')?'reverse':pressed('loop')?'forward':'off'};
   nextMode='manual';send();
 }
 function sample(){
   if(!ok()||audio.paused||audio.muted||audio.volume<=0||audio.seeking||audio.readyState<2||audio.playbackRate!==1)return reset();
   if(!current||current.src!==audio.currentSrc)start();
   if(!current)return;
   const t=audio.currentTime,now=performance.now(),last=previous;previous=[t,now];
   if(!last)return;
   const delta=t-last[0],wall=(now-last[1])/1000;
   if(delta<=0||delta>wall+0.4||delta>15)return;
   const p=current;p.total+=delta;
   let ranges=p.sections.concat([[last[0],t]]).sort((a,b)=>a[0]-b[0]);p.sections=[];
   for(const r of ranges){
     const tail=p.sections.at(-1);if(tail&&tail[1]>=r[0])tail[1]=Math.max(tail[1],r[1]);else p.sections.push(r);
   }
   const done=!p.complete&&audio.duration>0&&p.sections.reduce((s,[a,b])=>s+b-a,0)>=audio.duration*.9;
   if(done)p.complete=true;
   if(done||p.total>=p.checkpoint){send();p.checkpoint=(Math.floor(p.total/30)+1)*30}
 }
 for(const [event,fn] of Object.entries({playing:start,timeupdate:sample,seeking:reset,waiting:reset,volumechange:reset,ratechange:reset,pause:flush,
   emptied:()=>{flush();current=null},ended:()=>{flush();current=null;nextMode='auto'}}))audio.addEventListener(event,fn,true);
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
}catch{/* Unavailable storage or incompatible player. Music remains independent. */}
})();
