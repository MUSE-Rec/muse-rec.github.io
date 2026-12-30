const palette = ['#be1937','#1756ae','#008175'];
// Values are rounded to the precision of the report. Gains use unrounded estimates.
const datasets=[
  {metric:'NDCG@10',labels:['SASRec + Emb.','UID head','SID head','Fixed fusion'],scores:[.0914,.0932,.0868,.1016],
   caption:'News recommendation · mean over five seeds',
   finding:'The UID head leads on MIND. Combining both scores improves NDCG@10 by 11.22% over SASRec with the same content embeddings.'},
  {metric:'NDCG@10',labels:['SASRec + Emb.','UID head','SID head','Fixed fusion','Learned fusion'],scores:[.0313,.0341,.0162,.0303,.0358],
   caption:'Amazon Beauty 2014 · complete 5-core release · mean over five seeds',
   finding:'The SID head scores less than half as high as the UID head on its own. On unseen product transitions, adding SID scores to a learned ranker improves NDCG@10 by 13.33% with the candidate list held fixed.'},
  {metric:'Pass@32',labels:['UID head','SID head','Union, SID score'],scores:[.0583,.1767,.1958],
   caption:'RecIF-Video · separate MUSERec-1B decoding experiment · 38,781 requests',
   finding:'Here the SID head leads. UID retrieval still finds relevant videos missed by the SID beam on 3.75% of requests. Ranking the union by SID score lifts Pass@32 from 0.1767 to 0.1958.'}
];
const tabs=[...document.querySelectorAll('.options button')];
function show(index){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  const {metric,labels,scores,caption,finding}=datasets[index];
  const chart=labels.map((name,i)=>{
    const color=name.startsWith('UID')?palette[0]:name.startsWith('SID')?palette[1]:name.startsWith('SAS')?'#82909f':palette[2];
    return '<div class="row">'+name+'<i><span style="background:'+color+';width:'+100*scores[i]/Math.max(...scores)+'%"></span></i><b>'+scores[i].toFixed(4)+'</b></div>';
  }).join('');
  document.querySelector('#plot').innerHTML='<div class="metric">'+metric+' ↑</div>'+chart+'<p class="caption">'+caption+'</p><p>'+finding+'</p>';
}
tabs.forEach((button,i)=>button.onclick=()=>show(i));
show(0);
const copy=document.querySelector('#copy');
copy.onclick=async()=>{
  const bib=document.querySelector('#bib');
  try{await navigator.clipboard.writeText(bib.textContent);copy.textContent='Copied';}
  catch{window.getSelection().selectAllChildren(bib);copy.textContent='Select & copy';}
  setTimeout(()=>copy.textContent='Copy BibTeX',2000);
};

// Target ranks in Figure 1c come from the independent-model motivation study.
const cases=[
  ['football','Football','Football article','2nd','5th','1st','Neither model put the article first. Together, they did.'],
  ['health','Health & lifestyle','Weight loss','16th','9th','7th','The semantic model already found the article in its top ten. The identity score helped move it up two more places.'],
  ['housing','Housing & finance','Tiny house','12th','17th','10th','Both models missed the article in their top ten. Combining their scores brought it into view.']
];
function select(group, update){
  const controls=[...document.querySelectorAll(group+' button')];
  controls.forEach((button,i)=>button.onclick=()=>{
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    update(i);
  });
}
select('.switch',i=>{
  const [scene,before,after,u,s,f,why]=cases[i];
  document.querySelector('#scene').src='assets/'+scene+'.svg';
  for(const [id,value] of Object.entries({before,after,why}))document.getElementById(id).textContent=value;
  document.querySelectorAll('.ranks b').forEach((b,j)=>b.textContent=[u,s,f][j]);
});

// Simulated scores on a fixed three-product union. Recompute the ranks from the values.
const products=[
 ['Cotton pads','Often bought with the cleanser',.95,-5.9,'#2f627f'],
 ['Gentle face cream','A popular pairing and a close match',.84,-2.2,'#15796f'],
 ['Rose face mist','Shares the rose theme',.30,-.5,'#b23956']
];
const explanation=[
 'Cotton pads win on purchase patterns. People who buy this cleanser often buy them too.',
 'Rose face mist wins on semantic similarity. Its codes overlap with those of the rose cleanser.',
 'Gentle face cream comes second on both lists. Its two strong scores give it the highest average.'
];
const normalizers=[2,3].map(k=>{
  const mean=products.reduce((s,p)=>s+p[k],0)/products.length;
  const sd=Math.sqrt(products.reduce((s,p)=>s+(p[k]-mean)**2,0)/products.length);
  return p=>(p[k]-mean)/sd;
});
function productIcon(i,color){
 const d=['<ellipse cx="28" cy="31" rx="19" ry="12"/><ellipse cx="28" cy="26" rx="19" ry="12"/><ellipse cx="28" cy="21" rx="19" ry="12"/>',
 '<rect x="8" y="20" width="40" height="25" rx="7"/><rect x="7" y="13" width="42" height="9" rx="3"/><path d="M20 32h16M23 36h10"/>',
 '<rect x="16" y="17" width="24" height="33" rx="5"/><path d="M22 17V8h12v9M28 8V4h13M23 30h10m-10 4h10"/>'][i];
 return '<svg aria-hidden="true" viewBox="0 0 56 56" fill="#fff" stroke="'+color+'" stroke-width="2">'+d+'</svg>';
}
function sortProducts(rule){
 const ranked=products.map((p,i)=>{
   const [a,b]=normalizers.map(fn=>fn(p));
   return {p,i,scores:[a,b,(a+b)/2]};
 }).sort((a,b)=>b.scores[rule]-a.scores[rule]);
 const heading=['UID','SID','Fusion'].map((name,k)=>'<span class="'+(k===rule?'active':'')+'">'+name+'</span>').join('');
 document.querySelector('#products').innerHTML='<div class="product keys"><span>Ranked products</span>'+heading+'</div>'+ranked.map(({p,i,scores},j)=>
 '<div class="product"><div><b>'+(j+1)+'</b>'+productIcon(i,p[4])+'<span>'+p[0]+'<small>'+p[1]+'</small></span></div>'+
 scores.map((n,k)=>'<span class="'+(k===rule?'active':'')+'">'+(n>0?'+':'')+n.toFixed(2)+'</span>').join('')+'</div>').join('');
 document.querySelector('#reason').textContent=explanation[rule];
}
select('.rules',sortProducts);
sortProducts(2);
