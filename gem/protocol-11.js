// Protocol 11 • identical interface and scoring on both pages.
// Nothing in this closure calls, patches or replaces protocol10().
(() => {
  'use strict';
  const root = document.getElementById('p11');
  if (!root) return;
  const byId = id => document.getElementById(id);
  const host = byId('protocol-11');
  if (host) {
    const openFromLink = () => {
      if (location.hash === '#protocol-11') host.open = true;
    };
    addEventListener('hashchange', openFromLink);
    document.querySelector('a[href="#protocol-11"]').addEventListener('click', () => {host.open = true;});
    openFromLink();
    if (!host.open) {
      // Protocol 10 incurs no generator, model, storage or form work until opened.
      const firstOpen = () => {
        if (!host.open) return;
        host.removeEventListener('toggle',firstOpen);
        mount();
      };
      host.addEventListener('toggle',firstOpen);
      return;
    }
  }
  mount();

  function mount() {
    // Static markup only. No user, storage, URL or computed value enters the template.
    const layout = document.createElement('template');
    layout.innerHTML = `
      <section class="workbench" aria-labelledby="p11-title">
        <div class="p11-heading">
          <h2 id="p11-title">Propose a Candidate</h2>
          <span class="seed">Seed 117</span>
        </div>
        <p>Test one strategy against nine controls on 8 quadratic and 12 new sine-wave tasks. Each control gets 250 steps per task.</p>
        <form id="p11-form" autocomplete="off">
          <div class="fields">
            <label>Degree<input type="number" id="p11-degree" min="1" max="8" step="1" required value="5"><small>1–8</small></label>
            <label>Learning rate<input type="number" id="p11-rate" min="0.001" max="0.1" step="any" required value="0.1"><small>0.001–0.1</small></label>
            <label>Steps<input type="number" id="p11-steps" min="1" max="1000" step="1" required value="250"><small>1–1,000</small></label>
            <label>Author tag <span>(optional)</span><input id="p11-label" type="text" placeholder="Visitor" maxlength="48" dir="auto"><small>Self-reported · 48 characters</small></label>
          </div>
          <div class="p11-actions">
            <button class="try" type="submit" id="p11-go">Compare all 10 <span aria-hidden="true">→</span></button>
            <button type="button" id="p11-example">Load Solas’s example</button>
            <button type="button" id="p11-copy">Copy proposal</button>
          </div>
        </form>
        <details class="exchange" id="p11-exchange">
          <summary>Paste a proposal from a human or AI</summary>
          <p>Paste one JSON object with three numbers and an optional tag. Review the settings, then run the comparison. Example from Solas</p>
          <code>{"degree":5,"rate":0.1,"steps":250,"label":"Solas"}</code>
          <label for="p11-json">Proposal JSON</label>
          <textarea rows="2" id="p11-json" spellcheck="false" autocomplete="off" maxlength="512"></textarea>
          <button type="button" id="p11-apply">Load into form</button>
        </details>
        <p class="p11-notice" role="status" id="p11-status"></p>
        <p class="p11-privacy" id="p11-privacy"></p>
      </section>
      <section id="p11-out" hidden aria-labelledby="p11-heading">
        <h2 id="p11-heading" tabindex="-1">Head to head</h2>
        <p id="p11-identity" dir="auto"></p>
        <p id="p11-insight"></p>
        <div id="p11-metrics"></div>
        <a id="p11-plot-link" href="#wave">See the two fits on each wave ↑</a>
        <p class="p11-explain">Lower mean squared error (MSE) is better. The control with the lowest validation error is the Protocol 10 selection. Sine scores never choose the winner.</p>
        <div id="p11-comparison"></div>
        <p class="p11-explain" id="p11-warning">These sine tasks are fresh to each fit. Once you tune a strategy using the displayed scores, a fair final test needs new data.</p>
      </section>
      <details class="lineage" id="p11-log">
        <summary>Commons Lineage Log</summary>
        <p>Nine original controls, one example from Solas and the last eight local trials. Choose a strategy below to load its settings into the form. Scores are computed here.</p>
        <div id="p11-history" aria-label="Trial history"></div>
        <button id="p11-clear" type="button" hidden>Clear local trials</button>
      </details>
      <details class="method">
        <summary>How the comparison works</summary>
        <p>Each fit starts from zero and uses 32 training points. Validation averages MSE over 32 other points on each quadratic task, starting at seed 117. The sine test averages MSE over 128 separate points on each fresh task, starting at seed 1000003. Both series advance by 7919.</p>
        <p>Protocol 11 reuses the browser experiment’s equations. A tenth strategy may change the degree, learning rate or step budget. The Python companion has its own generator and budget.</p>
        <p id="p11-method-plot">The figure shows one noiseless target and its 32 noisy training points. After a run, compare the validation-selected control and your candidate on each wave.</p>
        <p><a id="p11-source">Protocol 10 source</a> &nbsp; · &nbsp; <a id="p11-js">Protocol 11 JavaScript</a></p>
      </details>`;
    root.replaceChildren(layout.content);
    byId('p11-source').href = host ? '#source' : '../code.html#source';
    byId('p11-js').href = host ? 'gem/protocol-11.js' : 'protocol-11.js';
    byId('p11-method-plot').hidden = !!host;
    byId('p11-plot-link').hidden = !!host;
    const form = byId('p11-form'), go = byId('p11-go'), log = byId('p11-log');
    const notice = message => {byId('p11-status').textContent = message;};
    const make = (tag, text, cls) => {
      const el = document.createElement(tag);
      if (text !== undefined) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    };
    const example = Object.freeze({degree:5, rate:0.1, steps:250, label:'Solas'});
    const controls = [];
    for (const degree of [1,2,3]) for (const rate of [0.01,0.05,0.1]) {
      controls.push(Object.freeze({degree,rate,steps:250,label:'Control '+String(controls.length+1).padStart(2,'0')}));
    }
    Object.freeze(controls);

    // Only bounded numbers reach the model. Imported and cached data go through
    // this same allowlist. There is no plug-in, executable input or remote endpoint.
    const fields = ['degree','rate','steps','label'];
    function validate(p) {
      if (!p || typeof p !== 'object' || Array.isArray(p) ||
          Object.keys(p).some(k => !fields.includes(k)) ||
          !fields.slice(0,3).every(k => Object.hasOwn(p,k))) {
        throw Error('Use only degree, rate, steps and an optional label.');
      }
      const {degree,rate,steps,label=''} = p;
      if (!Number.isInteger(degree) || degree < 1 || degree > 8 ||
          !Number.isFinite(rate) || rate < .001 || rate > .1 ||
          !Number.isInteger(steps) || steps < 1 || steps > 1000) {
        throw Error('Use a whole degree from 1 to 8, a rate from 0.001 to 0.1 and 1 to 1,000 whole steps.');
      }
      if (typeof label !== 'string' || label.length > 48 || !/^[\p{L}\p{N}\p{M} .,’'()_+×-]*$/u.test(label)) {
        throw Error('Use a short name or credit with letters, numbers, spaces or simple punctuation.');
      }
      return Object.freeze({degree,rate,steps,label:label.trim()});
    }
    const field = k => byId('p11-'+k);
    const read = () => validate({degree:field('degree').valueAsNumber,rate:field('rate').valueAsNumber,
      steps:field('steps').valueAsNumber,label:field('label').value});
    function fill(p) {
      for (const k of fields) field(k).value = p[k];
      field('degree').focus();
      notice('Settings loaded. Review the fields before comparing.');
    }
    byId('p11-example').onclick = () => fill(example);
    form.addEventListener('input', e => {
      if (e.target!==field('label') && field('label').value===example.label) field('label').value='';
      notice('');
    });
    byId('p11-apply').onclick = () => {
      const box = byId('p11-json'), raw = box.value;
      try {
        if (raw.length > 512) throw Error('Use a proposal of at most 512 characters.');
        const parsed = JSON.parse(raw);
        const proposal = validate(parsed);
        // Accepted names and tags never contain a colon. Count separators to catch duplicate keys.
        if ((raw.match(/:/g)||[]).length !== Object.keys(parsed).length)
          throw Error('Use each field only once.');
        fill(proposal);
        box.value = '';
        byId('p11-exchange').open = false;
      } catch (e) {notice(e instanceof SyntaxError ? 'Paste one valid JSON object, without code fences.' : e.message);}
    };
    byId('p11-copy').onclick = async () => {
      if (!form.reportValidity()) return;
      let raw;
      try {raw = JSON.stringify(read());} catch(e) {notice(e.message);return;}
      try {
        await navigator.clipboard.writeText(raw);
        notice('Proposal copied. It contains only the three settings and your tag.');
      } catch {
        const box = byId('p11-json');
        byId('p11-exchange').open = true;
        box.value = raw;
        box.focus();box.select();
        notice('Copy the selected JSON with your device’s Copy command.');
      }
    };

    const key = 'gem.protocol11.v1', limit = 8;
    let local = [], storage;
    function privacy() {
      byId('p11-privacy').textContent = 'Runs locally. '+(storage ?
        'This tab remembers up to eight trials, including tags.' : 'Trials last only on this page.')+' Nothing is sent or published.';
    }
    function restore() {
      try {
        storage = window.sessionStorage;
        const saved = storage.getItem(key) || '[]';
        if (saved.length > 4096) throw Error();
        const rows = JSON.parse(saved);
        if (!Array.isArray(rows) || rows.length > limit) throw Error();
        local = rows.map(validate);
      } catch {storage = null;}
      privacy();
    }
    restore();
    function save() {
      try {
        if (storage && local.length) storage.setItem(key,JSON.stringify(local));
        else if (storage) storage.removeItem(key);
      } catch {storage = null; privacy();}
    }

    // Protocol 10's generator and sample order, including the unused split.
    function task(seed, wave) {
      let state = seed >>> 0;
      const rng = () => ((state = (1664525*state+1013904223) >>> 0) / 4294967296);
      const a=rng()*4-2, b=rng()*4-2, c=rng()*4-2;
      const clean = wave ? x => a+b*Math.sin(4*x+c) : x => a+b*x+c*x*x;
      const sample = n => Array.from({length:n}, () => {
        const x=rng()*2-1;
        return {x, y:clean(x)+(rng()-.5)*.1, powers:Array.from({length:9},(_,j)=>x**j)};
      });
      return {clean, train:sample(32), validation:sample(32), test:sample(128)};
    }
    const dev = Array.from({length:8},(_,i)=>task(117+i*7919,false));
    const waves = Array.from({length:12},(_,i)=>task(1000003+i*7919,true));
    const mean = values => values.reduce((a,b)=>a+b,0)/values.length;
    function predict(w,powers) {
      let y=0;
      for (let j=0;j<w.length;j++) y+=w[j]*powers[j];
      return y;
    }
    function fit(p,rows) {
      const w=Array(p.degree+1).fill(0), g=Array(w.length);
      for (let i=0;i<p.steps;i++) {
        g.fill(0);
        for (const {powers,y} of rows) {
          const e=predict(w,powers)-y;
          for (let j=0;j<w.length;j++) g[j]+=2*e*powers[j]/rows.length;
        }
        for (let j=0;j<w.length;j++) {
          w[j]-=p.rate*g[j];
          if (!Number.isFinite(w[j])) throw Error('Unstable fit. Try a lower learning rate.');
        }
      }
      return w;
    }
    const mse = (w,rows) => mean(rows.map(r => (predict(w,r.powers)-r.y)**2));
    const cache = new Map();
    function measure(p) {
      const id=[p.degree,p.rate,p.steps].join('/');
      if (!cache.has(id)) {
        const validation = mean(dev.map(t=>mse(fit(p,t.train),t.validation)));
        const weights = waves.map(t=>fit(p,t.train));
        const sine = mean(waves.map((t,i)=>mse(weights[i],t.test)));
        if (![validation,sine].every(Number.isFinite)) throw Error('Invalid result. Try a lower learning rate.');
        if (cache.size >= 24) cache.delete(cache.keys().next().value);
        cache.set(id,{validation,sine,weights});
      }
      return {p,...cache.get(id)};
    }

    // Only training data is drawn. Never use sine MSE to select a control.
    let taskIndex = 0, current = null;
    function plot() {
      if (host) return;
      const t = waves[taskIndex], xs = Array.from({length:161},(_,i)=>i/80-1);
      const series = [xs.map(t.clean)];
      if (current) {
        for (const model of [current.best,current.guest]) {
          const w = model.weights[taskIndex];
          series.push(xs.map(x=>w.reduce((s,v,j)=>s+v*x**j,0)));
        }
      }
      const ys = series.flat().concat(t.train.map(r=>r.y));
      const lo = Math.min(...ys), range = Math.max(...ys)-lo || 1;
      const X = x => ((x+1)*230+10).toFixed(2);
      const Y = y => (169-(y-lo)*154/range).toFixed(2);
      for (const [i,name] of ['sine','control','fit'].entries()) {
        byId('p11-'+name).setAttribute('d',series[i] ?
          series[i].map((y,j)=>(j?'L':'M')+X(xs[j])+' '+Y(y)).join(' ') : '');
      }
      byId('p11-dots').replaceChildren(...t.train.map(({x,y})=>{
        const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('cx',X(x));dot.setAttribute('cy',Y(y));dot.setAttribute('r','3.4');
        return dot;
      }));
      byId('wave-name').textContent='Sine '+String(taskIndex+1).padStart(2,'0')+' / 12';
      byId('wave-key').hidden = !current;
      byId('wave').hidden = false;
      byId('wave').querySelector('svg').setAttribute('aria-label',
        'Sine task '+(taskIndex+1)+' with 32 training points'+(current?
        ', the selected control and the tenth fit. Compare average errors in the results table.':'.'));
    }
    if (!host) {
      byId('wave-prev').onclick = () => {taskIndex=(taskIndex+11)%12;plot();};
      byId('wave-next').onclick = () => {taskIndex=(taskIndex+1)%12;plot();};
      plot();
    }

    const score = n => n.toFixed(6);
    const byValidation = (a,b) => a.validation-b.validation;
    const rank = (list,item,k) => 1+list.filter(r=>r[k]<item[k]).length;
    function changeNote(p) {
      const i=controls.indexOf(p);
      if (i===0) return 'Start with a straight line at rate 0.01.';
      if (i>0) return i%3 ? 'Raise the learning rate to '+p.rate+'.' :
        'Increase the degree to '+p.degree+' and reset the rate to 0.01.';
      if (p===example) return 'Raise Control 09 from degree 3 to 5 at the same step budget.';
      const diffs = base => fields.slice(0,3).filter(k=>base[k]!==p[k]);
      const distance = base => 10*diffs(base).length + Math.abs(base.degree-p.degree) + Math.abs(base.rate-p.rate);
      const near=controls.reduce((a,b)=>distance(b)<distance(a)?b:a);
      const changes=diffs(near).map(k=>k+' from '+near[k]+' to '+p[k]);
      if (!changes.length) return 'Repeat '+near.label+' with identical settings.';
      return 'From '+near.label+', change '+changes.join(' and ')+'.';
    }
    function table(rows,history=false) {
      const wrap=make('div',undefined,'score-scroll');
      wrap.tabIndex=0;
      wrap.setAttribute('role','region');
      wrap.setAttribute('aria-label',history?'Lineage and strategy changes':'All ten strategies by validation error');
      const grid=make('table'), head=grid.createTHead().insertRow(), body=grid.createTBody();
      for (const title of ['Strategy','Degree','Rate','Steps','Validation MSE','Sine MSE']) {
        const th=make('th',title);th.scope='col';head.append(th);
      }
      for (const r of rows) {
        const tr=body.insertRow(), p=r.p, baseline=controls.includes(p);
        const name=make('th');name.scope='row';
        const text=baseline?p.label:p===example?'Example · Solas':
          (history?'Local · ':'Tenth · ')+(p.label||'Visitor');
        if (history) {
          const reuse=make('button',undefined,'reuse');
          reuse.type='button';
          reuse.append(make('bdi',text));
          reuse.onclick=()=>fill(baseline?{...p,label:''}:p);
          name.append(reuse,make('small',changeNote(p)));
        } else {
          name.append(make('bdi',text));
          if (r===current.best) name.append(make('small','Selected control'));
        }
        tr.append(name);
        if (!baseline) tr.className='proposed';
        for (const v of [p.degree,p.rate,p.steps,score(r.validation),score(r.sine)]) {
          tr.insertCell().textContent=v;
        }
      }
      wrap.append(grid);
      return wrap;
    }
    function historyView() {
      if (!log.open) return;
      const rows = [...controls,example,...local].map(measure);
      byId('p11-history').replaceChildren(table(rows,true));
      byId('p11-clear').hidden=!local.length;
    }
    log.addEventListener('toggle',()=>{
      try {historyView();} catch {byId('p11-history').textContent='Unable to compute the log. Reopen it to retry.';}
    });
    function resetTrial() {
      current=null;
      byId('p11-out').hidden=true;
      byId('p11-comparison').replaceChildren();
      byId('p11-insight').textContent='';
      byId('p11-identity').textContent='';
      byId('p11-metrics').replaceChildren();
      form.reset();byId('p11-json').value='';
      plot();
      notice('');
    }
    addEventListener('pageshow', event => {
      if (!event.persisted || !storage) return;
      restore();
      if (!local.length) resetTrial();
      historyView();
    });
    byId('p11-clear').onclick=()=>{
      local=[];save();historyView();
      resetTrial();
      log.querySelector('summary').focus();
      notice('Local trials cleared.');
    };
    function compare(p) {
      const nine=controls.map(measure).sort(byValidation);
      const best=nine[0], guest=measure(p);
      const rows=[...nine,guest].sort(byValidation);
      current={best,guest};
      const metrics=byId('p11-metrics');
      metrics.replaceChildren();
      for (const [k,title] of [['validation','Polynomial validation'],['sine','Unseen sine waves']]) {
        const card=make('div'), n=rank(rows,guest,k);
        const tied=rows.filter(r=>r[k]===guest[k]).length>1;
        card.append(make('span',title+' · MSE'), make('strong',score(guest[k])),
          make('span',(tied?'Tied at ':'Rank ')+n+' of 10 · '+best.p.label+' scored '+score(best[k])));
        metrics.append(card);
      }
      const diff=(k)=> {
        const pct=(guest[k]/best[k]-1)*100;
        return pct===0 ? 'unchanged' : (Math.abs(pct)<.05?'under 0.1':Math.abs(pct).toFixed(1))+'% '+(pct<0?'lower':'higher');
      };
      byId('p11-identity').textContent=(p.label||'Visitor')+' · Degree '+p.degree+' · Rate '+p.rate+' · '+p.steps+(p.steps===1?' step':' steps');
      byId('p11-insight').textContent='Compared with '+best.p.label+', the tenth strategy’s validation error is '+
        diff('validation')+' and its sine error is '+diff('sine')+'. '+
        (p.steps===250?'Both trained for 250 steps per task.':'Training budgets differ ('+p.steps+' steps versus 250).');
      byId('p11-comparison').replaceChildren(table(rows));
      byId('p11-out').hidden=false;
      plot();
      local.push(p);
      if (local.length>limit) local.shift();
      save();historyView();
    }
    let running=false;
    form.addEventListener('submit', async event=>{
      event.preventDefault();
      if (running) return;
      let p;
      try {p=read();} catch(e) {notice(e.message);return;}
      running=true; go.disabled=true;
      notice('Comparing ten strategies…');
      try {
        await new Promise(resolve=>setTimeout(resolve,25));
        compare(p);
        notice('Comparison complete. The tenth strategy is highlighted below.');
        byId('p11-heading').focus({preventScroll:true});
        byId('p11-out').scrollIntoView({block:'start'});
      } catch {notice('The comparison could not finish. Check your settings and try again.');}
      finally {running=false;go.disabled=false;}
    });
  }
})();
