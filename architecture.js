function createArchitecture({icon, score, labels, load, select, reweight}) {
  const el = id => document.getElementById(id);
  const buttons = (parent, index) => [...parent.children].forEach((b,i) => b.setAttribute('aria-pressed', i === index));
  const types = ['SID','UID','Emb.','Struct.'];
  const scenes = el('sessions');
  const picker = document.querySelector('.matrix-picker');
  const views = document.querySelector('.matrix-mode');
  const modes = el('mode');
  const slider = el('model-mix');
  const clock = [1, 1.5, 2, .5];
  let session, step = 7, training = false, timer, speed = 0, started = false;
  let remaining = 0, tickStart;
  let dataset = 'MIND', bias = false, query = 0, key = 2;
  const last = () => training ? 5 : 7;
  const playing = () => timer !== undefined;
  const uid = id => 100 * (session.scene + 1) + id + 1;

  // Illustrative codes for the history followed by the six catalog entries, in demo order.
  // A shared triple is disambiguated in increasing UID order.
  const paths = [
    ['12 35 08','12 35 17','12 49 22','05 16 09','12 49 33','27 16 02','12 35 17','12 49 41','29 19 23'],
    ['21 04 28','21 37 13','21 37 22','21 04 45','21 37 22','36 12 09','21 37 06','21 37 09','41 35 06'],
    ['08 16 17','08 16 20','08 23 15','08 23 14','31 14 21','08 16 09','08 23 10','08 23 15','08 05 07']
  ].map(rows => rows.map((s,i) => [...s.split(' '), rows.indexOf(s) === i ? '00' : '01']));

  // Only already visible positions can be keys. Show a query in click 3 reading click 2.
  function tokens() {
    const encoder = document.querySelector('.backbone');
    encoder.setAttribute('aria-label',`Shared Transformer. ${types[query]} query in click 3 attends to ${types[key]} keys in click 2. Show attention step.`);
    el('bias-grid').innerHTML = Array.from({length:16}, (_,i)=>`<i class="${i===query*4+key?'chosen':''}"></i>`).join('');
    const blocks = session.history.map((_,i) => {
      const codes = paths[session.scene][i];
      const symbols = ['J', ...codes, uid(i), 'E', 'e', 'S'];
      return `<span class="block ${step<i?'pending':''}">${symbols.map((v,j) => {
        const type = [3,0,0,0,0,1,2,2,3][j];
        const focus = i===1 && type===key ? 'key' : i===2 && type===query ? 'query' : '';
        return `<span class="type${type} ${step>=3?focus:''}" title="${types[type]} · ${v==='S'?'SEP':v}">${v}</span>`;
      }).join('')}</span>`;
    });
    const line = document.querySelector('#network .sequence');
    line.innerHTML = `${blocks.join('')}<b>J</b>`;
    if (step < 3) return;
    const point = cell => {
      const rect = cell.getBoundingClientRect(), box = line.getBoundingClientRect();
      return (rect.left + rect.width/2 - box.left) / box.width * 600;
    };
    const from = point(line.querySelector('.query'));
    const to = point(line.querySelector('.key'));
    line.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 600 27" preserveAspectRatio="none" aria-hidden="true">
      <path d="M${from} 25 Q${(from+to)/2} -17 ${to} 25"/><circle cx="${from}" cy="25" r="2.5"/>
      <path d="M${to+10} 24 L${to} 25 L${to+3} 17"/></svg>`);
  }

  function matrix() {
    const values = reportData.attention[dataset];
    const names = types.slice(0,bias?4:3);
    const rows = names.map((q,i) => `<tr><th scope="row">${q}</th>${names.map((k,j) => {
      const v = values[i]?.[j];
      const color = bias ? '' : `background:color-mix(in srgb,#00665b ${Math.round(12+310*(v-.23))}%,white);color:${v>.41?'white':'#142d39'}`;
      const value = bias ? `b<sub>${i+1}${j+1}</sub>` : (v*100).toFixed(2)+'%';
      return `<td><button data-pair="${i}${j}" aria-label="${q} query to ${k} key, ${bias?'bias '+(i+1)+', '+(j+1):value}" aria-pressed="${i===query&&j===key}" style="${color}">${value}</button></td>`;
    }).join('')}</tr>`).join('');
    buttons(views, Number(bias));
    buttons(picker, Number(dataset==='BeautyFull'));
    el('matrix-source').hidden = bias;
    el('matrix').innerHTML = `<table class="${bias?'symbolic':''}"><caption>${bias?'4 × 4 per head · before softmax':'Dataset average · after softmax'}</caption>
      <thead><tr><th>Q ↓ K →</th>${names.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
    el('pair').innerHTML = `<strong>${names[query]} → ${names[key]}</strong> &nbsp; ${
      bias ? `b<sub>${query+1}${key+1}</sub> shifts the logit for this ordered pair.`
           : `${(values[query][key]*100).toFixed(2)}% of the normalized ${names[query]} row on ${dataset}.`}`;
    el('matrix-caption').innerHTML = bias ?
      `B⁽ʰ⁾ = Bᵍ + λ ΔB⁽ʰ⁾. One global matrix and eight head residuals share 144 parameters across layers. J and SEP are structural. E shares the embedding type. <a class="ref" href="MUSERec.pdf#page=5">Method ↗</a>` :
      `Select a cell to trace a query (row) to a visible key (column) in the sequence. Figure 3 averages attention per visible key and normalizes each row over the three item representations.`;
  }

  function events() {
    const parent = el('events');
    if (parent.dataset.scene !== String(session.scene)) {
      parent.dataset.scene = session.scene;
      parent.innerHTML = session.history.map(([name,picture],i) => {
        const wave = Array.from({length:10},(_,j)=>`<i style="height:${4+((uid(i)+j)*17*(i+j+3))%13}px"></i>`).join('');
        return `<button data-jump="${i}"><span class="click-item">${icon(picture)}<span><small>Click ${i+1}</small>${name}</span></span>
          <span class="reps"><span class="type1">UID <b>${uid(i)}</b></span>
          <span class="type0">SID <b>${paths[session.scene][i].join(' ')}</b></span>
          <span class="type2">Emb. <span class="vector" aria-hidden="true">${wave}</span></span></span></button>`;
      }).join('');
    }
    [...parent.children].forEach((button,i) => {
      button.classList.toggle('future', i>step);
      button.setAttribute('aria-pressed',i===step);
    });
    tokens();
    const encoder = document.querySelector('.backbone');
    encoder.setAttribute('aria-pressed',step===3);
    encoder.classList.toggle('future',step<3);
  }

  function proposal(p,branch) {
    const codes = paths[session.scene][p.id+3];
    const label = branch ? codes.map((v,j)=>`<i style="--j:${j}">${v}</i>`).join(' ') : uid(p.id+3);
    const shared = session.lists.every(list=>list.includes(p));
    return `<button class="${shared?'shared':''}" data-pick="${p.id}" aria-pressed="${p===session.selected}">${icon(p.picture)}<span>${p.name}</span><b>${label}</b></button>`;
  }

  function decode() {
    const parent = el('decoders');
    const target = session.lists[0].find(p=>session.lists[1].includes(p)).id+3;
    parent.className = step<4?'future':step===4?'current':'';
    parent.innerHTML = session.lists.map((list,i)=>`<div class="type${1-i}">
      <button data-jump="4">${i?'SID':'UID'} head <small>${training?'target':i?'· beam search':'· top 3'}</small></button>
      ${training?`<span class="target">J → ${i?paths[session.scene][target].join(' → '):uid(target)}</span>`:list.map(p=>proposal(p,i)).join('')}</div>`).join('');
  }

  function decision() {
    const {selected:p, order, lists, weight} = session;
    const box = el('decision');
    box.className = step<5?'future':step===5?'current':'';
    slider.parentElement.hidden = training;
    if (training) {
      box.innerHTML = '<button data-jump="5">Joint loss &nbsp; ℒ = ℒ<sub>UID</sub> + ℒ<sub>SID</sub></button><span>Both objectives update the shared Transformer.</span>';
      return;
    }
    // Show first-seen order until the last step, when scores determine positions.
    const pool = [...new Set(lists.flat())];
    const visible = step<7 ? pool : order;
    const shared = lists[0].find(item=>lists[1].includes(item));
    const before = new Map([...box.querySelectorAll('[data-pick]')].map(b=>[b.dataset.pick,b.getBoundingClientRect().left]));
    const contributions = `<span class="type1">${100-weight}% × (${score(p.uZ)})</span> + <span class="type0">${weight}% × (${score(p.sZ)})</span>`;
    box.innerHTML = `<div class="fusion-steps">${['Merge','Rescore','Rank'].map((name,i)=>`<button data-jump="${5+i}" aria-pressed="${step===5+i}">${name}</button>`).join(' → ')}</div>
      <div class="strip">${visible.map((item,i)=>`<button class="${item===shared?'shared':''}" data-pick="${item.id}" aria-pressed="${p===item}">
      <span>${step===7?'#'+(i+1):lists.map((l,k)=>l.includes(item)?['UID','SID'][k]:'').filter(Boolean).join('+')}</span>
      ${icon(item.picture)}<span>${item.name}</span><b>${step===7?score(item.fused):step===6?score(item.uZ)+' / '+score(item.sZ):''}</b></button>`).join('')}</div>
      <div class="breakdown">${step<6?'6 proposals → 5 unique items':step===6?'Each pair shows UID z / SID z':`<strong>${p.name}</strong> &nbsp; ${contributions} = <b>${score(p.fused)}</b>`}</div>`;
    el('model-u').textContent = `UID ${100-weight}%`;
    el('model-s').textContent = `SID ${weight}%`;
    slider.value = weight;
    if (step===7 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const b of box.querySelectorAll('[data-pick]')) {
        const dx = before.get(b.dataset.pick) - b.getBoundingClientRect().left;
        if (dx) b.animate([{transform:`translateX(${dx}px)`},{transform:'translateX(0)'}],{duration:450,easing:'ease-out'});
      }
    }
  }
  function render() {
    const {history, lists, selected:p, order} = session;
    const overlap = lists[0].find(x=>lists[1].includes(x));
    const origin = lists.map((l,i)=>`${i?'SID':'UID'} ${l.includes(p)?'#'+(l.indexOf(p)+1):'outside top 3'}`).join(' · ');
    const titles = history.map(([name])=>name).concat('Read the history',training?'Predict the next click':'Retrieve in two ways',
      training?'Learn together':'Merge the lists','Score every candidate','Rank by fusion');
    const notes = [
      `Each click has a unique ID, a semantic ID and a projected content vector. Follow ${history[0][0]} into the first nine positions.`,
      `The first two items share a semantic prefix. Three RQ-VAE codes describe content. A fourth breaks ties between identical triples.`,
      `Each block starts with J and ends with SEP (S). E introduces the projected vector e. Three blocks plus the final J make 28 positions.`,
      `Each attention head adds a learned 4 × 4 type bias before causal softmax. The final J sees all three clicks and predicts the next one.`,
      training ? `Suppose the next click is ${overlap.name}. Both heads start from J. The SID head receives the correct previous codes at each step.` :
        `UID scores the catalog at once. SID extends valid code paths one step at a time, reusing cached history. We show three proposals each.`,
      training ? `Both heads have unit weight. Within the SID loss the tie-break code receives weight 0.1. The target UID follows all codes so it cannot leak into their prediction.` :
        `Both heads found ${overlap.name}. It enters the pool once, alongside two items unique to each head.`,
      `Both heads score all five items, including those they missed. Each score is standardized over the pool. ${p.name} gets ${score(p.uZ)} from UID and ${score(p.sZ)} from SID.`,
      `${p.name} · ${origin} → Fusion #${order.indexOf(p)+1}. ${p===order[0]?'Change the weights to see which item wins.':order[0].name+' ranks first.'}`
    ];
    const track = el('track');
    if (track.children.length!==last()+1) {
      track.innerHTML = titles.slice(0,last()+1).map((title,i)=>`<button data-jump="${i}" title="${title}" aria-label="Step ${i+1}, ${title}"></button>`).join('');
    }
    [...track.children].forEach((b,i)=>{
      b.setAttribute('aria-current',step===i?'step':'false');
      b.classList.toggle('done',i<step);
    });
    buttons(scenes,session.scene);
    buttons(modes,Number(training));
    el('explanation').innerHTML = `<div class="label">Step ${step+1} / ${last()+1} &nbsp; · &nbsp; ${labels[session.scene]}</div><h3>${titles[step]}</h3><p>${notes[step]}</p>`;
    el('network').dataset.step = step;
    events();
    decode();
    decision();
    controls();
  }

  function controls() {
    el('play').textContent = playing()?'Ⅱ Pause':!started?'▶ Play '+(training?'training':'inference'):step===last()?'↻ Replay':'▶ Resume';
    el('prev').disabled = step===0;
    el('next').disabled = step===last();
    el('network').classList.toggle('paused', !playing() && remaining>0);
    el('network').classList.toggle('still', !playing() && remaining===0);
    el('network').style.setProperty('--tick',`${1/clock[speed]}s`);
  }

  // Track time in unscaled milliseconds so pausing mid-code keeps the same prefix.
  function pause(hold=false) {
    if (playing()) remaining = Math.max(0,remaining-(performance.now()-tickStart)*clock[speed]);
    if (!hold) remaining = 0;
    clearTimeout(timer);
    timer = undefined;
    controls();
  }

  function schedule() {
    remaining ||= step===4 ? 4300 : 3200;
    tickStart = performance.now();
    timer = setTimeout(()=>{
      step++;
      timer = undefined;
      remaining = 0;
      if (step<last()) schedule();
      render();
      if (!training && step===6) {
        const bottom = slider.getBoundingClientRect().bottom;
        const top = el('player').getBoundingClientRect().top;
        // Follow the final ranking on small screens only if the viewer stayed in the player.
        if (top>-35 && top<35 && bottom>innerHeight) {
          window.scrollBy({top:bottom-innerHeight+18,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        }
      }
    }, remaining/clock[speed]);
    controls();
  }

  function play() {
    if (playing()) return pause(true);
    const resume = remaining>0;
    if (step===last()) step=0;
    started = true;
    schedule();
    if (!resume) {
      el('player').scrollIntoView({block:'start',behavior:'instant'});
      render();
    }
  }

  function jump(index) {
    pause();
    started = true;
    step = index;
    render();
  }

  function switchMode(train) {
    pause();
    training = train;
    started = false;
    step = last();
    render();
  }

  scenes.innerHTML = labels.map(name=>`<button>${name}</button>`).join('');
  [...scenes.children].forEach((b,i)=>b.onclick=()=>load(i));
  [...modes.children].forEach((b,i)=>b.onclick=()=>switchMode(i===1));
  el('play-demo').onclick = event => {
    event.preventDefault();
    switchMode(false);
    el('play').focus({preventScroll:true});
    play();
  };
  el('play').onclick = play;
  el('next').onclick = ()=>jump(step+1);
  el('prev').onclick = ()=>jump(step-1);
  el('speed').onclick = event => {
    const active = playing();
    if (active) pause(true);
    speed = (speed+1)%clock.length;
    event.target.textContent = clock[speed]+'×';
    if (active) schedule();
  };
  el('player').addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.jump!==undefined) jump(Number(b.dataset.jump));
    if (b.dataset.pick!==undefined) {
      const parent = b.parentElement.closest('#decoders,#decision');
      select(Number(b.dataset.pick));
      parent.querySelector(`[data-pick="${b.dataset.pick}"]`)?.focus({preventScroll:true});
    }
    if (b.dataset.pair) {
      [query,key] = b.dataset.pair.split('').map(Number);
      matrix();
      if (step<3) jump(3);
      else tokens();
      el('matrix').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
  });
  slider.oninput = ()=>reweight(Number(slider.value));
  [...picker.children].forEach(b=>b.onclick=()=>{
    dataset = b.textContent;
    matrix();
  });
  [...views.children].forEach((b,i)=>b.onclick=()=>{
    bias = Boolean(i);
    if (!bias && (query===3 || key===3)) {query=0;key=2;}
    matrix();
    if (bias && step<3) jump(3);
    else tokens();
  });
  document.addEventListener('visibilitychange',()=>{if (document.hidden) pause(true);});
  new ResizeObserver(()=>{if (session) tokens();}).observe(document.querySelector('.backbone'));
  matrix();
  return {
    update(next) {
      const changed = !session || session.lists!==next.lists;
      const reset = changed || session.weight!==next.weight || training || step<4;
      session = next;
      if (reset) switchMode(false);
      else {pause();render();}
    }
  };
}
