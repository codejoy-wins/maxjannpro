/* Progressive enhancements only. The YouTube player is opt-in. No saved input. */
(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const on = (el,event,callback) => el.addEventListener(event,callback);
  const icon = (el,name) => el.querySelector('use').setAttribute('href','#'+name);
  const announce = message => {one('#announcement').textContent=message};
  const menu = one('#nav'), menuButton = one('#nav-toggle');
  function openMenu(show){
    menu.classList.toggle('open',show);
    menuButton.setAttribute('aria-expanded',String(show));
    menuButton.setAttribute('aria-label',show?'Close navigation':'Open navigation');
    icon(menuButton,show?'close':'menu');
  }
  on(menuButton,'click',()=>openMenu(!menu.classList.contains('open')));
  on(document,'click',e=>{if(!menuButton.contains(e.target)) openMenu(false)});
  on(document,'keydown',e=>{
    if(e.key==='Escape' && menu.classList.contains('open')) {e.preventDefault();openMenu(false);menuButton.focus()}
  });
  on(document,'focusin',e=>{if(!menu.contains(e.target)&&!menuButton.contains(e.target)) openMenu(false)});
  const links = all('#nav a');
  const navSections = links.map(a=>one(a.hash));
  let requested=false;
  function trackScroll(){
    requested=false;
    followCharter();
    const line=Math.min(225,window.innerHeight * .36);
    let index=0;
    navSections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)index=i});
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2)index=links.length-1;
    links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  function requestNav(){if(!requested){requested=true;requestAnimationFrame(trackScroll)}}
  on(window,'scroll',requestNav);on(window,'resize',requestNav);on(window,'pageshow',requestNav);
  on(menuButton,'keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openMenu(true);links[0].focus()}});
  // The menu precedes its toggle in DOM order. Move focus inside on keyboard activation.
  on(menuButton,'click',e=>{if(!e.detail && menu.classList.contains('open')) links[0].focus()});
  // Direct links into the founding draft open its native disclosure.
  const charter=one('#charter-book'), cover=one('.charter-cover');
  const tocLinks=all('.charter-index a[href^="#"]');
  const chapters=tocLinks.map(a=>document.getElementById(a.hash.slice(1)));
  const closeCharter=one('#charter-close'), printCharter=one('#charter-print');
  closeCharter.hidden=false;
  printCharter.hidden=false;
  on(printCharter,'click',()=>window.print());
  function jumpToCharter(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target || !(target===one('#charter') || target===one('#charter-contents') || chapters.includes(target)))return;
    charter.open=true;
    requestAnimationFrame(()=>{
      target.scrollIntoView({block:'start',behavior:'instant'});
      requestNav();
    });
  }
  on(window,'hashchange',jumpToCharter);
  for (const a of all('a[href="#charter"]'))on(a,'click',()=>{charter.open=true});
  on(closeCharter,'click',()=>{
    charter.open=false;
    cover.focus({preventScroll:true});
    cover.scrollIntoView({block:'start',behavior:'instant'});
  });
  on(charter,'toggle',()=>{
    if(!charter.open && (location.hash==='#charter' || location.hash==='#charter-contents' || chapters.some(a=>'#'+a.id===location.hash))){
      try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
    }
    requestNav();
  });
  let currentLeaf=-1;
  function followCharter(){
    if(!charter.open)return;
    const mark=Math.max(165,Math.min(275,innerHeight*.4));
    let active=0;
    chapters.forEach((s,i)=>{if(s.getBoundingClientRect().top<=mark)active=i});
    if(active===currentLeaf)return;
    currentLeaf=active;
    tocLinks.forEach((link,i)=>{
      if(i===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const toc=one('.charter-index'), link=tocLinks[active];
    if(toc.scrollHeight>toc.clientHeight){
      const pos=link.getBoundingClientRect().top-toc.getBoundingClientRect().top;
      if(pos<0 || pos+link.offsetHeight>toc.clientHeight-one(".charter-tools").offsetHeight)toc.scrollTop+=pos-48;
    }
  }
  jumpToCharter();

  const motion=one('#motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function motionState(paused) {
    document.body.classList.toggle('paused',paused);
    document.body.classList.toggle('opt-in',!paused);
    motion.title=paused?'Resume orbital motion':'Pause motion';
    motion.setAttribute('aria-label',motion.title);icon(motion,paused?'orbit-motion':'pause');
  }
  motionState(reduce.matches);
  on(motion,'click',()=>motionState(!document.body.classList.contains('paused')));
  if(reduce.addEventListener) on(reduce,'change',()=>motionState(reduce.matches));

  // The native disclosure works offline. Shared poem links open it for readers.
  const poetry = one('#cyber-poetry');
  function revealPoetry(){
    if(!['#cyber-poetry','#cyberpoetry','#synapse'].includes(location.hash))return;
    poetry.open=true;
    poetry.scrollIntoView({block:'start',behavior:'instant'});
  }
  revealPoetry();
  on(window,'hashchange',revealPoetry);
  on(poetry,'toggle',()=>{
    if(poetry.open){
      const y=poetry.getBoundingClientRect().top;
      if(y>innerHeight*.32)poetry.scrollIntoView({block:'start'});
    }
    requestNav();
  });

  // Lying · the crystal and the accessible ticket open the same performance.
  const hangar=one('#hangar'), stage=one('.stage'), jewel=one('.facet-hit');
  const ticket=one('#lying'), performancePanel=one('#lying-player'), screenBox=one('#film-screen');
  const bill=one('.playbill'), returnButton=one('#film-return'), filmNotes=one('#film-notes');
  const screenLink=one('#video-out'), screenStatus=one('#film-status');
  const still=()=>document.body.classList.contains('paused')||reduce.matches;
  let session=null, observer=null, apiJob=null, effect=0, bounce=0;
  const usual=[one('#hangar .controls'), one('#hangar .intro')];
  function accelerate(speed){
    for(const moon of all('.moon-blue,.moon-gold')){
      for(const a of moon.getAnimations?.()||[]){
        if(a.updatePlaybackRate)a.updatePlaybackRate(speed);
        else a.playbackRate=speed;
      }
    }
  }
  function charge(show){
    if(session)return;
    hangar.classList.toggle('charged',show);
    accelerate(show&&!still()?2.35:1);
  }
  for(const trigger of [ticket,jewel]){
    on(trigger,'pointerenter',e=>{if(e.pointerType!=='touch')charge(true)});
    on(trigger,'pointerleave',()=>charge(false));
    on(trigger,'click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){
        if(trigger===jewel)window.open(ticket.href,'_blank','noopener,noreferrer');
        return;
      }
      e.preventDefault(); startFilm();
    });
  }
  on(ticket,'focus',()=>{if(ticket.matches(':focus-visible'))charge(true)});
  on(ticket,'blur',()=>charge(false));
  // A faceted double pyramid. Project its rotating shards into the plane of the hangar.
  const surface=one('.prism-fx');
  function clearPrism(){
    cancelAnimationFrame(effect);clearTimeout(bounce);surface.hidden=true;
    hangar.classList.remove('reforming');accelerate(1);
  }
  function fracture(reverse){
    const ctx=surface.getContext('2d');
    if(!ctx||still())return;
    const room=hangar.getBoundingClientRect(), gem=stage.getBoundingClientRect();
    const x0=gem.left-room.left+gem.width*.707, y0=gem.top-room.top+gem.height*.346;
    const w=room.width,h=room.height, r=gem.width*.076, top=gem.height*.295, bottom=gem.height*.307;
    const dpr=Math.min(1.65,devicePixelRatio||1);
    surface.width=Math.ceil(w*dpr);surface.height=Math.ceil(h*dpr);surface.hidden=false;
    ctx.setTransform(dpr,0,0,dpr,x0*dpr,y0*dpr);
    const start=performance.now(),tau=2*Math.PI;
    let state=724;
    const random=()=>((state=state*16807%2147483647)/2147483647);
    const faces=[],dust=[];
    const peak=[0,-top,0], foot=[0,bottom,0];
    const belt=Array.from({length:12},(_,i)=>[r*Math.cos(i*tau/12),r*.17*Math.sin(i*tau/12),r*.53*Math.sin(i*tau/12)]);
    const mid=(a,b)=>a.map((v,i)=>(v+b[i])*.5);
    function makeFacet(a,b,c) {
      const center=a.map((v,i)=>(v+b[i]+c[i])/3);
      const points=[a,b,c].map(p=>p.map((v,i)=>v-center[i]));
      const direction=Math.atan2(center[1]*.59,center[0])+(random()-.5)*.85;
      const power=r*(1.4+random()*3.7);
      faces.push({center,points,vx:Math.cos(direction)*power*1.4,vy:Math.sin(direction)*power,
        vz:(random()-.5)*r*3, yaw:(random()-.5)*12, pitch:(random()-.5)*9, roll:(random()-.5)*6,
        tint:random()>.93?41:185+random()*58,light:random()*.5});
    }
    for(let i=0;i<belt.length;i++){
      const a=belt[i], b=belt[(i+1)%belt.length];
      for(const tip of [peak,foot]){
        const m=mid(a,tip),n=mid(b,tip);
        makeFacet(m,n,tip); makeFacet(m,b,n);makeFacet(a,b,m);
      }
    }
    for(let i=0;i<119;i++){
      const angle=tau*random(),v=(1+7*random())*r;
      dust.push({x:v*Math.cos(angle),y:v*Math.sin(angle)*.62,size:.48+random()*1.26,gold:random()<.19});
    }
    function drawFrame(now){
      const t=Math.min(1,(now-start)/(reverse?800:920));
      if(t>=1||still()){clearPrism();return}
      const f=reverse?1-t:t;
      const p=Math.max(0,(f-.205)/.795);
      const dist=1-Math.pow(1-p,2.32);
      const power=Math.min(1,f*5)*Math.pow(1-p,1.48);
      ctx.clearRect(-x0,-y0,w,h);
      const flare=Math.sin(Math.PI*Math.min(1,f*1.72));
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.8*flare;
      const glow=ctx.createRadialGradient(0,0,1,0,0,r*3);
      glow.addColorStop(0,'#e5fbff');glow.addColorStop(.24,'#2066bf');glow.addColorStop(1,'#06094000');
      ctx.fillStyle=glow;ctx.fillRect(-r*3,-r*3,r*6,r*6);
      ctx.globalCompositeOperation='source-over';
      ctx.lineWidth=.85;
      for(const face of faces){
        const a=face.yaw*p,b=face.pitch*p,c=face.roll*p;
        const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
        const [cx,cy,cz]=face.center;
        const shine=Math.abs(ca*cb)*.49+face.light;
        ctx.beginPath();
        for(const [x,y,z] of face.points){
          const xx=x*ca-z*sa, zz=x*sa+z*ca, yy=y*cb-zz*sb;
          const scale=1/(1-(cz+face.vz*dist+y*sb+zz*cb)/(8*r));
          ctx.lineTo((cx+face.vx*dist+xx*cc-yy*sc)*scale,(cy+face.vy*dist+xx*sc+yy*cc+r*1.55*p*p)*scale);
        }
        ctx.closePath();
        ctx.globalAlpha=power*.83;
        ctx.fillStyle='hsl('+face.tint+' 94% '+(27+shine*57)+'%)';
        ctx.fill();
        ctx.globalAlpha=power*(.45+shine*.55);ctx.strokeStyle='#dffbff';ctx.stroke();
      }
      ctx.globalCompositeOperation='lighter';
      for(const m of dust){
        ctx.globalAlpha=power;ctx.fillStyle=m.gold?'#ffcf78':'#a3efff';
        ctx.beginPath();ctx.arc(m.x*dist,m.y*dist+r*p*p,m.size,0,tau);ctx.fill();
      }
      ctx.globalAlpha=0.75*flare;
      ctx.save();ctx.scale(2.55,.045);ctx.fillStyle=glow;ctx.fillRect(-r*3,-r*3,r*6,r*6);ctx.restore();
      effect=requestAnimationFrame(drawFrame);
    }
    effect=requestAnimationFrame(drawFrame);
  }
  function status(text){
    screenStatus.hidden=!text;
    screenStatus.textContent=text;
  }
  function direct(message){
    const a=document.createElement('a');
    a.href=screenLink.href;a.target='_blank';a.rel='noopener noreferrer';
    a.textContent='Open Lying on YouTube ↗';
    screenBox.replaceChildren(a);status(message);
  }
  // Playback needs only the iframe. The optional API adds end-of-film and error events.
  function playerEvents(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(!apiJob)apiJob=new Promise(resolve=>{
      window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
      const tag=document.createElement('script');
      tag.src='https://www.youtube.com/iframe_api';
      tag.referrerPolicy='strict-origin-when-cross-origin';
      tag.onerror=()=>{apiJob=null;resolve(null)};
      document.head.appendChild(tag);
    });
    return apiJob;
  }
  function mountVideo(who){
    if(!/^https?:$/.test(location.protocol)){
      direct('This copy is open as a local file. Use the standalone preview for offline playback.');return;
    }
    const id=new URL(screenLink.href).searchParams.get('v');
    const url=new URL('https://www.youtube-nocookie.com/embed/'+id);
    url.search=new URLSearchParams({autoplay:1,playsinline:1,rel:0,enablejsapi:1,origin:location.origin}).toString();
    const frame=document.createElement('iframe');
    frame.id='lying-film';
    frame.title='Max Jann × Solas — Lying (Afterglow) · Official music video';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src=url.href;
    screenBox.replaceChildren(frame);
    const current=()=>session===who&&frame.isConnected;
    who.hint=setTimeout(()=>{if(current())status('If the player is unavailable, use Watch on YouTube.')},11000);
    playerEvents().then(yt=>{
      if(!yt?.Player||!current())return;
      observer=new yt.Player(frame,{host:url.origin,events:{
        onReady(){if(current()){clearTimeout(who.hint);status('')}},
        onStateChange(e){if(current()&&e.data===0)leaveFilm(true)},
        onError(){if(current()){clearTimeout(who.hint);status('YouTube couldn’t play this embed. Try Watch on YouTube.')}},
        onAutoplayBlocked(){if(current())status('Press play inside the video to begin.')}
      }});
    }).catch(()=>{}); // An extension may disable the API. Keep the player and the direct link.
  }
  // End of player adapter.
  function startFilm(){
    if(session)return;
    clearPrism();
    session={};
    const animate=!still()&&typeof performancePanel.animate==='function';
    if(hangar.getBoundingClientRect().top<one('.mast').offsetHeight-12)
      hangar.scrollIntoView({block:'start',behavior:'instant'});
    performancePanel.hidden=false;
    hangar.classList.remove('charged');
    hangar.classList.add('projecting');
    ticket.setAttribute('aria-expanded','true');
    hangar.setAttribute('aria-labelledby','film-title');
    for(const el of usual)el.inert=true;
    returnButton.focus({preventScroll:true});
    if(animate){
      accelerate(13);fracture(false);
      performancePanel.animate([{opacity:0,transform:'scale(.96)'},{opacity:0,offset:.28},{opacity:1,transform:'scale(1)'}],
        {duration:785,easing:'cubic-bezier(.32,.08,.22,1)'});
    }
    mountVideo(session);
    announce('Lying by Max Jann and Solas. Return to Hangar stops the film.');
  }
  function leaveFilm(ended=false,focus=true){
    if(!session)return;
    const atPlayer=hangar.contains(document.activeElement)||filmNotes.open;
    clearTimeout(session.hint);session=null;
    if(filmNotes.open&&!ended)filmNotes.close();
    const movie=one('#film-screen video');
    if(movie){movie.pause();movie.removeAttribute('src');movie.load()}
    try{observer?.destroy()}catch{}
    observer=null;
    screenBox.replaceChildren();status('');
    performancePanel.getAnimations?.().forEach(a=>a.cancel());
    performancePanel.hidden=true;
    hangar.classList.remove('projecting');
    hangar.setAttribute('aria-labelledby','harbor-title');
    ticket.setAttribute('aria-expanded','false');
    for(const el of usual)el.inert=false;
    clearPrism();
    if(focus&&atPlayer&&!filmNotes.open)ticket.focus({preventScroll:true});
    hangar.classList.remove('charged');
    if(!still()){
      hangar.classList.add('reforming');
      fracture(true);
      bounce=setTimeout(clearPrism,910);
    }else accelerate(1);
    announce(ended?'Lying has ended. The crystal has returned.':'Back in the Hangar.');
  }
  on(returnButton,'click',()=>leaveFilm());
  on(screenLink,'click',()=>{
    const opened=session;
    setTimeout(()=>{if(session===opened)leaveFilm()},0);
  });
  on(one('#lyrics-open'),'click',()=>{filmNotes.showModal();one('.scroll-notes').scrollTop=0});
  on(filmNotes,'close',()=>{if(!session&&location.hash!=='#charter-iii')ticket.focus({preventScroll:true})});
  on(document,'keydown',e=>{
    if(!e.defaultPrevented&&e.key==='Escape'&&session&&!one('dialog[open]')&&!document.fullscreenElement){
      e.preventDefault();leaveFilm();
    }
  });
  on(window,'pagehide',()=>{if(session)leaveFilm(false,false)});
  for(const a of all('#nav a,.logo[href="#top"],#film-notes a[href^="#"],.playbill a[href^="#"]')){
    on(a,'click',e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
        if(filmNotes.open)filmNotes.close();
        leaveFilm(false,false);
      }
    });
  }

  const brief=one('#brief'), packet=one('#packet'), topic=one('#focus');
  const plain=packet.textContent;
  const manual=one('#manual-info');
  let fileURL;
  const download=one('#download');
  function prepare(){
    const s=topic.selectedOptions[0];
    packet.textContent=plain;
    packet.scrollTop=0;manual.hidden=true;
    if(fileURL){URL.revokeObjectURL(fileURL);fileURL=null}
    download.href='handshake.md';
    download.download='handshake.md';
    if(s.value){
      download.download='handshake-'+s.value.toLowerCase().replaceAll(' ','-')+'.md';
      packet.textContent=plain.replace('\n## An invitation','\n## Start with '+s.value+'\n'+s.dataset.prompt+'\n\n## An invitation');
      fileURL=URL.createObjectURL(new Blob([packet.textContent],{type:'text/markdown;charset=utf-8'}));
      download.href=fileURL;
      packet.scrollTop=packet.scrollHeight;
    }
  }
  const resetCopy=button=>{
    button.classList.remove('copied');
    button.querySelector('span').textContent='Copy handshake';
    icon(button,'copy');
  };
  on(topic,'change',()=>{prepare();resetCopy(brief.querySelector('[data-copy]'))});
  on(brief,'close',()=>{topic.value='';prepare();resetCopy(brief.querySelector('[data-copy]'))});
  on(one('#preview'),'click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    if(brief.showModal){e.preventDefault();prepare();brief.showModal()}
  });
  function selectText() {
    if(!brief.open)brief.showModal();
    packet.focus();packet.scrollTop=0;
    const range=document.createRange(), sel=window.getSelection();
    range.selectNodeContents(packet);sel.removeAllRanges();sel.addRange(range);
  }
  const timers=new WeakMap();
  for(const btn of all('[data-copy]')) on(btn,'click',async()=>{
    let success=false;
    manual.hidden=true;
    if(!brief.open){topic.value='';prepare()}
    try {await navigator.clipboard.writeText(packet.textContent);success=true} catch {
      const opened=brief.open;
      selectText();
      try{success=document.execCommand('copy')}catch{}
      if(success){
        window.getSelection().removeAllRanges();
        if(!opened)brief.close();else btn.focus();
      } else {manual.hidden=false;announce(manual.textContent);return}
    }
    clearTimeout(timers.get(btn));btn.classList.add('copied');icon(btn,'tick');
    btn.querySelector('span').textContent='Copied!';
    announce('Handshake copied. Paste it into a new chat.');
    timers.set(btn,setTimeout(()=>{resetCopy(btn);announce('')},2700));
  });

  // The two physical wings can be inspected together in the second plate.
  const art=one('#art'), plate=one('#art-image');
  const arts=all('[data-view]');
  const titles=['Gem’s hangar','Cloudland, Awakened'];
  let slide=0;
  function displayArt(n){
    slide=n;
    plate.src=arts[n].href;
    plate.alt=n===0?'A violet jewel floats within an open hangar above the clouds.':one('.wings img').alt;
    one('#work-title').textContent=titles[n];
    one('#switch').textContent=titles[1-n]+' →';
  }
  for (const a of arts) on(a,'click',e=>{
    if(!art.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();displayArt(Number(a.dataset.view));art.showModal();
  });
  on(one('#switch'),'click',()=>displayArt(1-slide));
  on(art,'keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')displayArt(1-slide)});
  for(const d of all('dialog')){
    on(d.querySelector('.close'),'click',()=>d.close());
    on(d,'click',e=>{if(e.target===d)d.close()});
  }

  // Constellation. Only known, local entries can become a prime word.
  const sky=one('#sky'), lineLayer=one('#map-lines'), labelLayer=one('#map-words');
  const input=one('#query'), info=one('#result'), legend=one('#legend');
  const draw=(node,tag,props,content)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(props).forEach(([k,v])=>el.setAttribute(k,String(v)));
    if(content!==undefined)el.textContent=content;
    node.append(el);return el;
  };
  const starField=one('#stars');
  let seed=117;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<228;i++)draw(starField,'circle',{cx:rand()*600,cy:rand()*360,r:.25+rand()**4*1.2,fill:i%4?'#f5edff':'#b393ff',opacity:.18+rand()*.7});
  for(let i=0;i<3;i++) draw(starField,'ellipse',{cx:300,cy:171,rx:145+i*58,ry:80+i*31,transform:'rotate(-15 300 171)',fill:'none',stroke:'#ceb1ff',opacity:.12,'stroke-dasharray':i===1?'4 7':'none'});
  const sig=w=>[...w].sort().join('');
  const wordsByLength=new Map();
  function starMap(w,others,prime){
    const len=others.length;
    sky.classList.toggle('void',w==='void');
    lineLayer.replaceChildren();labelLayer.replaceChildren();
    const root={x:300,y:160};
    const points=others.map((word,i)=>{
      const a=len===1?0:(i/len)*2*Math.PI+(len===4?Math.PI/4:len===2?0:-Math.PI/2);
      return {word,x:300+Math.cos(a)*(len===4?246:203),y:158+Math.sin(a)*(len===4?161:122)}
    });
    if(len===1){root.x=165;root.y=195;points[0].x=431;points[0].y=118}
    const edge=(a,b,opacity)=>draw(lineLayer,'path',{d:'M'+a.x+' '+a.y+'L'+b.x+' '+b.y,class:'constellation',opacity});
    for(let i=0;i<len;i++){
      edge(points[i],root,1);
      for(let j=i+1;j<len;j++)edge(points[i],points[j],(j===i+1||j-i===len-1) ? .5 : .22);
    }
    const star=(p,name,major=false)=>{
      const g=draw(labelLayer,'g',{transform:'translate('+p.x+' '+p.y+')'});
      const r=major?(prime?68:37):21;
      draw(g,'circle',{r,fill:major&&w!=='void'?'url(#sun)':'url(#violet)'});
      draw(g,'use',{href:'#point',fill:major&&w!=='void'?'#fff1c4':'#f5ebff',transform:'scale('+(major?1.6:.95)+')'});
      const size=Math.min(major?39:len>6?21:26,(major?310:158)/(name.length*.54));
      draw(g,'text',{y:major?52:33,class:major?'main-word':'other-word','font-size':size},name);
    };
    points.forEach(p=>star(p,p.word));
    if(w)star(root,w,true);
    const description=w?(len?w+' connects to '+others.join(', '):w+' shines alone in this list.'):'Waiting for a word';
    sky.setAttribute('aria-label',description);
  }
  function setWord(){
    const w=input.value.trim().toLowerCase();
    const poem=one('#word-poem');
    poem.hidden=true;
    const reject=why=>{info.textContent=why;legend.textContent='Prime Words';starMap('',[],false)};
    if(!w)return reject('Enter a word to draw a constellation.');
    if(!/^[a-z]{2,20}$/.test(w))return reject('Use 2–20 English letters, without punctuation or spaces.');
    if(!wordsByLength.has(w.length)){
      const index=new Map();
      for(const token of gemLexicon.split(' ')){
        if(token.length!==w.length)continue;
        const k=sig(token);
        if(!index.has(k))index.set(k,[]);
        index.get(k).push(token);
      }
      wordsByLength.set(w.length,index);
    }
    const values=wordsByLength.get(w.length).get(sig(w))||[];
    const valid=values.includes(w);
    const siblings=values.filter(a=>a!==w);
    if(!valid&&!siblings.length)return reject('No match in this word list. Try a different word.');
    if(!valid){
      const suggestion=siblings.shift();
      starMap(suggestion,siblings,!siblings.length);
      legend.textContent='Rearranged letters';
      info.textContent='That spelling is outside this list. These letters form '+values.join(', ')+'.';return;
    }
    starMap(w,siblings,!siblings.length);
    if(w==='light'||w==='void'){
      poem.textContent=w==='void'?'“the dark void.”':'“I fear losing your guiding light.”';
      poem.setAttribute('href','#'+w);poem.hidden=false;
    }
    legend.textContent=siblings.length?siblings.length+(siblings.length===1?' anagram':' anagrams'):'Prime word';
    info.textContent=siblings.length?'Anagrams of '+w+' · '+siblings.join(', '):'“'+w+'” is prime in this list. It has no other anagram.';
  }
  on(input,'input',setWord);
  on(one('#reset-word'),'click',()=>{input.value='';setWord();input.focus()});
  for(const btn of all('.examples button'))on(btn,'click',()=>{input.value=btn.textContent;setWord()});
  function loadWords(){
    const script=document.createElement('script');
    script.src='assets/words.js';
    script.onload=()=>{if(typeof gemLexicon==='string'){one('.word-controls').hidden=false;setWord()}};
    script.onerror=()=>{info.textContent='The local word list did not load. Try Max’s Prime Word Finder below.'};
    document.head.append(script);
  }
  starMap('listen',['enlist','inlets','silent','tinsel'],false);
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();loadWords()}},{rootMargin:'400px'});
    obs.observe(one('#prime-words'));
  }else loadWords();
  document.documentElement.classList.add('enhanced');
  requestNav();
})();
