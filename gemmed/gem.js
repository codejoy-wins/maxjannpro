/* Progressive enhancements only. No remote services, tracking or saved input. */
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
    if(e.key==='Escape' && menu.classList.contains('open')) {openMenu(false);menuButton.focus()}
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
    motion.title=paused?'Play motion':'Pause motion';
    motion.setAttribute('aria-label',motion.title);icon(motion,paused?'run':'pause');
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
