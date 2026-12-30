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
