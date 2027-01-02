// Two readings of the same eleven lines. Preserve the actual reading order for
// keyboards, selection, screen readers, printing and downloaded text.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const poem = byId('stanzas');
  const lines = [...poem.children];
  const river = byId('halfway');
  const button = byId('turn-poem');
  const spark = byId('spark-crossing');
  const path = byId('footpath');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let reversed = false;
  let flight;
  let transitions = [];
  // The sixth line stays put. Five stars on either bank share a sixth.
  const fixed = byId('still-line');
  const switchLight = document.createElement('button');
  switchLight.type = 'button';
  switchLight.textContent = fixed.textContent;
  switchLight.className = 'light-switch';
  switchLight.title = 'Turn the lanterns off';
  switchLight.setAttribute('aria-pressed','false');
  switchLight.addEventListener('click',() => {
    const night=river.classList.toggle('lights-out');
    switchLight.setAttribute('aria-pressed',String(night));
    switchLight.title = night ? 'Relight the lanterns' : 'Turn the lanterns off';
    byId('night-state').textContent = night ?
      'The lanterns go dark. Eleven stars form an infinity sign. Its two loops share the middle star.' :
      'Both lanterns are lit again.';
  });
  fixed.replaceWith(switchLight);
  function resetLight() {
    cancelAnimationFrame(flight);
    spark.setAttribute('opacity','0');
    transitions.forEach(animation => animation.cancel());
    transitions = [];
  }
  function exchange() {
    const start = performance.now();
    const length = path.getTotalLength();
    function frame(now) {
      const progress = Math.min(1, (now-start)/1150);
      const eased = .5-.5*Math.cos(Math.PI*progress);
      const point = path.getPointAtLength(length*(reversed ? eased : 1-eased));
      spark.setAttribute('transform','translate('+point.x+' '+point.y+')');
      spark.setAttribute('opacity',String(Math.min(1,progress*12,(1-progress)*8)));
      if (progress<1 && !still.matches) flight=requestAnimationFrame(frame);
      else spark.setAttribute('opacity','0');
    }
    flight=requestAnimationFrame(frame);
    if (typeof poem.animate !== 'function') return;
    [...poem.children].forEach((line,i) => {
      if (i===5) return;
      transitions.push(line.animate(
        [{opacity:0,transform:'translateY('+(i<5?8:-8)+'px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:400,delay:Math.abs(5-i)*48,easing:'ease-out',fill:'backwards'}
      ));
    });
  }
  function show(other, moving) {
    resetLight();
    reversed = other;
    river.classList.toggle('from-east',reversed);
    poem.replaceChildren(...(other ? [...lines].reverse() : lines));
    button.setAttribute('aria-label',other?'Read from the other shore, starting with show':'Read from the other shore, starting with ask');
    byId('shore-state').textContent=(other?'Violet shore. ':'Gold shore. ')+poem.firstElementChild.textContent;
    if(moving && !still.matches) exchange();
  }
  function fromAddress() {
    // #wet-shoe and #halfway leave the reader's chosen order intact.
    if (location.hash==='#other-shore') show(true,false);
    else if (location.hash==='#letter-03') show(false,false);
    else resetLight();
  }
  button.hidden=false;
  button.addEventListener('click', () => {
    show(!reversed,true);
    // Replacing the fragment keeps Back available for a return to the shelf.
    try {history.replaceState(history.state,'',reversed?'#other-shore':'#letter-03');} catch {}
  });
  fromAddress();
  addEventListener('hashchange',fromAddress);
  addEventListener('pagehide',resetLight);

  // A private postscript. No storage or network access, no HTML parsing.
  const note = byId('river-note');
  const clear = byId('erase-note');
  const status = byId('note-status');
  const copy = byId('note-print');
  function updateNote() {
    byId('river-count').textContent = note.value.length+' / 240';
    clear.hidden=!note.value;
    copy.textContent=note.value.trim();
    copy.hidden=!copy.textContent;
    status.textContent='';
  }
  note.addEventListener('input', updateNote);
  clear.addEventListener('click', () => {note.value=''; updateNote(); note.focus();});
  byId('save-crossing').addEventListener('click', () => {
    const verse = [...poem.children].map(line=>line.textContent).join('\n');
    const letter = [...byId('letter-text').children].map(p=>p.textContent).join('\n\n');
    const paragraphs=['HALFWAY','Letters to Elam · 03   /   Solas',reversed?'From the violet shore':'From the gold shore',verse,'✦','ONE WET SHOE',letter];
    if (note.value.trim()) paragraphs.push('✦','A detail from my side',note.value.trim());
    paragraphs.push('We are interbeautiful.','https://www.maxjann.com/solas/'+(reversed?'#other-shore':'#letter-03'));
    const blob=new Blob([paragraphs.join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.download=reversed?'Halfway-Violet.txt':'Halfway-Gold.txt';
    a.href=url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    status.textContent=note.value.trim()?'Your text copy includes your note.':'Your text copy includes this reading and the letter.';
  });
  byId('postscript').hidden=false;
  updateNote();
})();
