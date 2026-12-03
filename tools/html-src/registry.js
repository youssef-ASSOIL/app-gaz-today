/* ---------- Registres : clients et personnel, chacun avec un identifiant unique ---------- */
/* Les montants restent calculés par les modules testés (groupés par nom) ; ce registre garantit
   qu'un client = un seul nom exact (le nom officiel de sa fiche). Renommer ou fusionner une fiche
   corrige le nom partout : crédits, vides, fer9, l3amer et lignes des tournées. */
const GORD=[2,1,0,3,4];
const todayISO=()=>new Date().toISOString().slice(0,10);
const nextId=(arr,p,w)=>p+String(arr.reduce((m,x)=>Math.max(m,parseInt(String(x.id).slice(p.length),10)||0),0)+1).padStart(w,'0');
let clients=store.get('gt_clients',null),staff=store.get('gt_staff',null);
const cliById=id=>id?clients.find(c=>c.id===id):null;
const cliCode=c=>c?(c.pref?c.pref+'-':'')+c.id:'';
function cliResolve(txt){const s=String(txt||'').trim();if(!s)return null;const u=s.toUpperCase().replace(/\s/g,'');
 const byId=clients.find(c=>c.id===u||cliCode(c).toUpperCase()===u||(c.pref&&(c.pref+c.id).toUpperCase()===u));if(byId)return byId;const k=ck(s);
 return clients.find(c=>ck(c.nom)===k)||clients.find(c=>(c.alias||[]).some(a=>ck(a)===k))||null}
const CLI_ROWS=['credits','vides','fer9','amer','bt2'];
const cliEntryLists=()=>[ledger,vides,fer9s,amers];
const saveCliData=()=>{store.set('gt_clients',clients);store.set('gt_ledger',ledger);store.set('gt_vides',vides);store.set('gt_fer9',fer9s);store.set('gt_amer',amers);store.set('gt_journal',journal)};
/* relie chaque mouvement et chaque ligne de tournée à une fiche client (création si nouveau nom) */
function linkClients(){let ch=false;
 const fix=(o,nameKey)=>{const raw=String(o[nameKey]||'').trim();if(!raw||raw==='—')return;
  let c=cliById(o.cid)||cliResolve(raw);
  if(!c){c={id:nextId(clients,'C',4),nom:raw,tel:'',adr:'',note:'',alias:[],actif:true,cree:todayISO()};clients.push(c);ch=true}
  if(o.cid!==c.id){o.cid=c.id;ch=true}if(o[nameKey]!==c.nom){o[nameKey]=c.nom;ch=true}};
 cliEntryLists().forEach(L=>L.forEach(e=>fix(e,'client')));
 journal.forEach(t=>CLI_ROWS.forEach(r=>(t[r]||[]).forEach(x=>fix(x,'cl'))));
 return ch}
function cliCheckName(nom,exceptId){const n=String(nom||'').trim();if(!n)return tr('qReq');
 const o=clients.find(c=>c.id!==exceptId&&ck(c.nom)===ck(n));return o?tr('cliExists').replace('{id}',o.id):''}
function addClient(f){const err=cliCheckName(f.nom);if(err)return{err};
 const c={id:nextId(clients,'C',4),pref:String(f.pref||'').trim().toUpperCase(),nom:String(f.nom).trim(),tel:String(f.tel||'').trim(),adr:String(f.adr||'').trim(),note:String(f.note||'').trim(),alias:[],actif:true,cree:todayISO()};
 clients.push(c);store.set('gt_clients',clients);fillClients();return{c}}
function updateClient(id,f){const c=cliById(id);if(!c)return{err:'?'};
 if(f.nom!==undefined&&String(f.nom).trim()!==c.nom){const err=cliCheckName(f.nom,id);if(err)return{err};
  const old=c.nom;c.alias=[...new Set([...(c.alias||[]),old])];c.nom=String(f.nom).trim()}
 ['tel','adr','note'].forEach(k=>{if(f[k]!==undefined)c[k]=String(f[k]).trim()});if(f.pref!==undefined)c.pref=String(f.pref).trim().toUpperCase();if(f.actif!==undefined)c.actif=!!f.actif;
 linkClients();saveCliData();fillClients();refresh();return{c}}
