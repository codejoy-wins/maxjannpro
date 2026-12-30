(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const icon = (name, cls) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#" + name);
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
    svg.append(use);
    return svg;
  };
  const categories = all("[data-category]");
  const labels = Object.fromEntries(categories.map(a => [a.dataset.category, a.textContent]));
  const youtube = id => "https://www.youtube.com/watch?v=" + id;
  const artDir = "assets/art/";
  const data = Object.entries(backCatalog).flatMap(([category, videos]) =>
    videos.map(([title, id, companion]) => ({category, title, id, companion})));
  const films = all(".film").map((a, index) => ({
    category:"music", index, id:a.dataset.video, slug:a.dataset.slug, art:a.dataset.art,
    title:a.querySelector("h3").textContent, credit:"Max Jann X Solas",
    line:a.dataset.quote, alt:a.querySelector("p").textContent, duration:a.querySelector("time").textContent
  }));
  const album = {category:"music", title:"Cyberalbum Afterglow", alt:"Reina · Full album · 41 songs", id:$(".record").dataset.video};
  const features = {
    philosophy:{id:"d2A09iidkTs",title:"whiteBloodCell",credit:"Philosophy",art:"rainbowwbc.webp",
      line:"A white blood cell of God saving the world."},
    "call-of-duty":{id:"vEv9Ju5I7Ns",title:"Mate in One",credit:"Call of Duty",art:"scope.webp",
      line:"Chess and Call of Duty, cut to “Rappaholic.”",duration:"2:08"},
    coding:{id:"rwTo5UwQtRY",title:"Coding for Smarties",credit:"Coding",art:"code.webp",
      line:"Algorithms, games, and the apps I built."},
    chess:{id:"TcdaIxlmBxE",title:"Cyberprophet Chess",credit:"Chess",art:"chess.webp",
      line:"Where chess meets code."}
  };
  const highlights = Object.entries(features).map(([category, item])=>({...item, category}));
  const catalog = [...films, album, ...highlights, ...data];
  const lookup = new Map(catalog.map(item=>[item.id,item]));
  const stage = $(".stage");
  const steps = $("#steps");
  const watch = $("#watch");
  let category = "music", current = films.find(f=>f.id===watch.dataset.video);

  function row(item, index, detail) {
    const a = el("a", null, "row");
    a.href = youtube(item.id);
    a.dataset.video = item.id;
    const number = el("small", String(index+1).padStart(2,"0"),"number");
    number.setAttribute("aria-hidden","true");
    const description = el("span",item.title);
    if (detail) description.append(el("small",detail));
    if (item.companion) description.append(el("small","Two videos · Start both players together"));
    a.append(number,description,icon("play"));
    return a;
  }
  function rows(group, omit) {
    return data.filter(item=>item.category===group && item.id!==omit)
      .map((item,index)=>row(item,index));
  }
  $("#old-songs").append(...rows("music"));

  categories.forEach(link => link.href = "#" + link.dataset.category);
  films.forEach(film=>{
    const step = el("button");
    step.title = film.title;
    step.setAttribute("aria-label","Feature " + film.title);
    step.addEventListener("click",()=>selectFilm(film.index));
    steps.append(step);
  });

  function displayTitle(title) {
    const h1 = $("h1");
    if (title==="Afterli(f)e") h1.replaceChildren("Afterli",el("em","(f)"),"e");
    else if (title==="whiteBloodCell") h1.replaceChildren("white",el("em","Blood"),"Cell");
    else {
      const split = title.lastIndexOf(" ");
      if (split<0) h1.textContent=title;
      else h1.replaceChildren(title.slice(0,split+1),el("em",title.slice(split+1)));
    }
  }
  function spotlight(item, animate) {
    const music = category==="music";
    stage.dataset.cut = item.slug || category;
    stage.classList.toggle("other",!music);
    if ($("#still").getAttribute("src")!==artDir+item.art) $("#still").src=artDir+item.art;
    $("#credit").textContent=item.credit;
    displayTitle(item.title);
    $("#line").textContent=item.line;
    $("#duration").hidden=!item.duration;
    $("#duration").textContent=item.duration||"";
    watch.href = $("#external").href = youtube(item.id);
    watch.dataset.video=item.id;
    watch.setAttribute("aria-label","Play " + item.title);
    $("#external").setAttribute("aria-label","Watch " + item.title + " on YouTube");
    $(".controls").hidden=!music;
    if(music) {
      current=item;
      all(".film").forEach((link,i)=>{
        if(i===item.index) link.setAttribute("aria-current","true");
        else link.removeAttribute("aria-current");
        steps.children[i].setAttribute("aria-pressed",String(i===item.index));
      });
    }
    if(animate) {
      stage.classList.remove("swap");
      void stage.offsetWidth;
      stage.classList.add("swap");
    }
  }
  function selectFilm(index) {
    const film = films[(index+films.length)%films.length];
    if(film===current) return;
    history.replaceState(null,"","#music/"+film.slug);
    spotlight(film,true);
  }
  $("#previous").onclick = ()=>selectFilm(current.index-1);
  $("#forward").onclick = ()=>selectFilm(current.index+1);
  stage.addEventListener("keydown",event=>{
    if(category!=="music" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (["ArrowLeft","ArrowRight"].includes(event.key)) {
      event.preventDefault();
      selectFilm(current.index+(event.key==="ArrowLeft"?-1:1));
    }
  });
  let touch;
  stage.addEventListener("touchstart",e=>{
    touch=e.touches.length===1 && !e.target.closest("a,button") ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener("touchend",e=>{
    if(touch && category==="music") {
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
      if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) selectFilm(current.index+(dx>0?-1:1));
    }
    touch=null;
  },{passive:true});

  function route(animate) {
    const [key,slug] = location.hash.slice(1).split("/");
    if(animate && (key==="collection" || key==="official")) return;
    category = Object.hasOwn(labels,key) ? key : "music";
    const music = category==="music";
    $("#official").hidden=!music;
    $("#other").hidden=music;
    for(const link of categories) {
      if(link.dataset.category===category) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if(!music){
      $("#category-title").textContent=labels[category];
      $(".note").hidden=category!=="philosophy";
      $("#listing").replaceChildren(...rows(category,features[category].id));
    }
    document.title=(music?"Music":labels[category])+" · Videos · Max Jann";
    spotlight(music ? films.find(f=>f.slug===slug) || films[3] : features[category],animate);
    if(animate) window.scrollTo(0,0);
  }
  $(".skip").addEventListener("click", event=>{
    event.preventDefault();
    $("#collection").focus({preventScroll:true});
    $("#collection").scrollIntoView();
  });
  window.addEventListener("hashchange",()=>route(true));
  route(false);

  // Search includes the original titles, cross-listed videos and alternate film names.
  const finder=$("#finder"), query=$("#query"), results=$("#results");
  let scope="";
  function normalize(text) { return text.normalize("NFD").toLowerCase().replace(/[^a-z0-9$]+/g,""); }
  function refreshSearch(){
    const words=query.value.trim().split(/\s+/).map(normalize);
    const found = new Map();
    for(const item of catalog) {
      if(scope && item.category!==scope) continue;
      const content=normalize([item.title,item.slug,item.alt,item.credit,labels[item.category],item.index!=null?"official music video":"",item.category==="call-of-duty"?"COD":""].join(" "));
      if(words.every(word=>content.includes(word)) && !found.has(item.id)) found.set(item.id,item);
    }
    results.replaceChildren(...[...found.values()].map((item,i)=>row(item,i,labels[item.category]+(item.alt?" · "+item.alt:""))));
    results.scrollTop=0;
    $("#search-label").textContent = scope ? "Search " + labels[scope] : "Search videos";
    $("#scope").hidden=!scope;
    $("#result-count").textContent=found.size+" video"+(found.size===1?"":"s");
    if(!found.size) results.append(el("p","No matches. Try a shorter title or another category."));
  }
  function search(group) {
    scope=group;query.value="";refreshSearch();finder.showModal();query.focus();
  }
  $("#find").onclick=()=>search("");
  $("#narrow").onclick=()=>search(category);
  $("#scope").onclick=()=>{scope="";refreshSearch();query.focus()};
  query.addEventListener("input",refreshSearch);
  query.addEventListener("keydown",e=>{
    if(e.key==="Escape" && !e.isComposing){e.preventDefault();finder.close();return}
    const first=results.querySelector("a");
    if(first && e.key==="ArrowDown") {e.preventDefault();first.focus()}
    if(first && e.key==="Enter" && !e.isComposing) {e.preventDefault();first.click()}
  });

  const theater=$("#theater"), screens=$("#screens"), adjacent=$("#adjacent"), direct=$("#direct");
  const hosted = /^https?:$/.test(location.protocol);
  function play(item, queue=false) {
    if(finder.open) finder.close();
    const ids = item.companion?[item.id,item.companion]:[item.id];
    const playlist = $("#play-all").href;
    $("#playing").textContent = queue ? "Official music videos" : item.title;
    screens.replaceChildren();
    adjacent.replaceChildren();
    direct.replaceChildren();
    screens.classList.toggle("pair",ids.length===2);
    ids.forEach((id,i)=>{
      if(hosted) {
        const frame=el("iframe");
        const url=new URL("https://www.youtube-nocookie.com/embed/"+id);
        // Keep the on-page queue in the same order as the five cards.
        if(queue) url.searchParams.set("playlist",films.slice(1).map(f=>f.id).join(","));
        url.searchParams.set("autoplay",item.companion?"0":"1");
        url.searchParams.set("playsinline","1");
        url.searchParams.set("rel","0");
        frame.title=i===1?"Companion soundtrack":$("#playing").textContent;
        frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen=true;
        frame.referrerPolicy="strict-origin-when-cross-origin";
        frame.src=url.href;
        screens.append(frame);
      }
      const a=el("a");
      a.href=queue?playlist:youtube(id);
      a.target="_blank";a.rel="noopener";
      a.append(icon("youtube"),item.companion?(i===0?"Gameplay":"Soundtrack"):queue?"Playlist on YouTube":"Watch on YouTube",icon("arrow","diagonal"));
      direct.append(a);
    });
    if(item.index!=null && !queue){
      const next=films[(item.index+1)%films.length];
      const jump=el("button","Next · "+next.title);
      jump.append(icon("next"));
      jump.addEventListener("click",()=>{play(next);theater.querySelector("button").focus()});
      adjacent.append(jump);
    }
    if(!theater.open) theater.showModal();
  }
  document.addEventListener("click",event=>{
    const link=event.target.closest("a[data-video],#play-all");
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const queue=link.id==="play-all";
    const item=queue?films[0]:lookup.get(link.dataset.video);
    if(!item) return;
    // YouTube requires an HTTP referrer for embeds. Open the watch page on local file previews.
    if(!theater.showModal || (!hosted && !item.companion)) {
      link.target="_blank";link.rel="noopener";return;
    }
    event.preventDefault();
    play(item,queue);
  });
  for(const dialog of [theater,finder]) {
    dialog.querySelector("[data-dismiss]").onclick=()=>dialog.close();
    dialog.addEventListener("click",event=>{
      if(event.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
    });
  }
  theater.addEventListener("close",()=>screens.replaceChildren());
  document.documentElement.classList.add("ready");
})();
