/* ---------- Stock : pleines / vides / défectueuses + remorque ---------- */
const DEF_ACH=[10.05,20.68,41.36,41.36,350],pAch=i=>num((tarifs.achat||DEF_ACH)[i]);
let stk=store.get('gt_stk',[]);
const SS=['pl','vi','df'],SSL={pl:'stPl',vi:'stVi',df:'stDf'},T5=[0,1,2,3,4],ETY=[2,1,0];
const z5=()=>[0,0,0,0,0];
function tourStock(t){const pl=z5(),vi=z5(),df=z5();
 (t.gaz||[]).forEach((x,i)=>{const v=num(x.s)-num(x.r),d=num(x.d);pl[i]-=v;df[i]+=d;vi[i]+=v-d});
 (t.amer||[]).forEach(x=>{const ty=+x.ty;if(ty>=0&&ty<5)vi[ty]-=num(x.q)});
 /* bouteilles données en dépense (jondarm, jame3…) : le gaz est offert mais l'emballage vide revient → pas de retrait des vides */
 (t.vides||[]).forEach(x=>{const ty=+x.ty,q=num(x.q);if(!(ty>=0&&ty<5))return;if(x.k==='recup')vi[ty]+=q;else vi[ty]-=q});
 (t.etr||[]).forEach(x=>{const ty=ETY[+x.sz];if(ty!==undefined)vi[ty]-=num(x.q)});
 return{pl,vi,df}}
/* Inventaire = photo du stock à une date. Pour chaque état (pleines/vides/défectueuses) et chaque taille, on part du DERNIER
   inventaire compté, puis on ajoute seulement les mouvements datés APRÈS lui (ou le même jour si le comptage est « début de journée »).
   Une clôture saisie en retard avec une date antérieure à l'inventaire ne change donc plus le stock. */
function invAnchors(){const A={pl:[null,null,null,null,null],vi:[null,null,null,null,null],df:[null,null,null,null,null]};
 stk.filter(e=>e.k==='inv').slice().sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id))).forEach(e=>{
  (e.counts||[]).forEach((c,i)=>{if(c===''||c==null||!A[e.st])return;A[e.st][i]={d:e.date,m:e.m||'debut',c:num(c),id:e.id}})});return A}
const afterInv=(a,d)=>!a||!d?!a:(d>a.d||(d===a.d&&a.m!=='fin'));
function stockAll(){
 const F={pl:{inv:z5(),rem:z5(),tour:z5(),dep:z5()},vi:{inv:z5(),tour:z5(),rem:z5(),bt:z5(),dep:z5(),etr:z5()},df:{inv:z5(),tour:z5(),rem:z5()}},route=z5(),cli=z5();
 const A=invAnchors(),add=(st,line,i,v,d)=>{if(v&&i>=0&&i<5&&afterInv(A[st][i],d))F[st][line][i]+=v};
 SS.forEach(st=>A[st].forEach((a,i)=>{if(a)F[st].inv[i]=a.c}));
 journal.forEach(t=>{const s=tourStock(t);SS.forEach(k=>s[k].forEach((v,i)=>add(k,'tour',i,v,t.date)))});
 deps.forEach(e=>{const x=depEffect(e);x.pl.forEach((v,i)=>add('pl','dep',i,v,e.date));x.vi.forEach((v,i)=>add('vi','dep',i,v,e.date))});
 bts.forEach(e=>{if(e.k==='inventaire')return;const L=e.src==='tournee'?'tour':'bt';(e.d||[]).forEach((v,i)=>add('vi',L,i,v,e.date))});/* ventes / échanges faits par le camion : déjà dans les vides qu'il rapporte */
 etr.forEach(e=>{if(e.k==='entree'&&e.src!=='excel')add('vi','etr',ETY[e.sz],num(e.q),e.date)});
 stk.forEach(e=>{if(e.k!=='rem')return;
  e.envVi.forEach((v,i)=>add('vi','rem',i,-v,e.dateDep));e.envDf.forEach((v,i)=>add('df','rem',i,-v,e.dateDep));
  if(e.status==='recu'){e.recPl.forEach((v,i)=>add('pl','rem',i,v,e.dateRet||e.dateDep));(e.retVi||[]).forEach((v,i)=>add('vi','rem',i,num(v),e.dateRet||e.dateDep))}else T5.forEach(i=>route[i]+=e.envVi[i]+e.envDf[i])});
 vBal().forEach(b=>b.t.forEach((v,i)=>{if(v>0)cli[i]+=v}));
 const sum=o=>T5.map(i=>Object.values(o).reduce((a,arr)=>a+arr[i],0));
 const R={F,route,cli,pl:sum(F.pl),vi:sum(F.vi),df:sum(F.df),A};
 R.tot=T5.map(i=>R.pl[i]+R.vi[i]+R.df[i]+route[i]+cli[i]);return R}
function addInv(date,m,st,counts,src){if(!SS.includes(st))return null;const c=(counts||[]).map(v=>v===''||v==null?'':Math.round(num(v)));while(c.length<5)c.push('');if(c.every(v=>v===''))return null;const R=stockAll();
 const x={id:'s'+Date.now()+st,k:'inv',date:date||todayISO(),m:m==='fin'?'fin':'debut',st,counts:c,delta:T5.map(i=>c[i]===''?0:c[i]-R[st][i]),src:src||'manuel'};stk.push(x);store.set('gt_stk',stk);refresh();return x}
const remTrips=()=>stk.filter(e=>e.k==='rem').sort((a,b)=>(a.status===b.status?0:a.status==='route'?-1:1)||b.dateDep.localeCompare(a.dateDep));
