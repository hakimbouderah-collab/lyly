const TARIFFS = [
['IL75/DS90/IL75',1000,1000,37.85],
['DS90/DS90/DS90',1000,1000,41.86],
['DS90/DS130/DS90',1000,1000,49.17],
['TB125/DS90/DS90',1000,1000,49.52],
['TB125/DS130/DS90',1000,1000,56.83],
['DS110/DS110/DS110',1000,1000,49.97],
['DS110/DS130/DS110',1000,1000,53.84],
['TB125/DS110/DS110',1000,1000,55.30],
['TB125/DS130/DS110',1000,1000,59.17],
['PLAQUE TB125/DS130/DS110',622,671,23.93],
['PLAQUE TB125/DS130/DS110',835,955,45.72],
['DS120/DS120/DS120',1000,1000,54.51],
['DS120/DS130/DS120',1000,1000,56.45],
['TB125/DS120/DS120',1000,1000,58.54],
['TB125/DS130/DS120',1000,1000,60.47],
['DS130/DS120/DS130',1000,1000,57.12],
['TB135/DS120/DS130',1000,1000,61.42],
['TE135/FL125/TE135',1000,1000,59.40],
['TB135/FL125/TE135',1000,1000,63.04],
['KE135/FL125/TE135',1000,1000,63.56],
['SM135/DS120/DS130',1000,1000,63.56],
['TB135/DS120/SM135',1000,1000,69.24],
['PLAQUE TB135/DS120/SM135',1000,910,60.84],
['SKB135/DS120/SM135',1000,1000,73.51],
['TB135/HS135/SM135',1000,1000,73.42],
['KE135/FL125/KE135',1000,1000,72.93],
['TB135/DS120/SM135',1000,1000,69.24],
['SM135/DS120/SM135',1000,1000,68.37],
['SM135/HS135/SM135',1000,1000,72.48],
['SKB135/HS150/SM135',1000,1000,80.72],
['SM135/HS150/SM135',1000,1000,75.59],
['DS90/DS90/DS90/DS90/DS90',1000,1000,68.15],
['PLAQUE 1020x1080 DS90/DS90/DS90/DS90/DS90',1020,1080,73.41],
['PLAQUE 970x970 DS90/DS90/DS90/DS90/DS90',970,970,62.70],
['TB125/DS90/DS90/DS90/DS90',1000,1000,75.65],
['DS110/DS110/DS110/DS110/DS110',1000,1000,81.36],
['TB125/DS110/DS110/DS110/DS110',1000,1000,86.58],
['DS120/DS120/DS120/DS120/DS120',1000,1000,88.76],
['TB125/DS120/DS120/DS120/DS120',1000,1000,92.70],
['TE135/FL125/TE135/FL125/TE135',1000,1000,96.29],
['TB135/FL125/TE135/FL125/TE135',1000,1000,101.76],
['SM135/DS120/DS130/DS120/DS130',1000,1000,97.17],
['SM135/DS120/DS120/DS120/SM135',1000,1000,102.38],
['TB135/DS120/DS130/DS120/SM135',1000,1000,104.27],
['SKB135/DS120/DS130/DS120/SM135',1000,1000,108.66]
];
const FLUTES={E:1.5,B:3,C:4,BE:4.5,BC:7};
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>n.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const tariffSearch=$('tariffSearch'), suggestionBox=$('tariffSuggestions');
let selectedTariffIndex=0;
function normalize(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function tariffLabel(r,i){return `${String(i+1).padStart(2,'0')} - ${r[0]} (${r[1]} × ${r[2]} mm) - ${fmt(r[3])} DA`;}
function selectTariff(i){selectedTariffIndex=i;tariffSearch.value=tariffLabel(TARIFFS[i],i);suggestionBox.hidden=true;tariffSearch.setAttribute('aria-expanded','false');$('tariffStatus').textContent=`Référence sélectionnée : ${i+1}/${TARIFFS.length}`;calculate();}
function renderTariffSuggestions(query=''){
 const terms=normalize(query).split(/\s+/).filter(Boolean);
 const matches=TARIFFS.map((r,i)=>({r,i,label:tariffLabel(r,i)})).filter(x=>{const hay=normalize(x.label);return !terms.length||terms.every(t=>hay.includes(t));}).slice(0,30);
 suggestionBox.replaceChildren();
 if(!matches.length){const empty=document.createElement('div');empty.className='suggestion';empty.textContent='Aucune référence trouvée';suggestionBox.appendChild(empty);}
 else matches.forEach(({i,label})=>{const b=document.createElement('button');b.type='button';b.className='suggestion';b.setAttribute('role','option');b.textContent=label;b.addEventListener('click',()=>selectTariff(i));suggestionBox.appendChild(b);});
 suggestionBox.hidden=false;tariffSearch.setAttribute('aria-expanded','true');
}
tariffSearch.addEventListener('focus',()=>renderTariffSuggestions(tariffSearch.value===tariffLabel(TARIFFS[selectedTariffIndex],selectedTariffIndex)?'':tariffSearch.value));
tariffSearch.addEventListener('input',()=>renderTariffSuggestions(tariffSearch.value));
tariffSearch.addEventListener('keydown',e=>{if(e.key==='Escape'){suggestionBox.hidden=true;tariffSearch.setAttribute('aria-expanded','false');}if(e.key==='Enter'){e.preventDefault();const first=suggestionBox.querySelector('button.suggestion');if(first)first.click();}});
document.addEventListener('click',e=>{if(!e.target.closest('.supplier-search')){suggestionBox.hidden=true;tariffSearch.setAttribute('aria-expanded','false');}});
tariffSearch.value=tariffLabel(TARIFFS[0],0);$('tariffStatus').textContent=`${TARIFFS.length} références fournisseur disponibles`;
function num(id,label,optional=false){const s=$(id).value.trim().replace(',','.');if(!s&&optional)return 0;if(!s||!Number.isFinite(Number(s))||Number(s)<(optional?0:Number.MIN_VALUE))throw Error(`${label} : saisissez une valeur valide${optional?' (zéro ou plus)':' supérieure à zéro'}.`);return Number(s);}
function show(id,value){$(id).textContent=value;}
function calculate(){try{
 const r=TARIFFS[selectedTariffIndex],plateArea=r[1]*r[2]/1e6,priceM2=r[3]/plateArea;let laize,cut;
 if($('direct').checked){laize=num('dw','Laize');cut=num('dc','Longueur de coupe');if($('add15Direct').checked){laize+=15;cut+=15;}}
 else{
  const L=num('L','Longueur'),W=num('W','Largeur'),H=num('H','Hauteur'),flute=$('flute').value;
  if(!flute||!Object.prototype.hasOwnProperty.call(FLUTES,flute))throw Error('Veuillez choisir un type de cannelure.');
  const e=FLUTES[flute],type=$('product').value;
  if(type==='Caisse américaine'){const glue=num('glue','Patte de colle',true),flaps=Number($('flaps').value),comp=Number($('comp').value);laize=W+H+comp*flaps;cut=2*(L+W)+glue;}
  else if(type==='Barquette à double rabat'){laize=L+2*(2*H-e+1.5*e+2*e);cut=W+2*H;}
  else if(type==='Caisse carton à rabats recouvrants'){laize=2*W+H;cut=2*(L+W)+35;}
  else if(type==='Boîte avec fermenteur automatique'){const tongue=num('tongue','Langue du fermenteur'),autoGlue=num('autoGlue','Patte de colle');laize=H+(W/2)+(W/5)+W-e+tongue;cut=2*(L+W)+autoGlue;}
  else throw Error('Type de fabrication non reconnu.');
  if($('add15Normal').checked){laize+=15;cut+=15;}
 }
 const area=laize*cut/1e6,cost=area*priceM2;
 show('platePrice',`${fmt(r[3])} DA HT`);show('priceM2',`${fmt(priceM2)} DA/m²`);show('outLaize',`${fmt(laize)} mm`);show('outCut',`${fmt(cut)} mm`);show('area',`${fmt(area,6)} m²`);show('cost',`${fmt(cost)} DA`);show('tariffInfo',`Plaque : ${r[1]} × ${r[2]} mm | Prix HT : ${fmt(r[3])} DA`);show('error','');
 }catch(e){['platePrice','priceM2','outLaize','outCut','area','cost'].forEach(id=>show(id,'—'));show('error',e.message);}}
function sync(){
 const direct=$('direct').checked;
 $('dw').disabled=!direct;$('dc').disabled=!direct;
 const type=$('product').value;
 const isAutoBox=type==='Boîte avec fermenteur automatique';
 const isAmerican=type==='Caisse américaine';
 const usesVariableGlue=isAmerican;
 // Le champ standard de patte de colle est masqué pour le fermenteur :
 // ses deux paramètres dédiés sont affichés à sa place uniquement.
 $('glueField').hidden=isAutoBox;
 $('glueField').style.opacity=usesVariableGlue?'1':'.55';
 $('glue').disabled=!usesVariableGlue;
 if(type==='Caisse carton à rabats recouvrants'){
   $('glue').value='35';
   $('glueField').querySelector('label').textContent='Patte de colle (fixe)';
 }else{
   $('glueField').querySelector('label').textContent='Patte de colle (mm)';
   if(type==='Barquette à double rabat')$('glue').value='35';
 }
 $('autoBoxFields').hidden=!isAutoBox;
 ['flaps','comp'].forEach(id=>{
   const field=$(id).closest('.field');
   if(field)field.style.opacity=isAmerican?'1':'.45';
   $(id).disabled=!isAmerican;
 });
}
function reset(){selectTariff(0);$('product').value='Caisse américaine';['L','W','H'].forEach(id=>$(id).value='');$('glue').value='35';$('flute').value='';$('flaps').value='2';$('comp').value='0';$('direct').checked=false;$('add15Normal').checked=false;$('add15Direct').checked=false;$('dw').value='551';$('dc').value='1435';$('thickness').value='';$('tongue').value='25';$('autoGlue').value='25';sync();calculate();}
['product','L','W','H','glue','flute','flaps','comp','dw','dc','direct','add15Normal','add15Direct','tongue','autoGlue'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='flute'){$('thickness').value=$('flute').value?String(FLUTES[$('flute').value]).replace('.',',')+' mm':'';if($('flute').value==='BE')$('comp').value='1';else if($('flute').value==='BC')$('comp').value='2';else if($('flute').value)$('comp').value='0';}sync();calculate();}));
$('calc').addEventListener('click',calculate);$('reset').addEventListener('click',reset);sync();calculate();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
