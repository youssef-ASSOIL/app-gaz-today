/* ---------- Charges : dépenses payées par la caisse du dépôt (mécanique, pièces, carburant, primes de voyage remorque…) ---------- */
let chgs=store.get('gt_chg',[]);
const CHG_CATS=['meca','pieces','carbu','primeRem','salaire','fournisseur','transport','autre'];
const primeRemDef=()=>num(tarifs.primeRem!==undefined?tarifs.primeRem:100);
const remNames=()=>[...new Set(stk.filter(e=>e.k==='rem'&&e.rem).map(e=>e.rem))].sort();
const chgVehicules=()=>['Dépôt',...CAMIONS,...remNames().filter(n=>!CAMIONS.includes(n))];
function addChg(e){const s=stById(e.sid);
 const x={id:'c'+Date.now()+Math.random().toString(36).slice(2,5),date:e.date||todayISO(),cat:CHG_CATS.includes(e.cat)?e.cat:'autre',veh:String(e.veh||'Dépôt'),sid:s?s.id:'',benef:s?s.nom:String(e.benef||'').trim(),lib:String(e.lib||'').trim(),m:num(e.m),mode:DEP_MODES.includes(e.mode)?e.mode:'esp',src:e.src||'manuel',rid:e.rid||'',photo:e.photo||''};
 chgs.push(x);store.set('gt_chg',chgs);refresh();return x}
function delChg(id){chgs=chgs.filter(x=>x.id!==id||x.src==='remorque'||x.src==='fournisseur'||x.src==='paie');store.set('gt_chg',chgs);refresh()}
const getChgs=()=>chgs;

/* paie : la sortie de caisse d'un salaire / d'une avance est gérée depuis la page Paie */
function setPaieChg(rid,e){chgs=chgs.filter(x=>!(x.src==='paie'&&x.rid===rid));if(e)return addChg({...e,src:'paie',rid});store.set('gt_chg',chgs);refresh();return null}
