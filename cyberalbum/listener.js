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
 // Reuse the original browser preference, including the owner's exclusion.
 const guide=document.querySelector('dialog[aria-labelledby="about"]');
 const deck=document.querySelector('#deck');
 if(!guide||!deck)return;
 let excludedHere=false, unavailable=false, interacted=false;
 function exclude(){
   excludedHere=true;
   try{forget(owner)}catch{unavailable=true}
 }
 if(hashOwner)exclude();
 const el=(tag,txt='')=>{const node=document.createElement(tag);node.textContent=txt;return node};
 const box=el('div'), panel=el('section'), heading=el('h4','Listening stats');
 box.id='ca-choice';box.hidden=true;box.setAttribute('role','group');
 box.setAttribute('aria-label','Optional listening stats');
 panel.id='ca-preferences';heading.id='ca-heading';heading.tabIndex=-1;
 panel.setAttribute('aria-labelledby',heading.id);
 const style=el('style',`
 #ca-choice,#ca-preferences .ca-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}
 #ca-choice[hidden]{display:none!important}
 #ca-choice{margin:14px auto 0;justify-content:center;color:#bdc6c5;font-size:14px;line-height:1.4}
 #ca-choice .ca-row{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:8px}
 #ca-choice button,#ca-preferences button{float:none;width:auto;height:auto;min-height:34px;padding:5px 12px;font:600 13px Space,sans-serif;border:1px solid #655537;border-radius:18px;color:#ffda94}
 #ca-choice button:hover,#ca-preferences button:hover{background:#322816;border-color:var(--gold)}
 #ca-choice .ca-details{color:#bdc6c5;border:0;padding:5px;font-weight:400}
 #ca-preferences{margin:20px 0;border-top:1px solid var(--edge);scroll-margin:24px}
 #ca-preferences .ca-row{margin-top:10px}
 #ca-preferences p{font-size:14px}
 #ca-preferences .ca-state{color:var(--ice);font-weight:600}
 @media(max-width:740px){#ca-choice{text-align:center;gap:2px}#ca-choice button,#ca-preferences button{min-height:40px}}
 `);
 document.head.append(style);
 deck.after(box);
 const credits=guide.querySelector('.credits');
 if(credits)credits.before(panel);else guide.append(panel);
 function button(label,fn){
   const b=el('button',label);b.type='button';b.onclick=fn;return b;
 }
 const isOwner=()=>excludedHere||read()===owner;
 function choose(value){
   if(isOwner()||blocked||unavailable)return;
   try{
     forget(value);previous=null;
     if(value==='yes'&&interacted&&!audio.paused)session=true;
   }catch{unavailable=true;session=false}
   draw();
   if(guide.open)heading.focus({preventScroll:true});
 }
 function choices(row){
   row.append(button('Allow stats',()=>choose('yes')),button('No thanks',()=>choose('no')));
 }
 function draw(){
   const state=read(),excluded=isOwner(),row=el('div');
   row.className='ca-row';
   box.hidden=true;box.replaceChildren();panel.replaceChildren(heading);
   let msg;
   if(excluded)msg=unavailable?'Excluded for this visit. Storage is unavailable.':'Excluded · No listening stats are sent from this browser.';
   else if(blocked)msg='Off · Your browser privacy preference is active.';
   else if(unavailable)msg='Off · This browser could not save your choice.';
   else if(!live)msg='Off · Preview mode.';
   else if(state==='yes'){
     msg='On · Sharing listening stats on this browser.';
     row.append(button('Turn off',()=>choose('no')));
   }else if(state==='no'){
     msg='Off · No listening stats are shared.';
     row.append(button('Allow stats',()=>choose('yes')));
   }else{
     msg='Off until you allow sharing.';
     choices(row);
     const actions=el('div');actions.className='ca-row';choices(actions);
     const details=button('Details',()=>{
       if(!guide.open)guide.showModal();
       heading.focus();panel.scrollIntoView({block:'nearest'});
     });
     details.className='ca-details';details.setAttribute('aria-haspopup','dialog');
     actions.append(details);
     box.append(el('span','Help Max see which songs people love?'),actions);
     box.hidden=false;
   }
   const status=el('p',msg);status.className='ca-state';status.setAttribute('role','status');
   panel.append(status);
   if(!excluded&&!blocked&&!unavailable&&live){
     panel.append(el('p','If you allow stats, this browser saves a random ID and sends it with plays, listening time, release link clicks and player choices to PostHog in the US. PostHog receives your IP address when you connect. Turn sharing off here anytime to stop future reports and clear the ID.'),row);
   }
 }
 draw();
 window.addEventListener('storage',e=>{
   if(!e.key||e.key===pref){current=null;previous=null;session=false;device='';draw()}
 });
 window.addEventListener('hashchange',()=>{if(location.hash==='#exclude-me'){exclude();draw()}});
 if(!live||blocked||isOwner())return;
 const ok=()=>!excludedHere&&!unavailable&&session&&read()==='yes'&&location.hash!=='#exclude-me';
 function releaseClick(e){
   const link=e.target.closest?.('#ca-release a[data-store]');
   if(!e.isTrusted||!link?.dataset?.store||!live||blocked||unavailable||excludedHere||isOwner()||read()!=='yes')return;
   const properties={$process_person_profile:false,destination:link.dataset.store,phase:link.parentElement.dataset.phase};
   settings.then(config=>{
     if(!config||blocked||unavailable||excludedHere||isOwner()||read()!=='yes'||location.hash==='#exclude-me'||!/^phc_[a-zA-Z0-9_-]{16,}$/.test(config.token)||config.host!=='https://us.i.posthog.com')return;
     const id=localStorage.getItem(idKey)||crypto.randomUUID();
     localStorage.setItem(idKey,id);
     return fetch(config.host+'/i/v0/e/',{method:'POST',body:JSON.stringify({api_key:config.token,event:'cyber_release_click',distinct_id:id,properties}),headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});
   }).catch(()=>{});
 }
 const intent=e=>{
   if(e.type==="click")releaseClick(e);
   if(!e.isTrusted)return;
   const btn=e.target.closest('button');
   if(e.type==='keydown'?!(e.code==='Space'&&e.target===document.body):!btn?.matches('.play,.song,.stamp,[data-step],[data-side],#cue,#flip'))return;
   interacted=true;
   if(read()!=='yes'||isOwner())return;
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