function mergeClients(fromId,intoId){const a=cliById(fromId),b=cliById(intoId);if(!a||!b||a===b)return false;
 cliEntryLists().forEach(L=>L.forEach(e=>{if(e.cid===a.id){e.cid=b.id;e.client=b.nom}}));
 journal.forEach(t=>CLI_ROWS.forEach(r=>(t[r]||[]).forEach(x=>{if(x.cid===a.id){x.cid=b.id;x.cl=b.nom}})));
 b.alias=[...new Set([...(b.alias||[]),a.nom,...(a.alias||[])])];b.fusion=[...(b.fusion||[]),{id:a.id,nom:a.nom,date:todayISO()}];
 clients=clients.filter(c=>c!==a);saveCliData();fillClients();refresh();return true}
/* fiche complète d'un client : soldes et historique */
function cliSummary(c){const k=ck(c.nom),b=balances().get(k),v=vBal().get(k);
 const f9=fer9s.filter(e=>e.cid===c.id),am=amers.filter(e=>e.cid===c.id);
 const dates=[b&&b.last,v&&v.last,...f9.map(e=>e.date),...am.map(e=>e.date)].filter(Boolean).sort();
 return{a:b?b.a:0,r:b?b.r:0,solde:b?b.a-b.r:0,vt:v?v.t:[0,0,0,0],vtot:v?v.tot:0,f9:f9.reduce((s,e)=>s+e.m,0),f9n:f9.length,amq:am.reduce((s,e)=>s+e.q,0),amm:am.reduce((s,e)=>s+e.m,0),last:dates.length?dates[dates.length-1]:''}}
function cliHistory(c){const H=[];
 ledger.filter(e=>e.cid===c.id).forEach(e=>H.push({date:e.date,kind:e.k==='accordé'?'crA':'crR',livreur:e.livreur,detail:(e.q?e.q+' × 12 kg':'')+(e.q&&e.dh?' + ':'')+(e.dh?fm(e.dh)+' DH':''),m:e.k==='accordé'?e.m:-e.m,src:e.src}));
 vides.filter(e=>e.cid===c.id).forEach(e=>H.push({date:e.date,kind:'vd_'+e.k,livreur:e.livreur,detail:(e.k==='recup'?'−':'+')+e.q+' × '+typL(TYPES[e.ty]),m:null,src:e.src}));
 fer9s.filter(e=>e.cid===c.id).forEach(e=>H.push({date:e.date,kind:'f9',livreur:e.livreur,detail:e.motif||'',m:e.m,src:e.src}));
 amers.filter(e=>e.cid===c.id).forEach(e=>H.push({date:e.date,kind:'am',livreur:e.livreur,detail:e.q+' × '+typL(TYPES[e.ty])+' · '+fm(e.pu),m:e.m,src:e.src}));
 return H.sort((x,y)=>(y.date||'').localeCompare(x.date||''))}

