/* All four plates are generated once, from local geometry. No input leaves the page. */
(() => {
  'use strict';
  const plates = [...document.querySelectorAll('.plate')];
  const passages = [...document.querySelectorAll('main > section')];
  const links = [...document.querySelectorAll('nav a')];
  const type = document.getElementById('type');
  type.hidden = false;
  type.addEventListener('click', () => {
    type.setAttribute('aria-pressed', String(document.body.classList.toggle('large')));
    update();
  });

  // The desktop reader holds the active plate beside the text.
  // On small screens each plate appears just above its passage instead.
  let current = -1, frame;
  function update() {
    frame = null;
    const line = Math.max(innerHeight * .46, 190);
    let next = 0;
    passages.forEach((s,i) => {
      if (s.getBoundingClientRect().top <= line) next = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) next = 3;
    if (next === current) return;
    current = next;
    links.forEach((link,i) => {
      if (i === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
      plates[i].classList.toggle('current',i === current);
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  for (const event of ['resize','scroll','pageshow']) window.addEventListener(event,schedule);
  document.addEventListener('toggle',schedule,true);
  document.fonts.ready.then(schedule);
  update();

  function illustrate(canvas, index) {
    const c = canvas.getContext('2d');
    if (!c) return;
    canvas.hidden = false;
    c.scale(2,2);
    c.translate(280,280);
    const tau = 2 * Math.PI, gold = '#ffdb9c', pearl = '#fff9eb';
    let seed = 117 + index;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    function line(points,color,width = 1) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    function disc(x,y,r,fill,stroke,width=1) {
      c.beginPath(); c.arc(x,y,r,0,tau);
      if (fill) { c.fillStyle=fill; c.fill(); }
      if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
    }
    function glow(x,y,r,color) {
      const g = c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color); g.addColorStop(1,'transparent');
      disc(x,y,r,g);
    }
    function star(x,y,r,color) {
      c.save();
      c.translate(x,y);
      glow(0,0,r*2.4,color+'45');
      c.beginPath(); c.moveTo(0,-r);
      for (let i=0;i<4;i++) {
        c.quadraticCurveTo(0,0,r,0);
        c.rotate(tau/4);
      }
      c.fillStyle=color; c.fill(); c.restore();
    }
    function dust(total) {
      for (let i=0; i<total; i++) {
        const x=rand()*550-275,y=rand()*550-275;
        c.globalAlpha=.18+.72*rand();
        disc(x,y,.35+rand()**5,rand()<.6?'#c8ccff':pearl);
      }
      c.globalAlpha=1;
    }

    glow(0,0,279,'#5736bd99');
    dust(340);
    disc(0,0,247,null,'#ead5ff36',.7);
    disc(0,0,227,null,'#e4c6ff59',.7);
    for (let i=0;i<120;i++) {
      c.rotate(tau/120);
      line([[0,235],[0,i%5?238:244]],i%5?'#ae9dcd77':'#ffdd99bc',.9);
    }
    for (let i=0;i<4;i++) {
      c.rotate(tau/4);
      disc(0,247,10,'#151024');
      star(0,247,12,gold);
    }
    c.save();
    disc(0,0,220,'#0d1026'); c.clip();
    glow(0,64,275,'#6743dc');
    glow(0,62,168,'#ed99d4');
    glow(0,64,98,'#ffdd98');
    dust(1180);
    star(-132,-109,6,pearl); star(113,-134,8,gold); star(164,-21,4,pearl);
    c.setLineDash([2,4]); line([[0,-220],[0,44]],'#f6edffa1'); c.setLineDash([]);

    if (index===0 || index===2) {
      // A crescent, etched without cutting through the surrounding sky.
      const y = index===0 ? -76 : -86;
      glow(0,y,112,'#ffd59364');
      disc(0,y,69,null,'#fff2cf55',.8);
      disc(0,y,51,null,'#ffe9be94',.7);
      c.save(); c.translate(0,y); c.rotate(-.65);
      c.beginPath(); c.arc(0,0,39,0,Math.PI);
      c.quadraticCurveTo(0,41,39,0); c.fillStyle=gold; c.fill(); c.restore();
      star(27,y-26,11,pearl);
      for(let n=0;n<3;n++) disc(0,y-84-13*n,2-n*.5,pearl);
    } else if (index===1) {
      // Two sources, one field.
      for(const side of [-1,1]) {
        const x=side*47;
        for(let i=1;i<=17;i++) disc(x,-39,i*9,null,side>0?'#9febff7d':'#ffe1ad77',.72);
        glow(x,-39,42,side>0?'#82eeffab':'#ffd692d4');
        star(x,-39,17,pearl);
      }
      line([[-47,-39],[-47,9],[0,39],[47,9],[47,-39]],pearl,1.8);
      line([[0,39],[0,102]],pearl,2);
    } else {
      // A beam travels through a triangular prism.
      const colors=['#ff9482','#ffc16f','#fdf09f','#96ffd0','#71dfff','#9496ff','#d898ff'];
      const prism=[[0,-143],[-82,0],[82,0],[0,-143]];
      line(prism,pearl,1.8); c.fillStyle='#eeedff22'; c.fill();
      line([[-232,-20],[-42,-70],[42,-70]],pearl,3);
      colors.forEach((color,i) => line([[42,-70],[240,-115+i*24]],color,2.6));
      glow(42,-70,60,'#c2fffeaa'); star(-42,-70,15,pearl); star(42,-70,19,pearl);
    }

    // Each successive contour is an occluding ridge.
    for (let j=0;j<37;j++) {
      const points=[];
      for (let x=-224;x<=224;x+=2) {
        const h=Math.abs(x)/220;
        const rise = h*(90-j*.72)*(1+.29*Math.sin(x*.071+j*.14)+.19*Math.cos(x*.12));
        const y=62+j*5-rise+Math.sin(x*.028+j*.24)*4+rand()*.75;
        points.push([x,y]);
      }
      line(points,j%6===0?'#c7b5ffad':'#9888ee78',.8);
      c.lineTo(224,225); c.lineTo(-224,225);
      c.fillStyle=j<7?'#4a3e81':j<16?'#23214d':'#111128';
      c.fill();
    }
    if (index===2) {
      // A single arch with a dark soffit and a gold rail.
      c.beginPath(); c.moveTo(-221,2); c.lineTo(221,2); c.lineTo(221,48);
      c.lineTo(100,80); c.bezierCurveTo(100,-5,-100,-5,-100,80);
      c.lineTo(-221,48); c.fillStyle='#111028'; c.fill();
      c.strokeStyle='#dac2ff'; c.lineWidth=1.4;c.stroke();
      line([[-220,-8],[220,-8]],gold,1.6);
      for(let x=-210;x<=210;x+=11) line([[x,2],[x,-8]],gold,.7);
      star(0,-9,13,pearl);
    }
    for (let i=0;i<200;i++) {
      const d=rand(), y=66+d*157;
      const x=(index===0 ? 52*d*Math.sin(d*6):0) + (rand()-.5)*(4+d*(index===0?23:64));
      c.globalAlpha=.2+.8*rand();
      line([[x,y],[x+1+rand()*10*d,y]],gold,1+rand()*.5);
    }
    c.globalAlpha=1;
    if (index===0) for(let i=0;i<5;i++) {
      const d=i*.213;
      star(52*d*Math.sin(d*6),66+d*157,3+d*9,pearl);
    }
    c.restore();
    disc(0,0,220,null,'#e8ceff93',1.2);
  }
  plates.forEach(illustrate);
  schedule();
})();
