/* ---------- Fer9 (suppléments de prix) ---------- */
let fer9s=store.get('gt_fer9',[]);
const FF={per:'tout',jour:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),annee:String(new Date().getFullYear()),liv:'Tous',cli:''};
function syncFer9(t){fer9s=fer9s.filter(x=>x.tid!==t.id);(t.fer9||[]).forEach((x,i)=>{const m=f9m(x);if(!m)return;fer9s.push({id:t.id+'-f'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,client:String(x.cl||'').trim()||'—',motif:String(x.mo||'').trim(),m})});store.set('gt_fer9',fer9s)}
function f9Filtered(P){P=P||FF;const q=ck(P.cli);return fer9s.filter(e=>inP(e.date,P)&&(P.liv==='Tous'||!P.liv||e.livreur===P.liv)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}
function f9Group(rows,key){const M=new Map();rows.forEach(e=>{const k=key(e);const o=M.get(k)||{k,n:0,q:0,m:0,last:'',motifs:new Set()};o.n++;o.m+=e.m;if(e.date>o.last)o.last=e.date;if(e.motif)o.motifs.add(e.motif);M.set(k,o)});return [...M.values()].sort((a,b)=>b.m-a.m)}