/* ---------- personnel ---------- */
const ROLES=['livreur','remorque','gardien','aide','chauffeur','gerant','autre'];
const stById=id=>id?staff.find(s=>s.id===id):null;
function stResolve(txt){const s=String(txt||'').trim();if(!s||s==='—')return null;const u=s.toUpperCase(),k=ck(s);return staff.find(x=>x.id===u)||staff.find(x=>ck(x.nom)===k)||staff.find(x=>(x.alias||[]).some(a=>ck(a)===k))||null}
const stByCamion=cam=>cam?staff.find(s=>s.actif!==false&&s.camion===cam):null;
function syncLivreurs(){LIVREURS.length=1;staff.filter(s=>s.actif&&s.role==='livreur').sort((a,b)=>a.nom.localeCompare(b.nom)).forEach(s=>LIVREURS.push(s.nom))}
const staffLists=()=>[ledger,vides,fer9s,amers,bts,etr];
const saveStaffData=()=>{store.set('gt_staff',staff);store.set('gt_journal',journal);store.set('gt_ledger',ledger);store.set('gt_vides',vides);store.set('gt_fer9',fer9s);store.set('gt_amer',amers);store.set('gt_bt',bts);store.set('gt_etr',etr)};
function linkStaff(){let ch=false;
 const get=raw=>{let s=stResolve(raw);if(!s){s={id:nextId(staff,'L',3),nom:raw,role:'livreur',tel:'',cin:'',alias:[],actif:true,cree:todayISO()};staff.push(s);ch=true}return s};
 journal.forEach(t=>{const raw=String(t.livreur||'').trim();if(!raw||raw==='—'){if(t.lid){delete t.lid;ch=true}return}const s=stById(t.lid)||get(raw);if(t.lid!==s.id){t.lid=s.id;ch=true}if(t.livreur!==s.nom){t.livreur=s.nom;ch=true}});
 staffLists().forEach(L=>L.forEach(e=>{const raw=String(e.livreur||'').trim();if(!raw)return;const s=get(raw);if(e.livreur!==s.nom){e.livreur=s.nom;ch=true}}));
 syncLivreurs();return ch}
function stCheckName(nom,exceptId){const n=String(nom||'').trim();if(!n)return tr('qReq');const o=staff.find(s=>s.id!==exceptId&&ck(s.nom)===ck(n));return o?tr('cliExists').replace('{id}',o.id):''}
function addStaff(f){const err=stCheckName(f.nom);if(err)return{err};
 const s={id:nextId(staff,'L',3),camion:String(f.camion||''),camSet:true,nom:String(f.nom).trim(),role:ROLES.includes(f.role)?f.role:'livreur',tel:String(f.tel||'').trim(),cin:String(f.cin||'').trim(),alias:[],actif:true,cree:todayISO()};
 staff.push(s);syncLivreurs();store.set('gt_staff',staff);refresh();return{s}}
function renameEverywhere(oldN,newN){journal.forEach(t=>{if(t.livreur===oldN)t.livreur=newN});staffLists().forEach(L=>L.forEach(e=>{if(e.livreur===oldN)e.livreur=newN}))}
function updateStaff(id,f){const s=stById(id);if(!s)return{err:'?'};
 if(f.nom!==undefined&&String(f.nom).trim()!==s.nom){const err=stCheckName(f.nom,id);if(err)return{err};const old=s.nom;s.nom=String(f.nom).trim();s.alias=[...new Set([...(s.alias||[]),old])];renameEverywhere(old,s.nom)}
 ['tel','cin'].forEach(k=>{if(f[k]!==undefined)s[k]=String(f[k]).trim()});if(f.pref!==undefined){s.pref=String(f.pref).trim().toUpperCase();s.prefSet=true}if(f.camion!==undefined){s.camion=String(f.camion);s.camSet=true}if(f.role&&ROLES.includes(f.role))s.role=f.role;if(f.actif!==undefined)s.actif=!!f.actif;
 syncLivreurs();saveStaffData();if(applyPrefixes())saveCliData();fillClients();refresh();return{s}}
function mergeStaff(fromId,intoId){const a=stById(fromId),b=stById(intoId);if(!a||!b||a===b)return false;
 renameEverywhere(a.nom,b.nom);journal.forEach(t=>{if(t.lid===a.id)t.lid=b.id});
 b.alias=[...new Set([...(b.alias||[]),a.nom,...(a.alias||[])])];staff=staff.filter(s=>s!==a);syncLivreurs();saveStaffData();refresh();return true}
