/* ---------- Dépôt (comptoir) : ventes, achats et échanges faits au dépôt pendant la journée ---------- */
/* k : recharge  = le client donne un vide et prend une pleine      → pleines −q, vides +q, encaissé +montant
       complete  = bouteille pleine vendue avec son emballage      → pleines −q,           encaissé +montant
       achatVi   = le dépôt achète une bouteille vide (emballage)  → vides +q,             décaissé −montant
       achatPl   = le dépôt achète une bouteille pleine            → pleines +q,           décaissé −montant
       echange   = échange d'emballages : reçus o[] / donnés n[]   → vides +o −n,          encaissé +supplément */
let deps=store.get('gt_dep',[]);
const DEPK=['recharge','complete','achatVi','achatPl','echange'];
const DEP_MODES=['esp','chq','vir'];
const depDefPU=(k,ty)=>k==='recharge'?num(tarifs.gaz[ty]):k==='complete'?num(tarifs.gaz[ty])+num(tarifs.cons[ty]):k==='achatVi'?num(tarifs.cons[ty]):k==='achatPl'?num(tarifs.gaz[ty])+num(tarifs.cons[ty]):0;
function depEffect(e){const pl=z5(),vi=z5();let cash=0;const q=num(e.q),ty=+e.ty;
 if(e.k==='recharge'){pl[ty]-=q;vi[ty]+=q;cash=num(e.m)}
 else if(e.k==='complete'){pl[ty]-=q;cash=num(e.m)}
 else if(e.k==='achatVi'){vi[ty]+=q;cash=-num(e.m)}
 else if(e.k==='achatPl'){pl[ty]+=q;cash=-num(e.m)}
 else if(e.k==='echange'){(e.o||[]).forEach((v,i)=>vi[BS[i]]+=num(v));(e.n||[]).forEach((v,i)=>vi[BS[i]]-=num(v));cash=num(e.m)}
 return{pl,vi,cash}}
function addDep(e){const x={id:'d'+Date.now()+Math.random().toString(36).slice(2,5),date:e.date||todayISO(),heure:e.heure||new Date().toTimeString().slice(0,5),k:e.k,ty:+e.ty||0,q:num(e.q),pu:num(e.pu),m:num(e.m),o:(e.o||[]).map(num),n:(e.n||[]).map(num),client:String(e.client||'').trim(),cid:e.cid||'',mode:DEP_MODES.includes(e.mode)?e.mode:'esp',note:String(e.note||'').trim(),par:String(e.par||'').trim()};
 deps.push(x);store.set('gt_dep',deps);refresh();return x}
function delDep(id){deps=deps.filter(x=>x.id!==id);store.set('gt_dep',deps);refresh()}
const getDeps=()=>deps;
function depDetail(e){if(e.k==='echange'){const f=a=>(a||[]).map((v,i)=>num(v)?num(v)+' × '+typL(TYPES[BS[i]]):'').filter(Boolean).join(' + ')||'—';return f(e.o)+' → '+f(e.n)}return num(e.q)+' × '+typL(TYPES[+e.ty])+(e.pu?' · '+fm(e.pu):'')}
