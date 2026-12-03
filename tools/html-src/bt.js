/* ---------- Achats / ventes / échanges + stock des bouteilles ---------- */
let bts=store.get('gt_bt',[]);
const BF={per:'tout',jour:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),annee:String(new Date().getFullYear()),liv:'Tous',k:'Tous'};
const BKL={achat:'bkA',vente:'bkV',echange:'bkE',inventaire:'bkI'};
function syncBt(t){bts=bts.filter(x=>x.tid!==t.id);(t.bt2||[]).forEach((x,i)=>{const r=btRow(x);if(!r.d.some(v=>v))return;
 bts.push({id:t.id+'-b'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,k:r.k,ty:r.ty,q:r.q,o:x.k==='echange'?BS.reduce((a,s)=>(a[s]=num((x.o||[])[s]),a),[0,0,0,0]):null,n:x.k==='echange'?BS.reduce((a,s)=>(a[s]=num((x.n||[])[s]),a),[0,0,0,0]):null,d:r.d,val:r.val,m:r.m,p:r.p||0,gain:r.gain,net:r.net,...(r.cr?{cr:1,cl:r.cl,cid:x.cid||'',av:r.av,reste:r.reste}:{}),...(r.don?{don:1,cl:r.cl,cid:x.cid||''}:{}),src:'tournee'})});store.set('gt_bt',bts)}
function btFiltered(P){P=P||BF;return bts.filter(e=>e.k!=='inventaire'&&inP(e.date,P)&&(!P.liv||P.liv==='Tous'||e.livreur===P.liv)&&(!P.k||P.k==='Tous'||e.k===P.k)).sort((a,b)=>b.date.localeCompare(a.date))}
const btDetail=(e,l)=>e.k==='echange'?`${tr('donne',l)} ${BS.filter(s=>e.o[s]).map(s=>e.o[s]+' × '+typL(TYPES[s],l)).join(' + ')||'0'} → ${tr('recu',l)} ${BS.filter(s=>e.n[s]).map(s=>e.n[s]+' × '+typL(TYPES[s],l)).join(' + ')||'0'}${num(e.p)?' · '+tr('suppE',l)+' +'+fm(num(e.p)):''}`:e.k==='inventaire'?BS.map(s=>typL(TYPES[s],l)+' '+(e.compte?e.compte[s]:'')).join(' · '):`${e.q} × ${typL(TYPES[e.ty],l)}`;
function btByLiv(rows){const M=new Map();rows.forEach(e=>{const k=e.livreur||'—';const o=M.get(k)||{k,n:0,ach:0,ven:0,venV:0,ech:0,gain:0};o.n++;if(e.k==='achat')o.ach+=e.m;else if(e.k==='vente'){o.ven+=e.m;o.venV+=e.val}else if(e.k==='echange')o.ech+=e.gain;o.gain+=e.gain;M.set(k,o)});return [...M.values()].sort((a,b)=>a.gain-b.gain)}
function btStock(){const S={};BS.forEach(s=>S[s]={inv:0,ach:0,ven:0,ech:0,am:0,tot:0,cli:0,dep:0,val:0});
 bts.forEach(e=>BS.forEach(s=>{const v=e.d[s]||0;if(!v)return;if(e.k==='inventaire')S[s].inv+=v;else if(e.k==='achat')S[s].ach+=v;else if(e.k==='vente')S[s].ven-=v;else S[s].ech+=v}));
 amers.forEach(e=>{if(S[e.ty])S[e.ty].am+=e.q});
 const VB=vBal();VB.forEach(b=>BS.forEach(s=>{if(b.t[s]>0)S[s].cli+=b.t[s]}));
 BS.forEach(s=>{const o=S[s];o.tot=o.inv+o.ach-o.ven+o.ech-o.am;o.dep=o.tot-o.cli;o.val=o.tot*bVal(s)});return S}
