/* ---------- L3amer (bouteille vendue avec son emballage) ---------- */
let amers=store.get('gt_amer',[]);
const AF={per:'tout',jour:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),annee:String(new Date().getFullYear()),liv:'Tous',cli:'',ty:'Tous'};
function syncAmer(t){amers=amers.filter(x=>x.tid!==t.id);(t.amer||[]).forEach((x,i)=>{const q=num(x.q),pu=num(x.pu);if(!q||!pu)return;const g=tarifs.gaz[+x.ty]||0;amers.push({id:t.id+'-a'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,client:String(x.cl||'').trim()||'—',ty:+x.ty,q,pu,m:q*pu,gaz:q*g,emb:q*pu-q*g})});store.set('gt_amer',amers)}
function amFiltered(P){P=P||AF;const q=ck(P.cli);return amers.filter(e=>inP(e.date,P)&&(!P.liv||P.liv==='Tous'||e.livreur===P.liv)&&(!P.ty||P.ty==='Tous'||e.ty===+P.ty)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}
function amGroup(rows,key){const M=new Map();rows.forEach(e=>{const k=key(e);const o=M.get(k)||{k,n:0,q:0,m:0,emb:0,last:''};o.n++;o.q+=e.q;o.m+=e.m;o.emb+=e.emb;if(e.date>o.last)o.last=e.date;M.set(k,o)});return [...M.values()].sort((a,b)=>b.m-a.m)}
