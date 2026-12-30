(function architecture(){
  const get = id => document.getElementById(id);
  const stages = [...document.querySelectorAll('#network .stage')];
  const modes = [...get('mode').children];
  const side = get('explanation');
  let stage = 1, training = false, article = 1, dataset = 'MIND';

  function setStory(i){
    article = i;
    get('story-title').textContent = ['League report','Team wins final'][i];
    get('leaf').textContent = ['19','08'][i];
    document.querySelector('.uid-example').textContent = ['B','C'][i];
    const signal = [[15,7,9,20,12,16,21,9,17,24,18,10,6,12],[7,16,10,18,22,9,16,11,20,9,11,18,13,6]][i];
    document.querySelector('.wave').innerHTML = signal.map(h=>`<i style="height:${h}px"></i>`).join('');
    side.querySelectorAll('.article-picker button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  }

  function heatmap(key){
    dataset = key;
    const types = ['SID','UID','Emb.'];
    const matrix = reportData.attention[dataset];
    const cells = matrix.map((row,i)=>`<tr><th scope="row">${types[i]}</th>${row.map(value=>{
      const level = Math.max(0, Math.min(1,(value-.23)/.27));
      return `<td style="background:color-mix(in srgb,#00665b ${Math.round(14+level*86)}%,white);color:${level>.66?'white':'#102738'}">${value.toFixed(4)}</td>`;
    }).join('')}</tr>`).join('');
    get('attention').innerHTML = `<table class="heat"><caption>Attention per visible key · rows sum to one</caption>
      <thead><tr><th>Query ↓</th>${types.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table>
      <p>Read across the SID row. Dense content receives the largest share, <strong>${(matrix[0][2]*100).toFixed(2)}%</strong> on ${dataset}. Each column is a key type.</p>`;
    side.querySelectorAll('.matrix-picker button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===dataset));
  }

  function render(){
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(training)));
    stages.forEach((b,i)=>b.setAttribute('aria-pressed',stage===i));
    get('direct').textContent = training ? 'Predict the next item ID' : 'Score every item';
    get('semantic').textContent = training ? 'Predict each next code' : 'Search valid code paths';
    get('out-title').textContent = training ? 'Train both heads together' : 'Fuse the two lists';
    get('out-description').textContent = training ? 'UID loss + SID loss → one shared backbone' : 'Merge → deduplicate → rescore → rank';
    get('step-label').textContent = `Stage ${stage+1} of 4`;
    const link = (page,name)=>`<a class="ref" href="MUSERec.pdf#page=${page}">${name} ↗</a>`;
    const notes = [
      `<h3>What makes two stories related?</h3>
       <p>Switch the last click. The two football articles share the first two semantic codes. Their individual IDs and title vectors still distinguish them.</p>
       <div class="choice article-picker" role="group" aria-label="Example article"><button>League report</button><button>Team wins final</button></div>
       <p>A residual quantizer (RQ-VAE) turns the title vector into three codes. A fourth code separates items with identical triples. The model also reads a projection of the original vector.</p>
       <p><b>J</b> marks a prediction, <b>E</b> introduces the projected vector and <b>SEP</b> closes the item.</p><small>Illustrative codes and vectors adapted from Figure 1a.</small>${link(2,'Item representations')}`,
      `<h3>What does each token attend to?</h3>
       <p>A learned bias for each query–key type pair adds 144 parameters across eight heads. All three views share the same sequence. The final <b>J</b> sees the history, with the next item still hidden.</p>
       <div class="choice matrix-picker" role="group" aria-label="Attention dataset"><button>MIND</button><button>BeautyFull</button></div>
       <div id="attention"></div>${link(9,'Measured attention · Figure 3')}`,
      training ?
      `<h3>Two targets at one position</h3><p>Both heads start at the same <b>J</b>. The UID head learns the next item directly. The SID head learns the first code, then receives the correct preceding codes to predict each remaining one.</p>
       <div class="formula">J → UID<br>J → c₁ → c₂ → c₃ → c₄</div>
       <p>The target UID comes after all four codes. Causal masking prevents it from revealing the answer during code prediction.</p>${link(5,'Joint supervision')}` :
      `<h3>Two ways to find an item</h3><p>The UID head scores the catalog in one pass. The SID head follows valid code prefixes, keeping the 20 most promising paths at each step.</p>
       <div class="formula">UID → up to 20 items<br>SID → up to 20 items</div>
       <p>Both heads reuse one history encoding. During beam search the model caches the history’s keys and values so each new prefix can reuse them.</p>${link(5,'Candidate retrieval')}`,
      training ?
      `<h3>What updates the encoder?</h3><p>For the scratch models both objectives update all four Transformer layers. Each head receives unit weight.</p>
       <div class="formula">ℒ = ℒ<sub>UID</sub> + ℒ<sub>SID</sub></div>
       <p>The final disambiguation code receives a weight of 0.1 within the SID loss. The other codes carry the semantic information shared across items.</p>${link(10,'Training comparison · Table 3')}` :
      `<h3>How can one head help the other?</h3><p>Both heads rescore the entire merged list, even when only one head retrieved an item. For a known candidate, the SID head can score the full code path directly.</p>
       <div class="formula">Fixed score = ½ z<sub>UID</sub> + ½ z<sub>SID</sub></div>
       <p>Each head standardizes its scores over the unique candidates. BeautyFull also tests a learned ranker fitted on validation queries.</p>
       <a class="ref" href="#demo">Trace an item in the demo ↑</a>`
    ];
    side.innerHTML = notes[stage];
    setStory(article);
    if (stage===1) heatmap(dataset);
  }

  side.addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b) return;
    if (b.closest('.matrix-picker')) heatmap(b.textContent);
    else setStory(Number(b===b.parentElement.lastElementChild));
  });
  modes.forEach((b,i)=>b.onclick=()=>{training=Boolean(i);stage=3;render();});
  stages.forEach((b,i)=>b.onclick=()=>{stage=i;render();});
  get('prev').onclick=()=>{stage=(stage+3)%4;render();};
  get('next').onclick=()=>{stage=(stage+1)%4;render();};
  render();
})();
(function experiments(){
  const d=reportData;
  const topics=[...document.querySelectorAll('.topics button')];
  const filters=document.querySelector('#filters');
  const panel=document.querySelector('#evidence');
  const names=Object.keys(d.ranking);
  const settings={dataset:0,metric:0,cutoff:1,ablation:0,benchmark:0,task:0,recMetric:1,recRun:0};
  const five='Mean ± sample SD over seeds 42–46. A dash marks an unreported value.';
  const recTasks=Object.keys(d.rec);
  let topic=0, exportRows, filename;

  const fixed=n=>n.toFixed(4);
  const pair=cell=>cell ? `${fixed(cell[0])} <small>± ${fixed(cell[1])}</small>` : '—';
  const controls=(key,label,choices)=>`<div class="choice" role="group" aria-label="${label}" data-setting="${key}">${
    choices.map((text,i)=>`<button aria-pressed="${settings[key]===i}">${text}</button>`).join('')
  }</div>`;
  const datasetPicker=()=>controls('dataset','Dataset',names);
  const table=(cols,rows)=>`<table class="numbers"><thead><tr>${cols.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,...rest])=>`<tr><th scope="row">${name}</th>${rest.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const pdf=(page,text)=>`<a class="ref" href="MUSERec.pdf#page=${page}">${text} ↗</a>`;

  // Draw values from a common zero baseline. The hairline spans one sample SD each way.
  function bars(rows,metric,label='Model',sd=true){
    const max=Math.max(...rows.map(r=>r[1] ? r[1][0]+(r[1][1]||0) : 0));
    const top=Math.max(...rows.map(r=>r[1]?.[0]??0));
    const pct=n=>`${100*n/max}%`;
    return `<div class="bar-table"><div class="bar-row bar-header"><span>${label}</span><span>${metric} ↑</span><span>${sd?'Mean ± SD':'Score'}</span></div>${
      rows.map(([name,cell])=>{
        const tone=name.includes('MUSERec')||name.startsWith('Union')||name==='All three' ? 'teal':'base';
        const kind=name.includes('(UID)')||name==='UID only'?'red':name.includes('(SID)')||name==='SID only'?'blue':tone;
        const [v,s]=cell||[0,0];
        const error=s ? `<i style="left:${pct(Math.max(0,v-s))};width:${pct(s+Math.min(s,v))}"></i>` : '';
        return `<div class="bar-row ${v===top?'strongest':''}">
          <span>${name}</span><div class="rail" aria-hidden="true">${cell?`<span class="${kind}" style="width:${pct(v)}"></span>${error}`:''}</div>
          <span>${cell ? (sd?pair(cell):fixed(v)):'—'}</span></div>`;
      }).join('')
    }</div>`;
  }

  function paint({options,heading,summary,visual,caption,link,columns,rows,file}){
    const focused=filters.contains(document.activeElement)?document.activeElement.closest('[data-setting]')?.dataset.setting:null;
    filters.innerHTML=options;
    if(focused) filters.querySelector(`[data-setting="${focused}"] [aria-pressed="true"]`)?.focus({preventScroll:true});
    panel.innerHTML=`<div class="report-note"><h3>${heading}</h3><p>${summary}</p>${link}</div>
      <div class="report-visual">${visual}<p class="foot">${caption}</p></div>`;
    exportRows=[columns,...rows];
    filename='muserec-'+file.toLowerCase().replaceAll('@','-')+'.csv';
  }

  function ranking(){
    const key=names[settings.dataset],idx=settings.metric*3+settings.cutoff,metric=d.metrics[idx];
    const rows=d.ranking[key].map(row=>[row[0],row[1+idx]]);
    const best=rows.filter(r=>r[1]).sort((a,b)=>b[1][0]-a[1][0])[0];
    const other=rows.find(r=>r[0]==='SASRec + Emb.');
    const win=key==='MIND'?'11.22%':'14.35%';
    const fusion=rows.at(-1);
    const compare=best===other?`MUSERec with fixed fusion scores ${fixed(fusion[1][0])} on the same readers.`:idx===1?`That is ${win} above SASRec with the same frozen content vectors, using unrounded means.`:
      `SASRec with the same content vectors scores ${fixed(other[1][0])}.`;
    paint({
      options:datasetPicker()+controls('metric','Metric',['NDCG','Recall'])+controls('cutoff','Cutoff',['@5','@10','@20']),
      heading:`Which model leads on ${key}?`,
      summary:`<strong>${best[0]}</strong> has the highest mean ${metric} at <strong>${fixed(best[1][0])}</strong>. ${compare}`,
      visual:bars(rows,metric),
      caption:`${key==='MIND'?'202 test readers':'22,363 test users'} · Full catalog · ${five} Whiskers show one SD on each side of the mean.`,
      link:pdf(8,'Table 1 · Next-item ranking'),
      columns:['Dataset','Model','Metric','Mean','Sample SD'],rows:rows.map(([m,c])=>[key,m,metric,...(c||['',''])]),file:key+'-'+metric
    });
  }

  function inputs(){
    const key=names[settings.dataset],i=1+2*settings.dataset;
    const options=datasetPicker()+controls('ablation','Ablation type',['History views','Identifier budget']);
    if(settings.ablation){
      const rows=d.identifiers.map(r=>[r[0],r[i],r[i+1]]);
      paint({options,heading:'What fits in the same budget?',
        summary:`At ${rows[0][1]} parameters, a collaborative SID scores ${fixed(rows[1][2][0])} against ${fixed(rows[0][2][0])} for a hashed UID. A full UID uses ${rows[2][1]} parameters.`,
        visual:table(['Second ID','Parameters','NDCG@10'],rows.map(([m,n,c])=>[m,n,pair(c)])),
        caption:`${key} · Each variant also receives a content SID. The budget counts the second ID’s input embeddings and output classifiers. Dense content vectors are excluded. ${five}`,
        link:pdf(11,'Table 5 · Identifier budget'),columns:['Dataset','Second ID','Parameters','NDCG@10','Sample SD'],
        rows:rows.map(([m,n,c])=>[key,m,n,...c]),file:key+'-budget'});
      return;
    }
    const rows=d.inputs.map(r=>[r[0],r[i],r[i+1]]);
    const limit=Math.max(...rows.flatMap(r=>[r[1][0],r[2][0]]));
    function fill(c,color){
      return `<span class="band">${pair(c)}<i style="width:${100*c[0]/limit}%;background:var(--${color})"></i></span>`;
    }
    paint({options,heading:'What happens without dense content?',
      summary:`Remove the content vector at inference and keep both IDs. UID-head NDCG@10 falls from <strong>${fixed(rows[5][1][0])}</strong> to <strong>${fixed(rows[2][1][0])}</strong>. The SID head falls from ${fixed(rows[5][2][0])} to ${fixed(rows[2][2][0])}.`,
      visual:table(['Retained views','UID head','SID head'],rows.map(([name,u,s])=>[name,fill(u,'red'),fill(s,'blue')])),
      caption:`${key} · NDCG@10 for each head of the same frozen model. Emb. denotes dense content. ${five}`,
      link:pdf(9,'Table 2 · Input removal'),columns:['Dataset','Inputs','UID NDCG@10','UID SD','SID NDCG@10','SID SD'],
      rows:rows.map(([m,u,s])=>[key,m,...u,...s]),file:key+'-inputs'
    });
  }

  function training(){
    const key=names[settings.dataset], i=2+settings.dataset;
    const rows=d.training.filter(r=>r[i]).map(r=>[r[0],r[1],r[i]]);
    paint({options:datasetPicker(),heading:'One backbone or two?',
      summary:settings.dataset?
        'On BeautyFull, learned fusion reaches <strong>0.0358</strong> with one jointly trained model and <strong>0.0325</strong> with two separately trained models. The UID head also benefits from joint supervision.':
        'On MIND, joint supervision improves the SID head and lowers the UID head’s score. Fixed fusion gives similar means with one backbone (<strong>0.1016</strong>) and two (<strong>0.1009</strong>).',
      visual:table(['Training','Output','NDCG@10'],rows.map(([name,output,c],j)=>{
        const better=c[0]>rows[j^1][2][0];
        return [name,output,better?`<strong>${pair(c)}</strong>`:pair(c)];
      })),
      caption:`${key} · Each pair holds the input views and output rule fixed. Bold indicates the higher mean within a pair. ${five}`,
      link:pdf(10,'Table 3 · Supervision'),columns:['Dataset','Training','Output','NDCG@10','Sample SD'],
      rows:rows.map(([m,o,c])=>[key,m,o,...c]),file:key+'-training'
    });
  }

  function fusion(){
    paint({options:'',heading:'Can SID scores help on the same candidates?',
      summary:'On <strong>20,438</strong> BeautyFull transitions absent from training, adding SID scores to a learned ranker improves NDCG@10 by <strong>13.33%</strong>. Both rankers see exactly the same items.',
      visual:table(['Subset','Users','UID scores','Both scores','Gain'],d.pairs.map(([name,n,u,b,g])=>[name,n,pair(u),pair(b),`<strong>${g}</strong>`])),
      caption:`BeautyFull · A transition links the last history item to the target. The distinct-date subset overlaps the seen and unseen groups. Gains use unrounded scores. ${five}`,
      link:pdf(10,'Table 4 · Fixed candidates'),columns:['Subset','Users','UID NDCG@10','UID SD','Both NDCG@10','Both SD','Relative gain'],
      rows:d.pairs.map(([n,count,u,b,g])=>[n,count.replaceAll(',',''),...u,...b,g]),file:'beautyfull-fusion'
    });
  }

  function efficiency(){
    const options=controls('benchmark','Benchmark',['MIND inference','BeautyFull inference','MIND training']);
    if(settings.benchmark===1){
      const latency=[['UID head',1.68],['Learned fusion',6.19]];
      paint({options,heading:'How fast is learned fusion?',
        summary:'On BeautyFull, learned fusion takes <strong>6.19 ms</strong> per request including CPU ranking. UID decoding alone takes <strong>1.68 ms</strong>.',
        visual:table(['BeautyFull','Latency (ms) ↓'],latency.map(([label,t])=>[label,`<span class="band">${t.toFixed(2)}<i style="width:${t/6.19*100}%;background:var(--teal)"></i></span>`])),
        caption:'Separate A100-SXM4 benchmark. Hardware and ranking differ from the MIND timing run.',
        link:pdf(12,'BeautyFull timing'),columns:['Model','Latency (ms)','GPU'],rows:latency.map(r=>[...r,'A100-SXM4']),file:'beautyfull-latency'});
      return;
    }
    if(settings.benchmark===2){
      const cost=[['SID',139.14,649],['SID + UID + Emb.',159,1657]];
      paint({options,heading:'What do longer histories cost?',
        summary:'Adding UID and dense inputs increases mean update time by <strong>14.3%</strong>. Peak allocation rises by <strong>1,008 MiB</strong>, including 513 MiB for frozen content vectors.',
        visual:table(['Inputs','Time / update','Peak memory'],cost.map(([m,t,v])=>[m,`<span class="band">${t.toFixed(2)} ms<i style="width:${t/159*100}%;background:var(--blue)"></i></span>`,`<span class="band">${v.toLocaleString('en-US')} MiB<i style="width:${v/1657*100}%;background:var(--teal)"></i></span>`])),
        caption:'MIND · Four-layer TIGER · 20 timed updates · Effective batch size 64. Both runs optimize only the SID objective to isolate input overhead.',
        link:pdf(12,'Cost of longer histories'),columns:['Inputs','Time per update (ms)','Peak allocation (MiB)'],rows:cost,file:'mind-training-cost'});
      return;
    }
    const time=(n,c)=>n===null?'—':`<span class="band">${n.toFixed(3)}<i style="width:${n/7*100}%;background:var(--${c})"></i></span>`;
    paint({options,heading:'How much time does fusion add?',
      summary:'On MIND the UID head takes <strong>1.789 ms</strong> per request. Fusion takes <strong>5.461 ms</strong> with history KV caching, 20.1% less than running SASRec and TIGER independently.',
      visual:table(['Model','NDCG@10 ↑','No cache ↓','KV cache ↓'],d.latency.map(([m,q,t,k])=>[m,fixed(q),time(t,'muted'),time(k,'teal')])),
      caption:'MIND · Milliseconds per request · Batch 1 · A100 80 GB PCIe · FP32 · CUDA Graphs · 50 warm-ups and 1,000 timed requests per mode. A dash marks an unreported measurement.',
      link:pdf(11,'Table 6 · Inference latency'),columns:['Model','NDCG@10','No cache (ms)','KV cache (ms)'],rows:d.latency,file:'mind-latency'
    });
  }

  function recif(){
    const idx=settings.recMetric,metric=d.recMetrics[idx];
    const separate=settings.recRun===1;
    const task=separate?'Video':recTasks[settings.task];
    const options=controls('recRun','RecIF experiment',['Main results','Video decoding'])+
      (separate?'':controls('task','RecIF task',recTasks))+controls('recMetric','RecIF metric',d.recMetrics);
    const rows=separate?d.video.map(r=>[r[0],[r[idx+1]]]):d.recModels.map((m,j)=>[m,[d.rec[task][idx][j]]]);
    const numbers=rows.map(r=>fixed(r[1][0]));
    const finding=separate?
      `Ranking the union by SID score changes ${metric} from <strong>${numbers[1]}</strong> to <strong>${numbers[2]}</strong>. The UID head found relevant videos outside the SID beam on 1,456 of 38,781 requests.`:
      `MUSERec-1B scores <strong>${numbers[9]}</strong> on ${task} ${metric}, compared with <strong>${numbers[8]}</strong> for Pangu-1B. Across all four tasks, MUSERec-1B improves 9 of 12 metrics.`;
    const meaning=idx===2?'Recall measures the fraction of relevant items recovered.':'Pass measures whether at least one relevant item appears in the list.';
    paint({options,heading:separate?'Can UID retrieval widen the beam’s coverage?':'How does the 1B model transfer?',
      summary:finding,visual:bars(rows,metric,separate?'Decoding':'Model',false),
      caption:(separate?'Separate Video run · One checkpoint · Both proposal lists share the same requests. ':
        'RecIF · The first eight baselines come from OpenOneRec. Both in-house models use a Pangu backbone and omit the dense input. ')+meaning,
      link:separate?pdf(13,'Table 8 · Video decoding'):pdf(12,'Table 7 · Four tasks'),
      columns:['Experiment','Task','Model or decoding','Metric','Score'],
      rows:rows.map(([m,v])=>[separate?'Separate decoding':'Main results',task,m,metric,v[0]]),file:'recif-'+(separate?'decoding':task)+'-'+metric
    });
  }

  const renderers=[ranking,inputs,training,fusion,efficiency,recif];
  topics.forEach((button,i)=>button.onclick=()=>{
    topic=i;
    topics.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
    renderers[topic]();
  });
  filters.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target)return;
    const group=target.parentElement;
    settings[group.dataset.setting]=[...group.children].indexOf(target);
    renderers[topic]();
  });
  document.getElementById('csv').onclick=()=>{
    const csv=exportRows.map(row=>row.map(val=>`"${String(val??'').replaceAll('"','""')}"`).join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.download=filename;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  ranking();
})();
