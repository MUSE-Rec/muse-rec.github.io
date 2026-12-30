// Synthetic sessions illustrate fixed fusion. Real Figure 1c observations are in site.js.
(() => {
  const scenarios = [
    {
      history: [['Rose cleanser','pump'],['Petal toner','toner'],['Dry skin serum','serum']],
      // Short label, illustration, UID logit, SID log probability.
      items: [
        ['Cotton pads','pads', 5.8,-10.1],
        ['Face cream','jar', 5.3,-4.3],
        ['Hair clips','clip', 4.1,-12.4],
        ['Rose mist','mist', 1.3,-3.6],
        ['Sheet mask','mask', 2.9,-7.4],
        ['Nail polish','toner', .7,-14]
      ]
    },
    {
      history: [['City’s cup run','flag'],['Final preview','cup'],['Match report','ball']],
      items: [
        ['City column','paper', 8.9,-5.2],
        ['Final analysis','tactics', 5.8,-4.9],
        ['Ticket sales','ticket', 3.6,-11.4],
        ['Goal replay','goal', 2.6,-2.8],
        ['Cup highlights','cup', 3.3,-4.7],
        ['Weather','plant', .8,-15]
      ]
    },
    {
      history: [['Small studios','house'],['Loft tour','window'],['Reading nook','book']],
      items: [
        ['Floor lamp','lamp', 5.7,-7.3],
        ['Desk plant','plant', 4.1,-10.5],
        ['Bookcase','shelf', 3.4,-4.8],
        ['Armchair','chair', 3.2,-2.4],
        ['Side table','table', .9,-6.1],
        ['Door mat','pads', .4,-14]
      ]
    }
  ];

  // Each item keeps the same miniature and label across both retrieval lists and the final list.
  const art = {
    pump:['#f7d7cd','#ba5262','<rect x="16" y="19" width="24" height="32" rx="6"/><path d="M22 19V13H34V19M28 13V6H43" fill="none"/><path fill="#fff7dd" d="M16 28h24v14H16z"/><circle cx="28" cy="35" r="4"/>'],
    toner:['#d5ebe7','#2e897e','<rect x="17" y="15" width="22" height="36" rx="7"/><path fill="#fff5db" d="M20 6h16v10H20zM17 25h22v15H17z"/><path d="M23 33h10"/>'],
    serum:['#f8e5b5','#c57739','<path d="M24 17V9a4 4 0 0 1 8 0v8z"/><rect x="15" y="21" width="26" height="30" rx="6"/><rect x="19" y="15" width="18" height="8" fill="#fff"/><path d="M28 29q-12 15 0 15t0-15" fill="#fff0d4"/>'],
    pads:['#d5e5f7','#90b5d6','<ellipse cx="28" cy="37" rx="21" ry="10"/><ellipse cx="28" cy="30" rx="21" ry="10" fill="#e6f1fa"/><ellipse cx="28" cy="23" rx="21" ry="10" fill="#fff"/>'],
    jar:['#c1e8da','#22877b','<rect x="7" y="21" width="42" height="24" rx="7"/><rect x="6" y="12" width="44" height="11" rx="4" fill="#fffaee"/><path d="M18 32h20m-15 6h10" stroke="white"/>'],
    clip:['#ede0f4','#ab78a8','<g transform="rotate(-35 28 28)"><rect x="6" y="13" width="44" height="12" rx="6"/><rect x="6" y="31" width="44" height="12" rx="6" fill="#f7bd96"/><path d="M15 19h23m-23 18h23"/></g>'],
    mist:['#f7dada','#e88993','<rect x="15" y="19" width="26" height="33" rx="6"/><path d="M22 19V9h12v10M28 9V5h12M8 9l6 3m-7 5h5" fill="none"/><circle cx="28" cy="35" r="7" fill="#fff2db"/>'],
    mask:['#f9e3bd','#fff9ea','<path d="M9 24Q9 7 28 7t19 17Q44 47 28 51 12 47 9 24Z"/><path d="M15 24h7m12 0h7M22 39q6 4 12 0" fill="none"/>'],
    flag:['#d0e5f1','#dd6040','<path d="M11 49V7m0 4q10-6 19 0t17-1v22q-7 5-17 1t-19-1Z"/><path d="M19 14v15m17-12v13" stroke="#ffe7b0"/>'],
    cup:['#f8e0ad','#f5b243','<path d="M16 15H6q0 16 13 16m21-16h10q0 16-13 16" fill="none"/><path d="M15 9h26q0 23-11 26v8h8v5H18v-5h8v-8Q15 32 15 9Z"/><path d="M22 15v9" stroke="white"/>'],
    ball:['#c6e4d5','#fff9ea','<circle cx="28" cy="28" r="21"/><path d="m28 18 10 7-4 11H22l-4-11z" fill="#22384b"/><path d="M28 18V7M18 25 8 22m30 3 10-3M22 36l-7 8m19-8 7 8M20 9l8 5 8-5M7 30l7-8-3-6m33 0-2 6 6 8M20 46l-2-6-6 1m32 0-6-1-3 7" fill="#22384b"/>'],
    paper:['#f2d4c0','#fffaf1','<path d="M9 8h33v39H9zM42 20h6v23q0 4-6 4"/><path d="M15 15h21M15 34h21M15 40h14"/><path fill="#da6550" d="M15 21h21v8H15z"/>'],
    tactics:['#d6e9d7','#41937d','<rect x="6" y="11" width="44" height="34" rx="3"/><g stroke="#fff" fill="none"><circle cx="28" cy="28" r="7"/><path d="M28 11v34M6 20h7v16H6m44 0h-7V20h7"/></g>'],
    ticket:['#f3dfd7','#ef9d80','<g transform="rotate(-22 28 28)"><path d="M6 16h44v8q-7 4 0 8v8H6v-8q7-4 0-8Z"/><path d="M35 16v24" stroke-dasharray="3 4"/><path d="M15 24h13m-13 7h9"/></g>'],
    goal:['#dae3fa','#5277b6','<rect x="6" y="12" width="44" height="32" rx="6"/><path d="M23 19v18l14-9z" fill="white"/>'],
    house:['#f5dfc1','#e38855','<path d="M10 24v23h36V24L28 9Z" fill="#fff2d6"/><path d="M4 26 28 6l24 20H4ZM22 47V32h12v15"/>'],
    window:['#d9e6f4','#fff4d9','<path d="M10 8h36v39H10z"/><path fill="#72acca" d="M16 14h24v26H16z"/><path d="M28 14v26M16 27h24M7 48h42"/>'],
    book:['#f1d5cd','#fff5e6','<path d="M28 16Q20 9 6 12v31q13-3 22 3 10-6 22-3V12q-14-3-22 4v30"/><path d="m13 21 9 2m-9 6 9 2m12-8 9-2m-9 10 9-2"/>'],
    lamp:['#fce8bc','#e79e44','<path d="M28 23v24m-11 0h22M18 9h20l7 19H11z"/>'],
    plant:['#d7e6ce','#529b71','<path d="M28 37Q5 30 9 15q19 1 19 22m0-2q-2-25 20-27 2 20-20 27Z"/><path d="M15 33h26l-4 16H19z" fill="#bf7752"/>'],
    shelf:['#f8debd','#d29e65','<path d="M9 8h38v41H9z"/><path fill="#faefdd" d="M14 13h28v31H14z"/><path d="M14 28h28m-21-3v-9m6 9v-9m8 9-3-8m-12 23h17m-17-5h12"/>'],
    chair:['#d6e4f4','#6c90bb','<rect x="11" y="8" width="34" height="32" rx="10"/><path d="M14 48v-6m28 6v-6M6 25q6-5 10 0v7h24v-7q4-5 10 0v17H6z"/>'],
    table:['#efd9ce','#c3855d','<ellipse cx="28" cy="19" rx="22" ry="10"/><path d="M15 28 9 46m31-18 7 18M28 29v10"/>']
  };
  const root = document.getElementById('demo');
  const find = selector => root.querySelector(selector);
  const list = selector => [...root.querySelectorAll(selector)];
  const icon = key => {
    const [bg, ink, shape] = art[key];
    return `<svg viewBox="0 0 56 56" aria-hidden="true" style="background:${bg}"><g stroke="#243849" stroke-width="2.3" fill="${ink}" stroke-linejoin="round" stroke-linecap="round">${shape}</g></svg>`;
  };

  // Retrieve first. Only members of the deduplicated union enter the score statistics.
  function retrieve(scenario) {
    const catalog = scenario.items.map(([name, picture, u, s], id) => ({name, picture, id, u, s}));
    const lists = ['u', 's'].map(key => [...catalog].sort((a,b) => b[key] - a[key]).slice(0,3));
    const pool = [...new Set(lists.flat())];
    const stats = {};
    for (const key of ['u', 's']) {
      const mean = pool.reduce((total,p) => total + p[key], 0) / pool.length;
      const variance = pool.reduce((sum,p) => sum + (p[key] - mean)**2, 0) / pool.length;
      const sd = Math.max(Math.sqrt(variance), 1e-6);
      for (const p of pool) p[key+'Z'] = (p[key] - mean) / sd;
      stats[key] = {mean, sd};
    }
    return {lists, pool, stats};
  }

  let data, selected, order, scene;
  const mix = find('#mix');
  const score = n => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(2);
  const itemButton = (p, i) => `<li><button data-item="${p.id}" aria-pressed="false">
      <span class="position">${i+1}</span>${icon(p.picture)}<span class="item-name">${p.name}</span>
      ${p.fused === undefined ? '' : '<span class="value">'+score(p.fused)+'</span>'}
    </button></li>`;

  // Route one edge per proposal. Overlapping items have two incoming edges and one final row.
  function connect() {
    const svg = find('#paths');
    const box = svg.getBoundingClientRect();
    const sources = list('#proposals button');
    sources.sort((a,b) => Number(a.dataset.item === String(selected.id)) - Number(b.dataset.item === String(selected.id)));
    svg.innerHTML = sources.map(source => {
      const id = source.dataset.item;
      const destination = find('#ranking [data-item="'+id+'"]');
      const center = node => {
        const rect = node.getBoundingClientRect();
        return rect.top - box.top + rect.height / 2;
      };
      const y1 = center(source), y2 = center(destination);
      const w = box.width;
      const branch = source.closest('.uid') ? 'uid' : 'sid';
      const active = id === String(selected.id);
      return `<g class="${branch}${active?' traced':''}">
        <path d="M1 ${y1} C${w*.44} ${y1} ${w*.56} ${y2} ${w-3} ${y2}"/>
        <circle cx="2" cy="${y1}" r="2.2"/>
        <path d="M${w-7} ${y2-3}l5 3-5 3"/>
      </g>`;
    }).join('');
  }

  function trace(p) {
    selected = p;
    list('[data-item]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.item) === p.id)));
    const [u,s] = data.lists.map(branch => branch.indexOf(p)+1);
    const label = (name,r) => r ? name+' #'+r : 'Outside '+name+' top 3';
    const w = Number(mix.value);
    const final = order.indexOf(p)+1;
    let insight;
    if (!u || !s) {
      insight = 'Only '+(u?'UID':'SID')+' proposed this item. Both heads still score it.';
    } else if (final < Math.min(u,s)) {
      insight = 'Two strong scores lift this item above either individual rank.';
    } else {
      insight = 'Both heads proposed this item. It appears only once in the final list.';
    }
    find('#inspector').innerHTML = `
      <div><strong>${p.name}</strong><span>${label('UID',u)} · ${label('SID',s)} → <b>Fusion #${final}</b></span></div>
      <div class="equation"><span class="uid">${100-w}% × (${score(p.uZ)})</span> + <span class="sid">${w}% × (${score(p.sZ)})</span> = <b>${score(p.fused)}</b></div>
      <p>${insight}</p>`;
    const math = ['u','s'].map((key,i) => {
      const {mean,sd} = data.stats[key];
      return `<div class="${i?'sid':'uid'}">${i?'SID':'UID'} &nbsp; (${p[key].toFixed(2)} − (${mean.toFixed(2)})) ÷ ${sd.toFixed(2)} ≈ ${score(p[key+'Z'])}</div>`;
    });
    find('#calculation').innerHTML = `<strong>${p.name} · standardizing the scores</strong>
      <p>Subtract the pool mean from each raw score and divide by the population standard deviation.</p>
      ${math.join('')}<small>Scores are rounded for display. Ranking uses full precision.</small>`;
    connect();
    model.update({scene, history: scenarios[scene].history, lists: data.lists, order, selected, weight:w});
  }

  function rank(preserveSelection) {
    const w = Number(mix.value);
    for (const p of data.pool) p.fused = ((100-w)*p.uZ + w*p.sZ)/100;
    order = [...data.pool].sort((a,b) => b.fused - a.fused || a.id - b.id);
    find('#ranking ol').innerHTML = order.map(itemButton).join('');
    find('#count').textContent = data.lists.flat().length+' picks → '+data.pool.length+' items';
    find('#uWeight').textContent = (100-w)+'%';
    find('#sWeight').textContent = w+'%';
    mix.setAttribute('aria-valuetext', (100-w)+' percent UID and '+w+' percent SID');
    find('#math tbody').innerHTML = order.map(p => `<tr>
      <th scope="row"><button data-item="${p.id}">${p.name}</button></th>
      <td class="uid">${score(p.uZ)}</td><td class="sid">${score(p.sZ)}</td><td>${score(p.fused)}</td></tr>`).join('');
    trace(preserveSelection ? selected : order[0]);
  }

  function load(index) {
    scene = index;
    const scenario = scenarios[index];
    data = retrieve(scenario);
    list('.scenarios button').forEach((b,i) => b.setAttribute('aria-pressed', String(i===index)));
    find('#timeline').innerHTML = scenario.history.map(([name,key],i) =>
      `<li>${icon(key)}<span><small>Click ${i+1}</small>${name}</span></li>`).join('');
    list('#proposals ol').forEach((ol,i) => ol.innerHTML = data.lists[i].map(itemButton).join(''));
    mix.value = 50;
    rank(false);
  }

  root.addEventListener('click',e => {
    const item = e.target.closest('[data-item]');
    if (item) trace(data.pool.find(p => p.id === Number(item.dataset.item)));
  });
  list('.scenarios button').forEach((b,i) => b.onclick = () => load(i));
  find('#mathToggle').onclick = () => {
    const math = find('#math');
    math.hidden = !math.hidden;
    find('#mathToggle').setAttribute('aria-expanded', String(!math.hidden));
    find('#mathToggle').textContent = math.hidden ? 'See the math' : 'Hide the math';
    if (!math.hidden) {
      const r = find('.balance').getBoundingClientRect();
      if (r.bottom > innerHeight) find('#flow').scrollIntoView({block:'start'});
    }

  };
  mix.oninput = () => rank(true);
  find('#reset').onclick = () => { mix.value = 50; rank(false); };
  // Both views read one session. All item, weight and history edits go through the same ranking code.
  const model = createArchitecture({
    icon, score, load,
    labels: list('.scenarios button').map(b => b.textContent),
    select: id => trace(data.pool.find(p => p.id === id)),
    reweight: value => { mix.value = value; rank(true); }
  });
  load(0);
  new ResizeObserver(connect).observe(find('#flow'));
  document.fonts.ready.then(connect);
})();
