/* ---------- Stock : pleines / vides / défectueuses + remorque ---------- */
const DEF_ACH=[10.05,20.68,41.36,41.36,350],pAch=i=>num((tarifs.achat||DEF_ACH)[i]);
let stk=store.get('gt_stk',[]);
const SS=['pl','vi','df'],SSL={pl:'stPl',vi:'stVi',df:'stDf'},T5=[0,1,2,3,4],ETY=[2,1,0];
const z5=()=>[0,0,0,0,0];
function tourStock(t){const pl=z5(),vi=z5(),df=z5();
 (t.gaz||[]).forEach((x,i)=>{const v=num(x.s)-num(x.r),d=num(x.d);pl[i]-=v;df[i]+=d;vi[i]+=v-d});
 (t.amer||[]).forEach(x=>{const ty=+x.ty;if(ty>=0&&ty<5)vi[ty]-=num(x.q)});
 (t.vides||[]).forEach(x=>{const ty=+x.ty,q=num(x.q);if(!(ty>=0&&ty<5))return;if(x.k==='recup')vi[ty]+=q;else vi[ty]-=q});
 (t.etr||[]).forEach(x=>{const ty=ETY[+x.sz];if(ty!==undefined)vi[ty]-=num(x.q)});
 return{pl,vi,df}}
function stockAll(){
 const F={pl:{inv:z5(),rem:z5(),tour:z5(),dep:z5()},vi:{inv:z5(),tour:z5(),rem:z5(),bt:z5(),dep:z5(),etr:eOpsVi()},df:{inv:z5(),tour:z5(),rem:z5()}},route=z5(),cli=z5();
 journal.forEach(t=>{const s=tourStock(t);SS.forEach(k=>s[k].forEach((v,i)=>F[k].tour[i]+=v))});
 deps.forEach(e=>{const x=depEffect(e);x.pl.forEach((v,i)=>F.pl.dep[i]+=v);x.vi.forEach((v,i)=>F.vi.dep[i]+=v)});
 bts.forEach(e=>{if(e.k==='inventaire')return;const L=e.src==='tournee'?F.vi.tour:F.vi.bt;(e.d||[]).forEach((v,i)=>{if(i<5)L[i]+=v})});/* ventes / échanges faits par le camion : déjà dans les vides qu'il rapporte */
 stk.forEach(e=>{if(e.k==='inv')e.delta.forEach((v,i)=>F[e.st].inv[i]+=v);
  else if(e.k==='rem'){e.envVi.forEach((v,i)=>F.vi.rem[i]-=v);e.envDf.forEach((v,i)=>F.df.rem[i]-=v);
   if(e.status==='recu'){e.recPl.forEach((v,i)=>F.pl.rem[i]+=v);(e.retVi||[]).forEach((v,i)=>F.vi.rem[i]+=num(v))}else T5.forEach(i=>route[i]+=e.envVi[i]+e.envDf[i])}});
 vBal().forEach(b=>b.t.forEach((v,i)=>{if(v>0)cli[i]+=v}));
 const sum=o=>T5.map(i=>Object.values(o).reduce((a,arr)=>a+arr[i],0));
 const R={F,route,cli,pl:sum(F.pl),vi:sum(F.vi),df:sum(F.df)};
 R.tot=T5.map(i=>R.pl[i]+R.vi[i]+R.df[i]+route[i]+cli[i]);return R}
const remTrips=()=>stk.filter(e=>e.k==='rem').sort((a,b)=>(a.status===b.status?0:a.status==='route'?-1:1)||b.dateDep.localeCompare(a.dateDep));