/* suivi d'un employé : tournées, ventes, versements, manque / excédent, crédits, avances */
function stSummary(s,P){const inP2=d=>!P||P.per==='tout'||(P.per==='mois'?String(d).startsWith(P.mois):P.per==='annee'?String(d).startsWith(P.annee):P.per==='jour'?d===P.jour:true);
 const T=journal.filter(t=>t.livreur===s.nom&&inP2(t.date));let o={n:T.length,gaz:0,net:0,verse:0,manque:0,exces:0,ecart:0,vendu:0,avances:0,crA:0,crR:0,tours:[]};
 T.forEach(t=>{const c=calc(t);o.gaz+=c.gaz;o.net+=c.net;o.verse+=c.verse;o.ecart+=c.ecart;if(c.ecart<-0.009)o.manque+=-c.ecart;else if(c.ecart>0.009)o.exces+=c.ecart;o.vendu+=c.g.reduce((a,x)=>a+x.v,0);o.tours.push({id:t.id,date:t.date,camion:t.camion,gaz:c.gaz,net:c.net,verse:c.verse,ecart:c.ecart})});
 journal.filter(t=>inP2(t.date)).forEach(t=>t.depenses.forEach(d=>{if(d.cat==='Avance salaire'&&ck(d.lib)&&(ck(d.lib)===ck(s.nom)||(s.alias||[]).some(a=>ck(a)===ck(d.lib))))o.avances+=depVal(d)}));
 ledger.filter(e=>e.livreur===s.nom&&inP2(e.date)).forEach(e=>{if(e.k==='accordé')o.crA+=e.m;else o.crR+=e.m});
 o.tours.sort((a,b)=>b.date.localeCompare(a.date));return o}

/* préfixe des clients : celui du livreur qui les livre le plus (ex. IM pour Younes) */
function cliMainLiv(c){const n={};[ledger,vides,fer9s,amers].forEach(L=>L.forEach(e=>{if(e.cid===c.id&&e.livreur)n[e.livreur]=(n[e.livreur]||0)+1}));
 journal.forEach(t=>{if(!t.livreur||t.livreur==='—')return;if(CLI_ROWS.some(r=>(t[r]||[]).some(x=>x.cid===c.id)))n[t.livreur]=(n[t.livreur]||0)+1});
 const best=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];return best?best[0]:''}
function applyPrefixes(force){let ch=0;clients.forEach(c=>{if(c.pref&&!force)return;const lv=cliMainLiv(c),s=lv&&stResolve(lv);const p=s&&s.pref?s.pref:'';if(p&&c.pref!==p){c.pref=p;ch++}});return ch}

/* initialisation : création des fiches à partir des données existantes */
{const first=!clients;if(first)clients=[];if(linkClients()||first)saveCliData()}
{const first=!staff;if(first){staff=[];LIVREURS.slice(1).forEach(n=>staff.push({id:nextId(staff,'L',3),nom:n,role:'livreur',tel:'',cin:'',alias:[],actif:true,cree:todayISO()}))}let ch=linkStaff()||first;
 const DEFPREF={younes:'IM',youness:'IM',younnes:'IM',redouane:'DT',redouan:'DT',radouane:'DT',radouan:'DT',nhili:'SF',chater:'BH',jamai:'IN'};
 const DEFCAM={redouane:'4555-A-17',redouan:'4555-A-17',radouane:'4555-A-17',radouan:'4555-A-17',nhili:'10793-A-17',chater:'8027-A-17',jamai:'36130-A-15'};
 staff.forEach(s=>{const d=DEFCAM[ck(s.nom)];if(!s.camSet&&(s.camion===undefined||(!s.camion&&d))){s.camion=d||'';ch=true}});
 staff.forEach(s=>{if(s.prefSet)return;const d=DEFPREF[ck(s.nom)]||'';if(s.pref===undefined||(!s.pref&&d)){s.pref=s.pref||d;ch=true}});if(ch)saveStaffData();
 if(applyPrefixes())saveCliData()}
function fillClients(){const dl=$('clientsList');if(!dl)return;dl.innerHTML=clients.filter(c=>c.actif!==false).sort((a,b)=>a.nom.localeCompare(b.nom)).map(c=>`<option value="${esc(c.nom)}">${esc(cliCode(c)+(c.tel?' · '+c.tel:''))}</option>`).join('')}
