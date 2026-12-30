// A trefoil drawn as three depth-sorted bundles of fine strands.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const palette = ['#be1937','#1756ae','#008175'];
const legend = [...document.querySelectorAll('figcaption button')];
const segments = [];
for(let group=0;group<3;group++){
  for(let j=0;j<31;j++){
    const v=(j-15)/15;
    let last;
    for(let i=0;i<=540;i++){
      const t=2*Math.PI*i/540;
      const phase=group*2*Math.PI/3+t*2+v*.78;
      const radius=235+106*Math.cos(3*t)+70*Math.cos(phase);
      const a=2*t+.13*Math.sin(phase)+.12;
      const p=[540+radius*Math.sin(a)*1.21,470+radius*Math.cos(a)*1.09,150*Math.sin(3*t)+72*Math.sin(phase)];
      if(last) segments.push({a:last,b:p,z:p[2],group,j,i});
      last=p;
    }
  }
}
segments.sort((a,b)=>a.z-b.z);
function draw(active=-1){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const {a,b,z,group,j,i} of segments){
    const focus=active===-1||active===group;
    ctx.globalAlpha=focus?.59+z/660:.075;
    ctx.strokeStyle=palette[group];
    ctx.lineWidth=j%6===0?2.7:1.3;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    if(j%6===0 && (i+j*3)%27===0){
      ctx.fillStyle=palette[group];
      ctx.beginPath();ctx.arc(b[0],b[1],3.9,0,2*Math.PI);ctx.fill();
    }
  }
}
draw();
let selected=-1;
legend.forEach((button,i)=>{
  button.onpointerenter=()=>draw(i);
  button.onpointerleave=()=>draw(selected);
  button.onclick=()=>{
    selected=selected===i?-1:i;
    legend.forEach((b,j)=>b.setAttribute('aria-pressed',j===selected));
    draw(selected);
  };
});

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
