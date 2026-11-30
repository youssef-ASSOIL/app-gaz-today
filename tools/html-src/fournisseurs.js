/* ---------- Fournisseurs : ceux à qui la société doit de l'argent (pièces, pneus, mécanique…) ---------- */
let fours=store.get('gt_four',null)||[];
let ffacs=store.get('gt_ffac',[]),fpays=store.get('gt_fpay',[]);
const FOUR_ACT=['pieces','pneus','meca','carbu','gaz','controle','fer','autre'];
const fById=id=>fours.find(f=>f.id===id);
function fCheck(nom,except){const n=String(nom||'').trim();if(!n)return tr('qReq');const o=fours.find(f=>f.id!==except&&ck(f.nom)===ck(n));return o?tr('cliExists').replace('{id}',o.id):''}
function addFour(f){const err=fCheck(f.nom);if(err)return{err};const x={id:nextId(fours,'F',3),nom:String(f.nom).trim(),act:FOUR_ACT.includes(f.act)?f.act:'autre',tel:String(f.tel||'').trim(),adr:String(f.adr||'').trim(),ice:String(f.ice||'').trim(),code:String(f.code||'').trim(),note:String(f.note||'').trim(),actif:true,cree:todayISO()};
 fours.push(x);store.set('gt_four',fours);refresh();return{f:x}}
function updFour(id,f){const x=fById(id);if(!x)return{err:'?'};if(f.nom!==undefined&&String(f.nom).trim()!==x.nom){const err=fCheck(f.nom,id);if(err)return{err};x.nom=String(f.nom).trim()}
 ['tel','adr','ice','code','note'].forEach(k=>{if(f[k]!==undefined)x[k]=String(f[k]).trim()});if(f.act&&FOUR_ACT.includes(f.act))x.act=f.act;if(f.actif!==undefined)x.actif=!!f.actif;
 store.set('gt_four',fours);refresh();return{f:x}}
const facTotals=lines=>{const ht=(lines||[]).reduce((a,l)=>a+num(l.q)*num(l.pu),0);return Math.round(ht*100)/100};
function facCalc(e){const S=facTotals(e.lignes),tva=num(e.tvaP),r=x=>Math.round(x*100)/100;
 const ht=e.ttcMode?r(S/(1+tva/100)):S,ttc0=e.ttcMode?S:r(S*(1+tva/100)),frais=num(e.frais);return{ht,tvaM:r(ttc0-ht),ttc0,frais,net:r(ttc0+frais)}}
function saveFac(e){const C=facCalc(e),tva=num(e.tvaP),ht=C.ht,ttc=e.ttc!==undefined&&e.ttc!==''?num(e.ttc):C.net;
 const x={id:e.id||'ff'+Date.now(),fid:e.fid,date:e.date||todayISO(),num:String(e.num||'').trim(),veh:String(e.veh||''),bl:String(e.bl||'').trim(),ttcMode:!!e.ttcMode,frais:num(e.frais),fraisLib:String(e.fraisLib||'').trim(),lignes:(e.lignes||[]).filter(l=>String(l.des||'').trim()||num(l.q)||num(l.pu)).map(l=>({code:String(l.code||'').trim(),des:String(l.des||'').trim(),q:num(l.q),pu:num(l.pu)})),ht,tvaP:tva,ttc,ech:e.ech||'',files:e.files||[],note:String(e.note||'').trim()};
 const i=ffacs.findIndex(f=>f.id===x.id);if(i>=0)ffacs[i]=x;else ffacs.push(x);store.set('gt_ffac',ffacs);refresh();return x}
function delFac(id){ffacs=ffacs.filter(f=>f.id!==id);store.set('gt_ffac',ffacs);fpays.forEach(p=>{if(p.fac===id)p.fac=''});store.set('gt_fpay',fpays);refresh()}
function savePay(e){const x={id:e.id||'fp'+Date.now(),fid:e.fid,date:e.date||todayISO(),m:num(e.m),mode:['esp','chq','vir','eff'].includes(e.mode)?e.mode:'esp',ref:String(e.ref||'').trim(),banque:String(e.banque||'').trim(),fac:e.fac||'',caisse:!!e.caisse,files:e.files||[],note:String(e.note||'').trim()};
 const i=fpays.findIndex(p=>p.id===x.id);if(i>=0)fpays[i]=x;else fpays.push(x);store.set('gt_fpay',fpays);
 chgs=chgs.filter(c=>c.fpay!==x.id);if(x.caisse){const f=fById(x.fid);chgs.push({id:'c'+Date.now(),date:x.date,cat:'fournisseur',veh:'Dépôt',sid:'',benef:f?f.id+' · '+f.nom:'',lib:(x.ref||tr('paieFour')),m:x.m,mode:x.mode==='eff'?'chq':x.mode,src:'fournisseur',fpay:x.id,rid:'',photo:''})}store.set('gt_chg',chgs);
 refresh();return x}
function delPay(id){fpays=fpays.filter(p=>p.id!==id);store.set('gt_fpay',fpays);chgs=chgs.filter(c=>c.fpay!==id);store.set('gt_chg',chgs);refresh()}
/* solde et état de chaque facture (paiements liés d'abord, puis le reste du plus ancien au plus récent) */
function fourAcc(fid){const F=ffacs.filter(f=>f.fid===fid).sort((a,b)=>a.date.localeCompare(b.date)),Pz=fpays.filter(p=>p.fid===fid).sort((a,b)=>a.date.localeCompare(b.date));
 const paid={};F.forEach(f=>paid[f.id]=0);let free=0;
 Pz.forEach(p=>{if(p.fac&&paid[p.fac]!==undefined){const f=F.find(x=>x.id===p.fac),r=Math.max(0,f.ttc-paid[f.id]),u=Math.min(r,p.m);paid[f.id]+=u;free+=p.m-u}else free+=p.m});
 F.forEach(f=>{const r=Math.max(0,f.ttc-paid[f.id]),u=Math.min(r,free);paid[f.id]+=u;free-=u});
 const tot=F.reduce((a,f)=>a+f.ttc,0),pay=Pz.reduce((a,p)=>a+p.m,0);
 const st=f=>paid[f.id]>=f.ttc-0.009?'payee':paid[f.id]>0.009?'partielle':'due';
 const last=[...F.map(f=>f.date),...Pz.map(p=>p.date)].sort().pop()||'';
 return{facs:F.map(f=>({...f,paye:paid[f.id],reste:Math.round((f.ttc-paid[f.id])*100)/100,st:st(f)})).reverse(),pays:Pz.slice().reverse(),tot,pay,solde:Math.round((tot-pay)*100)/100,avance:free,last}}
const getFours=()=>fours,getFfacs=()=>ffacs,getFpays=()=>fpays;
