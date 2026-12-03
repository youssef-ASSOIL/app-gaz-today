/* ---------- PDF multi-pages (sans couper une ligne) ---------- */
async function pdfFromHTML(html,n){
 const host=$('printHost');host.innerHTML=html;
 try{await document.fonts.ready}catch(e){}
 const img=host.querySelector('img');if(img&&!img.complete)await new Promise(r=>{img.onload=img.onerror=r});
 const el=host.firstElementChild,er=el.getBoundingClientRect(),H=el.offsetHeight,W=el.offsetWidth,pagePx=W*297/210;
 const cuts=[...el.querySelectorAll('tr,h4,.kp,.sig,.ft,.info,.bar,.ph,.blk')].map(x=>x.getBoundingClientRect().top-er.top).filter(y=>y>0).sort((a,b)=>a-b);
 const br=[0];let y=0,guard=0;
 if(pagePx>50&&H>0){while(y+pagePx<H-2&&guard++<200){let c=0;for(const k of cuts){if(k>y+pagePx*0.45&&k<=y+pagePx)c=k}if(!c||c<=y)c=y+pagePx;br.push(c);y=c}}
 br.push(Math.max(H,1));
 const sc=Math.max(0.8,Math.min(2.2,Math.sqrt(12e6/Math.max(1,W*H))));
 const cv=await window.html2canvas(el,{scale:sc,backgroundColor:'#ffffff',useCORS:true,logging:false});host.innerHTML='';
 const s=cv.height/H,pw=cv.width,ph=Math.round(pw*297/210),pages=[];
 for(let i=0;i<br.length-1;i++){const sy=Math.round(br[i]*s),sh=Math.min(Math.round(br[i+1]*s)-sy,cv.height-sy);if(sh<=0)continue;
  const pc=document.createElement('canvas');pc.width=pw;pc.height=ph;const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,pw,ph);x.drawImage(cv,0,sy,pw,sh,0,0,pw,sh);pages.push(pc.toDataURL('image/jpeg',0.9))}
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});let first=true;
 for(let c=0;c<n;c++)pages.forEach(pg=>{if(!first)doc.addPage();first=false;doc.addImage(pg,'JPEG',0,0,210,297)});
 return doc;
}
const paperOpen=l=>`<div class="paper" lang="${l}" dir="${l==='ar'?'rtl':'ltr'}" style="font-family:${l==='ar'?"'IBM Plex Sans Arabic','Plus Jakarta Sans'":"'Plus Jakarta Sans','IBM Plex Sans Arabic'"},sans-serif">`;
const paperHead=(l,title,sub)=>`<div class="ph"><img src="logo.webp" alt="GazToday"><div style="text-align:end"><div style="font-size:16px;font-weight:800">${title}</div><div style="color:#5E616A;font-size:9.5px">${tr('printed',l)} ${N(new Date().toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}))}</div></div></div>
<div class="bar"><i style="background:#2BA8E0"></i><i style="background:#F7931E"></i><i style="background:#E63B2E"></i></div>
<div style="color:#5E616A;font-size:8.5px" dir="ltr">${COMPANY}</div>${sub||''}`;
const ptab=(cols,rows,foot,cls)=>`<table><thead><tr>${cols.map(c=>`<th style="text-align:${c[1]?'end':'start'}">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${foot?`<tfoot><tr>${foot.map((v,i)=>`<td style="text-align:${cols[i]&&cols[i][1]?'end':'start'}">${v}</td>`).join('')}</tr></tfoot>`:''}</table>`;
const ptr=(cols,vals,cls)=>`<tr${cls?` class="${cls}"`:''}>${vals.map((v,i)=>`<td style="text-align:${cols[i]&&cols[i][1]?'end':'start'}">${v}</td>`).join('')}</tr>`;
const pkp=items=>`<div class="kp">${items.map(x=>`<div><span>${x[0]}</span><b${x[2]?` style="color:${x[2]}"`:''}>${x[1]}</b></div>`).join('')}</div>`;
const psig=(a,b,l)=>`<div class="sig" style="grid-template-columns:repeat(2,1fr)"><div>${tr(a,l)}</div><div>${tr(b,l)}</div></div>`;
const pfoot=(l,t)=>`<div class="ft"><span>GazToday — Energie every day</span><span>${t}</span></div></div>`;
const dOr=(d,l)=>d?N(dfr(d)):`<i style="color:#5E616A">${tr('sansDate',l)}</i>`;

/* ---------- formulaire : vides ---------- */
function openVd(k,cli){
 $('vdK').innerHTML=VK.map(x=>`<option value="${x}">${tr(VKL[x])}</option>`).join('');
 $('vdTy').innerHTML=VTY.map(i=>`<option value="${i}">${typL(TYPES[i])}</option>`).join('');
 $('vdLiv').innerHTML=opts(['—',...livList()],'—',x=>x==='—'?tr('noLiv2'):x);
 $('vdCam').innerHTML='<option value="">—</option>'+opts(CAMIONS,'');
 $('vdDate').value=new Date().toISOString().slice(0,10);$('vdK').value=k||'laisse';$('vdTy').value='2';$('vdCli').value=cli||'';$('vdQ').value='';$('vdMsg').hidden=true;
 $('vdDlg').showModal();
}
function saveVd(){
 const cl=$('vdCli').value.trim(),q=Math.round(num($('vdQ').value));
 if(!cl||q<=0||!$('vdDate').value){$('vdMsg').hidden=false;$('vdMsg').textContent=tr('qReq');return}
 const cc=cliResolve(cl);if(!cc){$('vdMsg').hidden=false;$('vdMsg').textContent=tr('cliUnknown');return}
 const lv=$('vdLiv').value;
 vides.push({id:'m'+Date.now(),date:$('vdDate').value,livreur:lv==='—'?'':lv,camion:$('vdCam').value,k:$('vdK').value,client:cc.nom,cid:cc.id,ty:+$('vdTy').value,q,src:'manuel'});
 store.set('gt_vides',vides);fillClients();$('vdDlg').close();toast(tr('mvSaved'));refresh();
}
function delVd(id){const e=vides.find(x=>x.id===id);if(!e||e.src==='tournee')return;vides=vides.filter(x=>x.id!==id);store.set('gt_vides',vides);fillClients();toast(tr('mvDel'));refresh()}

/* ---------- formulaire : étrangers ---------- */
function openEt(k){
 $('etK').innerHTML=EK.map(x=>`<option value="${x}">${tr({entree:'eEnt',sortie:'eSor',avance:'eAv',collecte:'eCol',inventaire:'eInv'}[x])}</option>`).join('');
 $('etPart').innerHTML=partners.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
 $('etBr').innerHTML=BRANDS.map((b,i)=>`<option value="${i}">${esc(brL(i))}</option>`).join('');
 $('etSz').innerHTML=ESZ.map((s,i)=>`<option value="${i}">${szL(i)}</option>`).join('');
 $('etLiv').innerHTML=opts(['—',...livList()],'—',x=>x==='—'?tr('noLiv2'):x);
 $('etK').value=k||'sortie';$('etPart').value=partners.some(p=>p.id===EF.part)?EF.part:(partners[0]||{}).id||'';
 $('etDate').value=new Date().toISOString().slice(0,10);$('etBr').value=$('etK').value==='entree'?'0':'1';$('etSz').value='0';$('etQ').value='';$('etM').value='';$('etMsg').hidden=true;
 etToggle(true);$('etDlg').showModal();
}
function etToggle(fillPrix){
 const k=$('etK').value;
 $('wEtPart').hidden=!['entree','sortie','avance'].includes(k);
 $('wEtBr').hidden=$('wEtSz').hidden=$('wEtQ').hidden=k==='avance';
 $('wEtPrix').hidden=k!=='sortie';$('wEtM').hidden=k!=='avance';$('wEtLiv').hidden=k!=='collecte';
 $('etQL').textContent=tr(k==='inventaire'?'qtyCount':'qte');
 if(fillPrix&&k==='sortie')$('etPrix').value=pPrix($('etPart').value,+$('etBr').value,+$('etSz').value)||'';
 const br=+$('etBr').value,sz=+$('etSz').value;
 $('etInfo').textContent=k==='inventaire'||k==='sortie'?`${tr('stock')} ${brL(br)} ${szL(sz)} : ${stockOf(br,sz)}`:k==='avance'?`${tr('soldeR')} ${pName($('etPart').value)} : ${fm(pAcc($('etPart').value).reste)} DH`:'';
}
function saveEt(){
 const k=$('etK').value,d=$('etDate').value,q=Math.round(num($('etQ').value)),br=+$('etBr').value,sz=+$('etSz').value,msg=t=>{$('etMsg').hidden=false;$('etMsg').textContent=t};
 if(!d){msg(tr('qReq'));return}
 const e={id:'m'+Date.now(),date:d,part:'',k,src:'manuel'};
 if(k==='avance'){const m=num($('etM').value);if(!m){msg(tr('qReq'));return}Object.assign(e,{part:$('etPart').value,m})}
 else if(k==='inventaire'){if($('etQ').value===''||q<0){msg(tr('qReq'));return}Object.assign(e,{br,sz,compte:q,q:q-stockOf(br,sz)})}
 else{if(q<=0){msg(tr('qReq'));return}Object.assign(e,{br,sz,q});
  if(k==='entree'||k==='sortie')e.part=$('etPart').value;
  if(k==='sortie')e.prix=num($('etPrix').value);
  if(k==='collecte'){const lv=$('etLiv').value;e.livreur=lv==='—'?'':lv}}
 etr.push(e);store.set('gt_etr',etr);if(e.part)EF.part=e.part;$('etDlg').close();toast(tr('mvSaved'));refresh();
}
function delEt(id){const e=etr.find(x=>x.id===id);if(!e||e.src==='tournee')return;etr=etr.filter(x=>x.id!==id);store.set('gt_etr',etr);toast(tr('mvDel'));refresh()}
function addPartner(name){name=String(name||'').trim();if(!name)return false;if(partners.some(p=>ck(p.name)===ck(name))){toast(tr('pExists'));return false}
 const p={id:'p'+Date.now(),name,prix:{}};partners.push(p);store.set('gt_partners',partners);EF.part=p.id;toast(tr('pAdded'));return true}

/* ---------- relevés : vides + étrangers ---------- */
const RP={kind:'vides',scope:'mois',liv:'',cli:'',mois:'2026-10',stat:'open',type:'part',part:'p1',per:'tout',annee:'2026'};
function openRp(kind,preset){
 RP.kind=kind;Object.assign(RP,preset||{});
 if(kind==='vides'){if(!RP.liv)RP.liv=livList()[0]||'';
  $('rpOpts').innerHTML=`<label class="f"><span>${tr('cpScope')}</span><select id="rp_scope"><option value="livreur">${tr('scLiv')}</option><option value="client">${tr('scCli')}</option><option value="mois">${tr('scMois')}</option></select></label>
<label class="f" id="rpw_liv"><span>${tr('livreur')}</span><select id="rp_liv">${opts(livList(),RP.liv)}</select></label>
<label class="f" id="rpw_cli" style="flex:2 1 200px"><span>${tr('client')}</span><input id="rp_cli" list="clientsList" autocomplete="off"></label>
<label class="f" id="rpw_mois"><span>${tr('mois')}</span><input type="month" id="rp_mois"></label>
<label class="f" style="flex:2 1 200px"><span>${tr('cpStat')}</span><select id="rp_stat"><option value="open">${tr('vStOpen')}</option><option value="all">${tr('vStAll')}</option><option value="paid">${tr('vStPaid')}</option></select></label>`;
  $('rp_scope').value=RP.scope;$('rp_cli').value=RP.cli;$('rp_mois').value=RP.mois;$('rp_stat').value=RP.stat;$('rpT').textContent=tr('vpBtn');}
 else if(kind==='st'){$('rpOpts').innerHTML='';$('rpT').textContent=tr('tabSt')+' — '+tr('epBtn');}
 else if(kind==='av'){
  $('rpOpts').innerHTML=`<label class="f"><span>${tr('cpScope')}</span><select id="rp_scope"><option value="tout">${tr('scTout')}</option><option value="livreur">${tr('scLiv')}</option></select></label>
<label class="f" id="rpw_liv"><span>${tr('livreur')}</span><select id="rp_liv">${opts(livList(),RP.liv||livList()[0])}</select></label>
<label class="f"><span>${tr('periode')}</span><select id="rp_per"><option value="tout">${tr('tout')}</option><option value="jour">${tr('jour')}</option><option value="mois">${tr('mois')}</option><option value="annee">${tr('annee')}</option></select></label>
<label class="f" id="rpw_jour"><span>${tr('jour')}</span><input type="date" id="rp_jour"></label>
<label class="f" id="rpw_mois"><span>${tr('mois')}</span><input type="month" id="rp_mois"></label>
<label class="f" id="rpw_annee"><span>${tr('annee')}</span><input type="number" id="rp_annee" min="2000" max="2100" step="1"></label>`;
  $('rp_scope').value=RP.scope==='livreur'?'livreur':'tout';$('rp_per').value=RP.per;$('rp_jour').value=RP.jour||BF.jour;$('rp_mois').value=RP.mois;$('rp_annee').value=RP.annee;$('rpT').textContent=tr('tabAV')+' — '+tr('epBtn');}
 else if(kind==='fer9'||kind==='amer'){
  $('rpOpts').innerHTML=`<label class="f"><span>${tr('cpScope')}</span><select id="rp_scope"><option value="tout">${tr('scTout')}</option><option value="livreur">${tr('scLiv')}</option><option value="client">${tr('scCli')}</option></select></label>
<label class="f" id="rpw_liv"><span>${tr('livreur')}</span><select id="rp_liv">${opts(livList(),RP.liv||livList()[0])}</select></label>
<label class="f" id="rpw_cli" style="flex:2 1 200px"><span>${tr('client')}</span><input id="rp_cli" list="clientsList" autocomplete="off"></label>
<label class="f"><span>${tr('periode')}</span><select id="rp_per"><option value="tout">${tr('tout')}</option><option value="jour">${tr('jour')}</option><option value="mois">${tr('mois')}</option><option value="annee">${tr('annee')}</option></select></label>
<label class="f" id="rpw_jour"><span>${tr('jour')}</span><input type="date" id="rp_jour"></label>
<label class="f" id="rpw_mois"><span>${tr('mois')}</span><input type="month" id="rp_mois"></label>
<label class="f" id="rpw_annee"><span>${tr('annee')}</span><input type="number" id="rp_annee" min="2000" max="2100" step="1"></label>`;
  $('rp_scope').value=['tout','livreur','client'].includes(RP.scope)?RP.scope:'tout';$('rp_cli').value=RP.cli;$('rp_per').value=RP.per;$('rp_jour').value=RP.jour||FF.jour;$('rp_mois').value=RP.mois;$('rp_annee').value=RP.annee;$('rpT').textContent=tr(kind==='amer'?'apBtn':'fpBtn');}
 else{
  $('rpOpts').innerHTML=`<label class="f"><span>${tr('repType')}</span><select id="rp_type"><option value="part">${tr('repPart')}</option><option value="stock">${tr('repStock')}</option><option value="rent">${tr('repRent')}</option></select></label>
<label class="f" id="rpw_part"><span>${tr('partenaire')}</span><select id="rp_part">${partners.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
<label class="f"><span>${tr('periode')}</span><select id="rp_per"><option value="tout">${tr('tout')}</option><option value="mois">${tr('mois')}</option><option value="annee">${tr('annee')}</option></select></label>
<label class="f" id="rpw_mois"><span>${tr('mois')}</span><input type="month" id="rp_mois"></label>
<label class="f" id="rpw_annee"><span>${tr('annee')}</span><input type="number" id="rp_annee" min="2000" max="2100" step="1"></label>`;
  $('rp_type').value=RP.type;$('rp_part').value=RP.part;$('rp_per').value=RP.per;$('rp_mois').value=RP.mois;$('rp_annee').value=RP.annee;$('rpT').textContent=tr('tabE')+' — '+tr('epBtn');}
 $('rpLang').value=LANG;rpSync();$('rpMsg').textContent=tr('rpInfo');$('rpDl').disabled=false;$('rpDlg').showModal();libs().catch(()=>{});
 dlP.then(ns=>{if(!ns){$('rpDl').disabled=true;$('rpMsg').textContent=tr('pdfNo')}});
}
function rpSync(){
 const v=id=>{const e=$(id);return e?e.value:''};
 if(RP.kind==='vides'){RP.scope=v('rp_scope');RP.liv=v('rp_liv');RP.cli=v('rp_cli');RP.mois=v('rp_mois')||RP.mois;RP.stat=v('rp_stat');
  $('rpw_liv').hidden=RP.scope!=='livreur';$('rpw_cli').hidden=RP.scope!=='client';$('rpw_mois').hidden=RP.scope!=='mois'}
 else if(RP.kind==='st'){}
 else if(RP.kind==='av'){RP.scope=v('rp_scope');RP.liv=v('rp_liv');RP.per=v('rp_per');RP.jour=v('rp_jour')||RP.jour;RP.mois=v('rp_mois')||RP.mois;RP.annee=v('rp_annee')||RP.annee;
  $('rpw_liv').hidden=RP.scope!=='livreur';$('rpw_jour').hidden=RP.per!=='jour';$('rpw_mois').hidden=RP.per!=='mois';$('rpw_annee').hidden=RP.per!=='annee'}
 else if(RP.kind==='fer9'||RP.kind==='amer'){RP.scope=v('rp_scope');RP.liv=v('rp_liv');RP.cli=v('rp_cli');RP.per=v('rp_per');RP.jour=v('rp_jour')||RP.jour;RP.mois=v('rp_mois')||RP.mois;RP.annee=v('rp_annee')||RP.annee;
  $('rpw_liv').hidden=RP.scope!=='livreur';$('rpw_cli').hidden=RP.scope!=='client';$('rpw_jour').hidden=RP.per!=='jour';$('rpw_mois').hidden=RP.per!=='mois';$('rpw_annee').hidden=RP.per!=='annee'}
 else{RP.type=v('rp_type');RP.part=v('rp_part');RP.per=v('rp_per');RP.mois=v('rp_mois')||RP.mois;RP.annee=v('rp_annee')||RP.annee;
  $('rpw_part').hidden=RP.type==='stock';$('rpw_mois').hidden=RP.per!=='mois';$('rpw_annee').hidden=RP.per!=='annee'}
 $('rpPrev').innerHTML=rpHTML($('rpLang').value);
}
const rpHTML=l=>RP.kind==='vides'?vdHTML(l):RP.kind==='fer9'?f9HTML(l):RP.kind==='amer'?amHTML(l):RP.kind==='av'?avHTML(l):RP.kind==='st'?stkHTML(l):etHTML(l);
async function downloadRp(){
 const l=$('rpLang').value,n=parseInt($('rpN').value,10)||1;
 if(RP.kind==='vides'&&RP.scope==='client'&&!vBal().get(ck(RP.cli))){$('rpMsg').textContent=tr('cliReq');return}
 const ns=await dlP;if(!ns)return;
 $('rpDl').disabled=true;$('rpMsg').textContent=tr('pdfMaking');
 try{
  try{await libs()}catch(e){$('rpMsg').textContent=tr('pdfLoad');return}
  const doc=await pdfFromHTML(rpHTML(l),n);
  const nm=RP.kind==='st'?'Stock_'+new Date().toISOString().slice(0,10):RP.kind==='av'?('Achats_ventes_'+(RP.scope==='livreur'?RP.liv:'tous')+'_'+(RP.per==='tout'?'tout':RP.per==='jour'?RP.jour:RP.per==='mois'?RP.mois:RP.annee)):RP.kind==='fer9'||RP.kind==='amer'?((RP.kind==='amer'?'L3amer_':'Fer9_')+(RP.scope==='livreur'?RP.liv:RP.scope==='client'?RP.cli.trim().replace(/\s+/g,'_'):'tous')+'_'+(RP.per==='tout'?'tout':RP.per==='jour'?RP.jour:RP.per==='mois'?RP.mois:RP.annee)):RP.kind==='vides'?('Vides_'+(RP.scope==='livreur'?RP.liv:RP.scope==='client'?RP.cli.trim().replace(/\s+/g,'_'):RP.mois)+'_'+RP.stat):('Etrangers_'+(RP.type==='stock'?'stock':(RP.type==='rent'?'gain_':'')+pName(RP.part))+'_'+(RP.per==='tout'?'tout':RP.per==='mois'?RP.mois:RP.annee));
  try{await ns.save({filename:nm+'.pdf',data:doc.output('arraybuffer')});toast(tr('pdfOk'));$('rpMsg').textContent=tr('rpInfo')}
  catch(err){const code=err&&err.code;if(code==='declined')toast(tr('dlNo'));else if(code==='rate_limited')toast(tr('dlBusy'));else $('rpMsg').textContent=tr('dlFail')}
 }finally{$('rpDl').disabled=false}
}

function vdHTML(l){
 const T=k=>tr(k,l),A=vAlloc(),B=vBal(),ckc=ck(RP.cli);
 if(RP.scope==='client'&&!B.get(ckc))return paperOpen(l)+`<p>${T('cliReq')}</p></div>`;
 let list=vides.filter(e=>e.k!=='recup'&&(RP.scope==='livreur'?e.livreur===RP.liv:RP.scope==='client'?ck(e.client)===ckc:String(e.date).startsWith(RP.mois)));
 list=list.filter(e=>{const r=A[e.id].reste;return RP.stat==='all'||(RP.stat==='open'?r>0:r<=0)});
 list.sort((a,b)=>ck(a.client).localeCompare(ck(b.client))||a.date.localeCompare(b.date)||a.ty-b.ty);
 const byT=VTY.map(()=>({o:0,r:0,x:0}));let O=0,Rt=0,X=0;
 list.forEach(e=>{const a=A[e.id];byT[e.ty].o+=e.q;byT[e.ty].r+=a.ret;byT[e.ty].x+=a.reste;O+=e.q;Rt+=a.ret;X+=a.reste});
 const showCli=RP.scope!=='client',showLiv=RP.scope!=='livreur';
 const cols=[[T('date')]].concat(showCli?[[T('client')]]:[],showLiv?[[T('livreur')]]:[],[[T('nature')],[T('taille')],[T('qte'),1],[T('rendus'),1],[T('reste'),1],[T('statut')],[T('renduLe')]]);
 const st=a=>a.reste<=0?`<span style="color:#17663A;font-weight:700">${T('stRendu')}</span>`:a.ret>0?`<span style="color:#8A4B00;font-weight:700">${T('stPart')}</span>`:`<span style="color:#9E2414;font-weight:700">${T('stNon')}</span>`;
 const row=e=>{const a=A[e.id];return ptr(cols,[dOr(e.date,l)].concat(showCli?[esc(e.client)]:[],showLiv?[esc(e.livreur||'—')]:[],[T(VKL[e.k]),typL(TYPES[e.ty],l),N(e.q),N(a.ret),`<b>${N(a.reste)}</b>`,st(a),a.le?N(dfr(a.le)):'']))};
 const pre=cols.length-7;let rows=[];
 if(showCli){let cur=null,sub=null;const flush=()=>{if(sub&&sub.n>1)rows.push(ptr(cols,[`${T('sousTot')} — ${esc(sub.name)}`].concat(Array(pre-1).fill(''),['','',N(sub.o),N(sub.r),N(sub.x),'','']),'tot'))};
  list.forEach(e=>{const k=ck(e.client);if(k!==cur){flush();cur=k;sub={name:e.client,o:0,r:0,x:0,n:0}}const a=A[e.id];sub.o+=e.q;sub.r+=a.ret;sub.x+=a.reste;sub.n++;rows.push(row(e))});flush()}
 else rows=list.map(row);
 if(!list.length)rows=[`<tr><td colspan="${cols.length}">${T('noRep')}</td></tr>`];
 const mL=new Date(RP.mois+'-01T12:00').toLocaleDateString(l==='ar'?'ar-MA':'fr-FR',{month:'long',year:'numeric'});
 const scopeTxt=RP.scope==='livreur'?`${T('scLiv')} : <b>${esc(RP.liv)}</b>`:RP.scope==='client'?`${T('scCli')} : <b>${esc(B.get(ckc).name)}</b>`:`${T('scMois')} : <b>${esc(mL)}</b>`;
 const statTxt=T(RP.stat==='open'?'vStOpen':RP.stat==='paid'?'vStPaid':'vStAll');
 const tcols=[[T('taille')],[T('sortis'),1],[T('rendus'),1],[T('reste'),1]];
 let extra='';
 if(RP.scope==='client'){const b=B.get(ckc),rec=vides.filter(e=>e.k==='recup'&&ck(e.client)===ckc).sort((a,c)=>a.date.localeCompare(c.date));const rc=[[T('date')],[T('livreur')],[T('taille')],[T('qte'),1]];
  extra=`<div class="blk"><h4><i style="background:#17803F"></i>${T('vkR')}</h4>${ptab(rc,rec.length?rec.map(e=>ptr(rc,[dOr(e.date,l),esc(e.livreur||'—'),typL(TYPES[e.ty],l),N(e.q)])):[`<tr><td colspan="4">—</td></tr>`])}</div>
<div class="blk" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#1B1D22;color:#fff;border-radius:6px;padding:8px 10px;font-weight:800"><span>${T('chezCli')}</span><span>${VTY.filter(i=>b.t[i]).map(i=>N(b.t[i]+' × '+typL(TYPES[i],l))).join(' · ')||'0'} — ${T('ttl')} ${N(b.tot)}</span></div>`}
 return paperOpen(l)+paperHead(l,T('vRepT'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${scopeTxt}</span><span style="background:#FDE7E5;color:#9E2414;font-weight:700;padding:2px 8px;border-radius:4px">${statTxt}</span></div>`)
 +pkp([[T('nbMv'),N(list.length)],[T('sortis'),N(O)],[T('rendus'),N(Rt),'#17663A'],[T('videsDus'),N(X),'#C8321F']])
 +`<div class="blk"><h4><i style="background:#2BA8E0"></i>${T('parType')}</h4>${ptab(tcols,VTY.filter(i=>byT[i].o).map(i=>ptr(tcols,[typL(TYPES[i],l),N(byT[i].o),N(byT[i].r),`<b>${N(byT[i].x)}</b>`])),[T('total'),N(O),N(Rt),N(X)])}</div>`
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('vMv')}</h4>${ptab(cols,rows,[T('total')].concat(Array(pre-1).fill(''),['','',N(O),N(Rt),N(X),'','']))}</div>`
 +extra+psig(RP.scope==='client'?'sigCo':'sigLiv',RP.scope==='client'?'sigRe':'sigCo',l)+pfoot(l,T('vRepT'));
}

function etHTML(l){
 const T=k=>tr(k,l),P={per:RP.per,mois:RP.mois,annee:String(RP.annee)},perTxt=perLab(P,l);
 if(RP.type==='rent'){const Rr=eRent(P,RP.part),c=[[T('marque')],[T('taille')],[T('qte'),1],[T('encaisse'),1],[T('moyB'),1],[T('prixU')+' '+esc(pName(RP.part)),1],[T('coutP'),1],[T('marge'),1]];
  const t=Rr.reduce((a,o)=>({q:a.q+o.q,m:a.m+o.m,c:a.c+o.cout,g:a.g+o.gain}),{q:0,m:0,c:0,g:0});
  return paperOpen(l)+paperHead(l,T('eRentRepT'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${T('refPart')} : <b>${esc(pName(RP.part))}</b></span><span>${T('periode')} : <b>${esc(perTxt)}</b></span></div>`)
  +pkp([[T('recuT'),N(t.q)],[T('encaisse'),N(fm(t.m))],[T('coutP'),N(fm(t.c))],[T('marge'),N((t.g>=0?'+':'')+fm(t.g)+' DH'),t.g>=0?'#17663A':'#C8321F']])
  +`<div class="blk"><h4><i style="background:#F7931E"></i>${T('rentT')}</h4>${ptab(c,Rr.length?Rr.map(o=>ptr(c,[esc(brL(o.br,l)),szL(o.sz,l),N(o.q),N(fm(o.m)),N(fm(o.moy)),o.pu?N(fm(o.pu)):`<i style="color:#8A4B00">${T('sansPrix')}</i>`,N(fm(o.cout)),`<b style="color:${o.gain>=0?'#17663A':'#C8321F'}">${N((o.gain>=0?'+':'')+fm(o.gain))}</b>`])):[`<tr><td colspan="8">—</td></tr>`],[T('total'),'',N(t.q),N(fm(t.m)),'','',N(fm(t.c)),N((t.g>=0?'+':'')+fm(t.g))])}</div>
<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('rentNote')}</p>`+psig('sigCo','sigRe',l)+pfoot(l,T('eRentRepT'))}
 if(RP.type==='stock'){const S=eStock(P),c=[[T('marque')],[T('taille')],[T('recuT')+' · '+perTxt,1],[T('donneT')+' · '+perTxt,1],[T('invAdj'),1],[T('stock'),1]];
  const tot=S.reduce((a,o)=>({r:a.r+o.recP,d:a.d+o.donP,i:a.i+o.inv,s:a.s+o.stock}),{r:0,d:0,i:0,s:0});
  return paperOpen(l)+paperHead(l,T('eStockRepT'),`<div style="font-size:11.5px">${T('periode')} : <b>${esc(perTxt)}</b></div>`)
  +pkp([[T('recuT'),N(tot.r)],[T('donneT'),N(tot.d)],[T('invAdj'),N(tot.i)],[T('stock'),N(tot.s),tot.s<0?'#C8321F':'#17663A']])
  +`<div class="blk"><h4><i style="background:#F7931E"></i>${T('stockT')}</h4>${ptab(c,S.length?S.map(o=>ptr(c,[esc(brL(o.br,l)),szL(o.sz,l),N(o.recP),N(o.donP),N(o.inv),`<b style="color:${o.stock<0?'#C8321F':'inherit'}">${N(o.stock)}</b>`])):[`<tr><td colspan="6">—</td></tr>`],[T('total'),'',N(tot.r),N(tot.d),N(tot.i),N(tot.s)])}</div>
<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('stockNote')}</p>`+psig('sigCo','sigRe',l)+pfoot(l,T('eStockRepT'))}
 const R=pAcc(RP.part,P),all=pAcc(RP.part),pn=esc(pName(RP.part));
 const bS=(v,i)=>v>0?`<b style="color:#C8321F">${N(v)}</b>`:v<0?`<b style="color:#17663A">${N(v)}</b>`:N(0);
 const phB=(b)=>{const s=b.map((v,i)=>v?N(Math.abs(v)+' × '+szL(i,l)):'').filter(Boolean);return s.length?b.map((v,i)=>v?`${v>0?T('bOweHim'):T('bOweUs')} ${Math.abs(v)} × ${szL(i,l)}`:'').filter(Boolean).join('<br>'):T('bQuit')};
 const phM=m=>Math.abs(m)<0.01?T('bQuit'):`${m>0?T('bOweHim'):T('bOweUs')} ${fm(Math.abs(m))} DH`;
 const opL=e=>e.k==='sortie'?T(eIsVente(e)?'eVenS':'eEchS'):e.k==='avance'?T(eNous(e)?(e.src==='excel'&&!e.date?'stA':'eNousPay'):'eIlPaie'):e.k==='entree'?T('recuNosS'):T(EKL[e.k]);
 const det=e=>e.k==='avance'?esc(e.note||''):e.k==='entree'?N(e.q+' × '+szL(e.sz,l))+' · '+esc(brL(0,l)):e.k==='regl'?N(e.q+' × '+szL(e.sz,l)+' · '+fm(e.prix)):N(e.q+' × ')+esc(brL(e.br,l))+' '+szL(e.sz,l)+(num(e.prix)?N(' · '+fm(e.prix)):'');
 const c=[[T('date')],[T('opL')],[T('detail')],[szL(0,l),1],[szL(1,l),1],[szL(2,l),1],[T('argentL'),1],[T('apres')+' '+szL(0,l),1],[szL(1,l),1],[szL(2,l),1],[T('apres')+' DH',1]];
 const sg=v=>v?N((v>0?'+':'')+v):'';
 const rows=[...R.rows].reverse().map(e=>ptr(c,[dOr(e.date,l),`<b>${opL(e)}</b>`,det(e),sg(e.eb[0]),sg(e.eb[1]),sg(e.eb[2]),e.em?N((e.em>0?'+':'')+fm(e.em)):'',bS(e.rb[0]),bS(e.rb[1]),bS(e.rb[2]),`<b>${N(fm(e.rm))}</b>`]));
 const openRow=RP.per!=='tout'?[ptr(c,['',`<i>${T('soldeAvant')}</i>`,'','','','','',bS(R.open.b[0]),bS(R.open.b[1]),bS(R.open.b[2]),`<b>${N(fm(R.open.m))}</b>`])]:[];
 const sc=[[T('taille')],[T('eEchS'),1],[T('eEntS'),1],[T('eRegS'),1],[T('soldeBout'),1]];
 return paperOpen(l)+paperHead(l,T('releveP'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${T('partenaire')} : <b>${pn}</b> (${esc(String(RP.part).toUpperCase())})</span><span>${T('periode')} : <b>${esc(perTxt)}</b></span></div>`)
 +pkp([[T('soldeBout'),phB(all.bal),all.bal.some(v=>v>0)?'#C8321F':'#17663A'],[T('soldeArg'),phM(all.reste),all.reste>0.009?'#C8321F':'#17663A'],[T('eVenS')+' / '+T('eEchS'),N(fm(R.mont))],[T('eIlPaie')+' / '+T('eNousPay'),N(fm(R.av)+' / '+fm(R.paye))]])
 +`<div class="blk"><h4><i style="background:#2BA8E0"></i>${T('soldeBout')} · ${esc(perTxt)}</h4>${ptab(sc,ESZ.map((s,i)=>ptr(sc,[szL(i,l),N(R.sor[i]),N(R.ent[i]),N(R.reg[i]),bS(R.balP[i])])),[T('total'),N(R.sor.reduce((a,x)=>a+x,0)),N(R.ent.reduce((a,x)=>a+x,0)),N(R.reg.reduce((a,x)=>a+x,0)),N(R.balP.reduce((a,x)=>a+x,0))])}<p style="color:#5E616A;font-size:8.5px;margin:3px 0 0">${T('eBalNote2')}</p></div>`
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('releveP')}</h4>${ptab(c,openRow.concat(rows.length?rows:[`<tr><td colspan="11">${T('noEMv')}</td></tr>`]))}</div>`
 +`<div class="blk" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#1B1D22;color:#fff;border-radius:6px;padding:8px 10px;font-weight:700"><span>${T('soldeBout')} : ${phB(all.bal).replace(/<br>/g,' · ')}</span><span style="text-align:end;color:${all.reste>0.009?'#FFB3A9':'#8FE3B0'}">${T('soldeArg')} : ${phM(all.reste)}</span></div>`
 +psig('sigPart','sigRe',l)+pfoot(l,T('releveP'));
}
async function saveCsv(name,lines){const ns=await dlP;if(!ns){toast(tr('csvNo'));return}
 try{await ns.save({filename:name,data:'﻿'+lines.join('\n')});toast(tr('csvOk'))}catch(err){toast(tr(err&&err.code==='declined'?'dlNo':'dlFail'))}}
const csvq=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function exportVCsv(){saveCsv('vides_'+(VF.per==='tout'?'tout':VF.per==='jour'?VF.jour:VF.per==='mois'?VF.mois:VF.annee)+'.csv',['Date;Client;Livreur;Camion;Nature;Taille;Quantité;Source'].concat(vFiltered().map(e=>[e.date,csvq(e.client),csvq(e.livreur),csvq(e.camion),I18N.fr[VKL[e.k]],TYPES[e.ty],e.q,e.src].join(';'))))}
function exportECsv(){const R=pAcc(EF.part,EF);saveCsv('etrangers_'+pName(EF.part)+'.csv',['Date;Partenaire;Nature;Marque;Taille;Quantité;Prix unitaire;Montant'].concat([...R.rows].map(e=>[e.date,csvq(pName(e.part)),I18N.fr[EKL[e.k]],e.k==='avance'?'':BRANDS[e.br],e.k==='avance'?'':ESZ[e.sz],e.k==='avance'?'':e.q,e.k==='sortie'?String(e.prix).replace('.',','):'',(e.k==='sortie'?e.q*e.prix:e.k==='avance'?e.m:0).toFixed(2).replace('.',',')].join(';'))))}

function f9HTML(l){
 const T=k=>tr(k,l),P={per:RP.per,jour:RP.jour||FF.jour,mois:RP.mois,annee:String(RP.annee),liv:RP.scope==='livreur'?RP.liv:'Tous',cli:''},perTxt=perLab(P,l);
 let rows=f9Filtered(P);if(RP.scope==='client'){const k=ck(RP.cli);rows=rows.filter(e=>ck(e.client)===k)}
 rows=[...rows].sort((a,b)=>a.date.localeCompare(b.date));
 const tot=rows.reduce((a,e)=>a+e.m,0),cl=new Set(rows.map(e=>ck(e.client)));
 const showCli=RP.scope!=='client',showLiv=RP.scope!=='livreur';
 const cols=[[T('date')]].concat(showCli?[[T('client')]]:[],showLiv?[[T('livreur')]]:[],[[T('camion')],[T('motif')],[T('montant'),1]]);
 const body=rows.length?rows.map(e=>ptr(cols,[dOr(e.date,l)].concat(showCli?[esc(e.client)]:[],showLiv?[esc(e.livreur||'—')]:[],[esc(e.camion||'—'),esc(e.motif||''),`<b>${N(fm(e.m))}</b>`]))):[`<tr><td colspan="${cols.length}">${T('noRep')}</td></tr>`];
 const scopeTxt=RP.scope==='livreur'?`${T('scLiv')} : <b>${esc(RP.liv)}</b>`:RP.scope==='client'?`${T('scCli')} : <b>${esc(RP.cli)}</b>`:`<b>${T('scTout')}</b>`;
 const gc=[[T('client')],[T('fK2'),1],[T('montant'),1]],gl=[[T('livreur')],[T('fK2'),1],[T('montant'),1]];
 const byCli=f9Group(rows,e=>e.client),byLiv=f9Group(rows,e=>e.livreur||'—');
 return paperOpen(l)+paperHead(l,T('fRepT'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${scopeTxt}</span><span>${T('periode')} : <b>${esc(perTxt)}</b></span></div>`)
 +pkp([[T('fK1'),N(fm(tot)+' DH'),'#C8321F'],[T('fK2'),N(rows.length)],[T('moyOp'),N(fm(rows.length?tot/rows.length:0))],[T('fK4'),N(cl.size)]])
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('fMv')}</h4>${ptab(cols,body,[T('total')].concat(Array(cols.length-2).fill(''),[N(fm(tot))]))}</div>`
 +(showCli?`<div class="blk"><h4><i style="background:#2BA8E0"></i>${T('parCli')}</h4>${ptab(gc,byCli.map(o=>ptr(gc,[esc(o.k),N(o.n),N(fm(o.m))])),[T('total'),N(rows.length),N(fm(tot))])}</div>`:'')
 +(showLiv?`<div class="blk"><h4><i style="background:#F7931E"></i>${T('parLiv')}</h4>${ptab(gl,byLiv.map(o=>ptr(gl,[esc(o.k),N(o.n),N(fm(o.m))])),[T('total'),N(rows.length),N(fm(tot))])}</div>`:'')
 +psig(RP.scope==='livreur'?'sigLiv':'sigCo',RP.scope==='livreur'?'sigCo':'sigRe',l)+pfoot(l,T('fRepT'));
}
function exportFCsv(){saveCsv('fer9_'+(FF.per==='tout'?'tout':FF.per==='jour'?FF.jour:FF.per==='mois'?FF.mois:FF.annee)+'.csv',['Date;Client;Livreur;Camion;Motif;Montant'].concat(f9Filtered().map(e=>[e.date,csvq(e.client),csvq(e.livreur),csvq(e.camion),csvq(e.motif),e.m.toFixed(2).replace('.',',')].join(';'))))}

function amHTML(l){
 const T=k=>tr(k,l),P={per:RP.per,jour:RP.jour||AF.jour,mois:RP.mois,annee:String(RP.annee),liv:RP.scope==='livreur'?RP.liv:'Tous',cli:'',ty:'Tous'},perTxt=perLab(P,l);
 let rows=amFiltered(P);if(RP.scope==='client'){const k=ck(RP.cli);rows=rows.filter(e=>ck(e.client)===k)}
 rows=[...rows].sort((a,b)=>a.date.localeCompare(b.date));
 const tot=rows.reduce((a,e)=>({q:a.q+e.q,m:a.m+e.m,g:a.g+e.gaz,e:a.e+e.emb}),{q:0,m:0,g:0,e:0});
 const showCli=RP.scope!=='client',showLiv=RP.scope!=='livreur';
 const cols=[[T('date')]].concat(showCli?[[T('client')]]:[],showLiv?[[T('livreur')]]:[],[[T('camion')],[T('taille')],[T('qte'),1],[T('prixU'),1],[T('montant'),1],[T('dontGaz'),1],[T('emb'),1]]);
 const lead=cols.length-5;
 const body=rows.length?rows.map(e=>ptr(cols,[dOr(e.date,l)].concat(showCli?[esc(e.client)]:[],showLiv?[esc(e.livreur||'—')]:[],[esc(e.camion||'—'),typL(TYPES[e.ty],l),N(e.q),N(fm(e.pu)),`<b>${N(fm(e.m))}</b>`,N(fm(e.gaz)),N(fm(e.emb))]))):[`<tr><td colspan="${cols.length}">${T('noRep')}</td></tr>`];
 const scopeTxt=RP.scope==='livreur'?`${T('scLiv')} : <b>${esc(RP.liv)}</b>`:RP.scope==='client'?`${T('scCli')} : <b>${esc(RP.cli)}</b>`:`<b>${T('scTout')}</b>`;
 const tc=[[T('taille')],[T('qte'),1],[T('montant'),1],[T('prixMoy'),1]],gc=[[T('client')],[T('qte'),1],[T('montant'),1]],gl=[[T('livreur')],[T('qte'),1],[T('montant'),1]];
 const byT=amGroup(rows,e=>e.ty).sort((a,b)=>a.k-b.k),byC=amGroup(rows,e=>e.client),byL=amGroup(rows,e=>e.livreur||'—');
 return paperOpen(l)+paperHead(l,T('aRepT'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${scopeTxt}</span><span>${T('periode')} : <b>${esc(perTxt)}</b></span></div>`)
 +pkp([[T('aK1'),N(tot.q)],[T('aK2'),N(fm(tot.m)+' DH'),'#C8321F'],[T('dontGaz'),N(fm(tot.g))],[T('aK3'),N(fm(tot.e)),'#17663A']])
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('aMv')}</h4>${ptab(cols,body,[T('total')].concat(Array(lead-1).fill(''),[N(tot.q),'',N(fm(tot.m)),N(fm(tot.g)),N(fm(tot.e))]))}</div>`
 +`<div class="blk"><h4><i style="background:#2BA8E0"></i>${T('parType')}</h4>${ptab(tc,byT.map(o=>ptr(tc,[typL(TYPES[o.k],l),N(o.q),N(fm(o.m)),N(fm(o.q?o.m/o.q:0))])),[T('total'),N(tot.q),N(fm(tot.m)),N(fm(tot.q?tot.m/tot.q:0))])}</div>`
 +(showCli?`<div class="blk"><h4><i style="background:#F7931E"></i>${T('parCli')}</h4>${ptab(gc,byC.map(o=>ptr(gc,[esc(o.k),N(o.q),N(fm(o.m))])),[T('total'),N(tot.q),N(fm(tot.m))])}</div>`:'')
 +(showLiv?`<div class="blk"><h4><i style="background:#1B1D22"></i>${T('parLiv')}</h4>${ptab(gl,byL.map(o=>ptr(gl,[esc(o.k),N(o.q),N(fm(o.m))])),[T('total'),N(tot.q),N(fm(tot.m))])}</div>`:'')
 +`<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('amNote')}</p>`
 +psig(RP.scope==='livreur'?'sigLiv':'sigCo',RP.scope==='livreur'?'sigCo':'sigRe',l)+pfoot(l,T('aRepT'));
}
function exportACsv(){saveCsv('l3amer_'+(AF.per==='tout'?'tout':AF.per==='jour'?AF.jour:AF.per==='mois'?AF.mois:AF.annee)+'.csv',['Date;Client;Livreur;Camion;Taille;Bouteilles;Prix par bouteille;Montant;Gaz déjà compté;Emballage'].concat(amFiltered().map(e=>[e.date,csvq(e.client),csvq(e.livreur),csvq(e.camion),TYPES[e.ty],e.q,String(e.pu).replace('.',','),e.m.toFixed(2).replace('.',','),e.gaz.toFixed(2).replace('.',','),e.emb.toFixed(2).replace('.',',')].join(';'))))}

/* ---------- formulaire : opérations bouteilles ---------- */
function openBt(k){
 $('btK').innerHTML=['achat','vente','echange','inventaire'].map(x=>`<option value="${x}">${tr(BKL[x])}</option>`).join('');
 $('btTy').innerHTML=BS.map(s=>`<option value="${s}">${typL(TYPES[s])}</option>`).join('');
 $('btLiv').innerHTML=opts(['—',...livList()],'—',x=>x==='—'?tr('noLiv2'):x);
 $('btK').value=k||'achat';$('btDate').value=new Date().toISOString().slice(0,10);$('btQ').value='';$('btM').value='';$('btMsg').hidden=true;
 btToggle();$('btDlg').showModal();
}
function btToggle(){
 const k=$('btK').value,S=btStock();
 $('wBtTy').hidden=$('wBtQ').hidden=$('wBtM').hidden=!(k==='achat'||k==='vente');$('wBtLiv').hidden=k==='inventaire';
 $('btML').textContent=tr(k==='achat'?'mPaye':'mRecu');
 const cell=(id,lab)=>`<label class="f" style="flex:1 1 90px"><span>${lab}</span><input type="number" id="${id}" min="0" step="1" inputmode="numeric"></label>`;
 $('wBtE').innerHTML=k==='echange'?BS.map(s=>cell('bto'+s,tr('donne')+' '+typL(TYPES[s]))).join('')+BS.map(s=>cell('btn'+s,tr('recu')+' '+typL(TYPES[s]))).join('')+`<label class="f" style="flex:2 1 200px"><span>${tr('suppEL')}</span><input type="number" id="btp" min="0" step="0.01" inputmode="decimal"></label>`:k==='inventaire'?BS.map(s=>cell('btc'+s,tr('invBt')+' '+typL(TYPES[s]))).join(''):'';
 if(k==='inventaire')BS.forEach(s=>{$('btc'+s).placeholder=S[s].tot});
 btInfo();
}
function btInfo(){const k=$('btK').value;let t='';
 if(k==='achat'||k==='vente'){const r=btRow({k,ty:$('btTy').value,q:$('btQ').value,m:$('btM').value});$('btM').placeholder=fm(r.val);t=`${tr('valFixe')} ${fm(r.val)} · ${tr('gainPerte')} ${(r.gain>=0?'+':'')+fm(r.gain)}`}
 else if(k==='echange'){const o=[0,0,0,0],n=[0,0,0,0];BS.forEach(s=>{o[s]=$('bto'+s)?$('bto'+s).value:0;n[s]=$('btn'+s)?$('btn'+s).value:0});const r=btRow({k,o,n,p:$('btp')?$('btp').value:0});t=`${tr('gainPerte')} ${(r.gain>=0?'+':'')+fm(r.gain)}`}
 else{const S=btStock();t=tr('stTot')+' : '+BS.map(s=>typL(TYPES[s])+' '+S[s].tot).join(' · ')}
 $('btInfo').textContent=t}
function saveBt(){
 const k=$('btK').value,d=$('btDate').value,lv=$('btLiv').value,msg=x=>{$('btMsg').hidden=false;$('btMsg').textContent=x};
 if(!d){msg(tr('qReq'));return}
 const e={id:'m'+Date.now(),date:d,livreur:k==='inventaire'||lv==='—'?'':lv,camion:'',k,src:'manuel',net:0};
 if(k==='inventaire'){const S=btStock(),dd=[0,0,0,0],c=[0,0,0,0];let any=false;BS.forEach(s=>{const v=$('btc'+s).value;if(v!==''){any=true;c[s]=Math.round(num(v));dd[s]=c[s]-S[s].tot}else c[s]=S[s].tot});if(!any){msg(tr('qReq'));return}Object.assign(e,{d:dd,compte:c,val:0,m:0,gain:0})}
 else if(k==='echange'){const o=[0,0,0,0],n=[0,0,0,0];BS.forEach(s=>{o[s]=Math.round(num($('bto'+s).value));n[s]=Math.round(num($('btn'+s).value))});const r=btRow({k,o,n,p:$('btp').value});if(!r.d.some(v=>v)){msg(tr('qReq'));return}Object.assign(e,{o,n,p:r.p,d:r.d,val:r.val,m:r.p,gain:r.gain,net:0})}
 else{const r=btRow({k,ty:$('btTy').value,q:Math.round(num($('btQ').value)),m:$('btM').value});if(!r.q){msg(tr('qReq'));return}Object.assign(e,{ty:r.ty,q:r.q,d:r.d,val:r.val,m:r.m,gain:r.gain})}
 bts.push(e);store.set('gt_bt',bts);$('btDlg').close();toast(tr('mvSaved'));refresh();
}
function delBt(id){const e=bts.find(x=>x.id===id);if(!e||e.src==='tournee')return;bts=bts.filter(x=>x.id!==id);store.set('gt_bt',bts);toast(tr('mvDel'));refresh()}

function avHTML(l){
 const T=k=>tr(k,l),P={per:RP.per,jour:RP.jour||BF.jour,mois:RP.mois,annee:String(RP.annee),liv:RP.scope==='livreur'?RP.liv:'Tous',k:'Tous'},perTxt=perLab(P,l);
 const rows=[...btFiltered(P)].sort((a,b)=>a.date.localeCompare(b.date));
 const tot=rows.reduce((a,e)=>({ach:a.ach+(e.k==='achat'?e.m:0),ven:a.ven+(e.k==='vente'?e.m:0),venV:a.venV+(e.k==='vente'?e.val:0),ech:a.ech+(e.k==='echange'?e.gain:0),g:a.g+e.gain,net:a.net+(e.net||0)}),{ach:0,ven:0,venV:0,ech:0,g:0,net:0});
 const showLiv=RP.scope!=='livreur';
 const cols=[[T('date')]].concat(showLiv?[[T('livreur')]]:[],[[T('nature')],[T('detail')],[T('valFixe'),1],[T('montant'),1],[T('gainPerte'),1],[T('effetNet'),1]]);
 const g=v=>`<b style="color:${v>=0?'#17663A':'#C8321F'}">${N((v>0?'+':'')+fm(v))}</b>`;
 const body=rows.length?rows.map(e=>ptr(cols,[dOr(e.date,l)].concat(showLiv?[esc(e.livreur||'—')]:[],[T(BKL[e.k]),esc(btDetail(e,l)),e.k==='echange'?'':N(fm(e.val)),e.k==='echange'?(num(e.p)?N('+'+fm(num(e.p))):''):N(fm(e.m)),g(e.gain),e.net?N(fm(e.net)):'—']))):[`<tr><td colspan="${cols.length}">${T('noRep')}</td></tr>`];
 const lc=[[T('livreur')],[T('fK2'),1],[T('avK1'),1],[T('avK2'),1],[T('avK3'),1],[T('gainPerte'),1]];
 const byL=btByLiv(rows);
 return paperOpen(l)+paperHead(l,T('avRepT'),`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${RP.scope==='livreur'?`${T('scLiv')} : <b>${esc(RP.liv)}</b>`:`<b>${T('scTout')}</b>`}</span><span>${T('periode')} : <b>${esc(perTxt)}</b></span></div>`)
 +pkp([[T('avK1'),N(fm(tot.ach))],[T('avK2'),N(fm(tot.ven))+` <small style="font-weight:400">/ ${N(fm(tot.venV))}</small>`],[T('avK3'),N((tot.ech>0?'+':'')+fm(tot.ech))],[T('avK4'),N((tot.g>0?'+':'')+fm(tot.g)+' DH'),tot.g>=0?'#17663A':'#C8321F']])
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('avMv')}</h4>${ptab(cols,body,[T('total')].concat(Array(cols.length-5).fill(''),[N(fm(tot.ach+tot.ven)),g(tot.g),N(fm(tot.net))]))}</div>`
 +(showLiv?`<div class="blk"><h4><i style="background:#F7931E"></i>${T('avParLiv')}</h4>${ptab(lc,byL.map(o=>ptr(lc,[esc(o.k),N(o.n),N(fm(o.ach)),N(fm(o.ven)),N(fm(o.ech)),g(o.gain)])),[T('total'),N(rows.length),N(fm(tot.ach)),N(fm(tot.ven)),N(fm(tot.ech)),g(tot.g)])}</div>`:'')
 +`<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('btNote')}</p>`
 +psig(RP.scope==='livreur'?'sigLiv':'sigCo',RP.scope==='livreur'?'sigCo':'sigRe',l)+pfoot(l,T('avRepT'));
}
function stHTML(l){
 const T=k=>tr(k,l),S=btStock(),c=[[T('taille')],[T('stInit'),1],[T('stAch'),1],[T('stVen'),1],[T('stEch'),1],[T('stAM'),1],[T('stTot'),1],[T('stCli'),1],[T('stDep'),1],[T('stVal'),1]];
 const tv=BS.reduce((a,s)=>a+S[s].val,0),tt=BS.reduce((a,s)=>a+S[s].tot,0);
 return paperOpen(l)+paperHead(l,T('stRepT'),'')
 +pkp(BS.map(s=>[typL(TYPES[s],l),N(S[s].tot)]).concat([[T('stVal'),N(fm(tv)+' DH')]]))
 +`<div class="blk"><h4><i style="background:#2BA8E0"></i>${T('stT')}</h4>${ptab(c,BS.map(s=>{const o=S[s];return ptr(c,[typL(TYPES[s],l),N(o.inv),N(o.ach),N(o.ven),N(o.ech),N(o.am),`<b>${N(o.tot)}</b>`,N(o.cli),N(o.dep),N(fm(o.val))])}),[T('total'),...['inv','ach','ven','ech','am'].map(k=>N(BS.reduce((a,s)=>a+S[s][k],0))),N(tt),N(BS.reduce((a,s)=>a+S[s].cli,0)),N(BS.reduce((a,s)=>a+S[s].dep,0)),N(fm(tv))])}</div>
<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('stNote')}</p>`+psig('sigCo','sigRe',l)+pfoot(l,T('stRepT'));
}
function exportBCsv(){saveCsv('achats_ventes_'+(BF.per==='tout'?'tout':BF.per==='jour'?BF.jour:BF.per==='mois'?BF.mois:BF.annee)+'.csv',['Date;Livreur;Nature;Détail;Valeur fixe;Montant;Gain/perte;Effet net'].concat(btFiltered().map(e=>[e.date,csvq(e.livreur),I18N.fr[BKL[e.k]],csvq(btDetail(e,'fr')),e.k==='echange'?'':e.val.toFixed(2).replace('.',','),e.k==='echange'?'':e.m.toFixed(2).replace('.',','),e.gain.toFixed(2).replace('.',','),(e.net||0).toFixed(2).replace('.',',')].join(';'))))}

/* ---------- stock : inventaire, remorque ---------- */
let SK={mode:'inv',id:''};
const skRow=(pre,vals,ph)=>`<div class="skg">${T5.map(i=>`<label class="f"><span>${typL(TYPES[i])}</span><input type="number" min="0" step="1" inputmode="numeric" id="${pre}${i}" value="${vals&&vals[i]!==''&&vals[i]!=null?vals[i]:''}" placeholder="${ph?ph[i]:''}"></label>`).join('')}</div>`;
const skVals=pre=>T5.map(i=>{const e=$(pre+i);return e&&e.value!==''?Math.round(num(e.value)):''});
function openSk(mode,id){SK={mode,id};const R=stockAll(),today=new Date().toISOString().slice(0,10);$('skMsg').hidden=true;
 if(mode==='inv'){$('skT').textContent=tr('stInvT');
  $('skBody').innerHTML=`<div class="fbar"><label class="f"><span>${tr('date')}</span><input type="date" id="skDate" value="${today}"></label><label class="f"><span>${tr('stState')}</span><select id="skSt">${SS.map(k=>`<option value="${k}">${tr(SSL[k])}</option>`).join('')}</select></label><label class="f" style="flex:2 1 240px"><span>${tr('stMoment')}</span><select id="skM"><option value="debut">${tr('stDebut')}</option><option value="fin">${tr('stFin')}</option></select></label></div><div class="note" style="margin:6px 0 0">${tr('stInvNote')}</div>${skRow('skc',null,R.pl)}`;}
 else if(mode==='dep'){$('skT').textContent=tr('remDep').replace('+ ','');
  $('skBody').innerHTML=`<div class="fbar"><label class="f"><span>${tr('dateDep')}</span><input type="date" id="skDate" value="${today}"></label><label class="f" style="flex:2 1 220px"><span>${tr('remName')}</span><input id="skName" autocomplete="off" list="remList"><datalist id="remList">${remNames().map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label></div><div class="fbar" style="margin-top:8px"><label class="f" style="flex:2 1 220px"><span>${tr('chauffeurL')}</span><select id="skCh"><option value="">—</option>${staff.filter(s=>s.actif!==false).map(s=>`<option value="${s.id}">${s.id} · ${esc(s.nom)}</option>`).join('')}</select></label><label class="f"><span>${tr('primeRem')}</span><input type="number" min="0" step="1" id="skPrime" value="${primeRemDef()}"></label></div><div class="note" style="margin:10px 0 0;font-weight:700">${tr('envVi')}</div>${skRow('skv',null,R.vi)}<div class="note" style="margin:0;font-weight:700">${tr('envDf')}</div>${skRow('skd',null,R.df)}<p class="note" style="margin:0">${tr('remNote')}</p>`;}
 else{const e=stk.find(x=>x.id===id);if(!e)return;$('skT').textContent=tr('remVal')+' — '+(e.rem||'')+' ('+dfr(e.dateDep)+')';
  const sent=T5.map(i=>e.envVi[i]+e.envDf[i]);
  $('skBody').innerHTML=`<div class="note" style="margin:0 0 8px">${tr('remInfoDep')} : ${T5.filter(i=>sent[i]).map(i=>N(sent[i]+' × '+typL(TYPES[i]))).join(' · ')||'—'}</div><div class="fbar"><label class="f"><span>${tr('dateRet')}</span><input type="date" id="skDate" value="${today}"></label><label class="f" style="flex:2 1 200px"><span>${tr('bl')}</span><input id="skBl" autocomplete="off"></label></div><div class="note" style="margin:10px 0 0;font-weight:700">${tr('recPl')}</div>${skRow('skr',sent)}`;}
 skInfo();$('skDlg').showModal()}
function skInfo(){const R=stockAll();let t='';
 if(SK.mode==='inv'){const k=$('skSt').value;T5.forEach(i=>{$('skc'+i).placeholder=R[k][i]});t=tr(SSL[k])+' : '+T5.map(i=>typL(TYPES[i])+' '+R[k][i]).join(' · ')}
 else if(SK.mode==='val'){const r=skVals('skr');t=tr('coutAf')+' : '+fm(T5.reduce((a,i)=>a+num(r[i])*pAch(i),0))+' DH'}
 else{t=tr('stVi')+' : '+T5.map(i=>typL(TYPES[i])+' '+R.vi[i]).join(' · ')+' — '+tr('stDf')+' : '+T5.map(i=>typL(TYPES[i])+' '+R.df[i]).join(' · ')}
 $('skInfo').textContent=t}
function saveSk(){const d=$('skDate').value,msg=x=>{$('skMsg').hidden=false;$('skMsg').textContent=x};if(!d){msg(tr('qReq'));return}
 if(SK.mode==='inv'){const k=$('skSt').value,c=skVals('skc');if(c.every(v=>v===''))return msg(tr('qReq'));const R=stockAll();
  stk.push({id:'s'+Date.now(),k:'inv',date:d,m:($('skM')&&$('skM').value)||'debut',st:k,counts:c,delta:T5.map(i=>c[i]===''?0:c[i]-R[k][i])});store.set('gt_stk',stk);toast(tr('mvSaved'))}
 else if(SK.mode==='dep'){const v=skVals('skv').map(x=>x===''?0:x),f=skVals('skd').map(x=>x===''?0:x);if(!v.some(x=>x)&&!f.some(x=>x))return msg(tr('qReq'));
  const rid='s'+Date.now(),ch=stById($('skCh').value),pr=num($('skPrime').value);
  stk.push({id:rid,k:'rem',dateDep:d,rem:$('skName').value.trim(),sid:ch?ch.id:'',chauffeur:ch?ch.nom:'',prime:pr,envVi:v,envDf:f,status:'route',recPl:z5(),dateRet:'',bl:''});store.set('gt_stk',stk);
  /* la prime n'est plus une charge au départ : elle est due au chauffeur (page Paie) et passe en charge le jour où elle est payée */
  toast(tr('remSaved'))}
 else{const e=stk.find(x=>x.id===SK.id);if(!e)return;const r=skVals('skr').map(x=>x===''?0:x);if(!r.some(x=>x))return msg(tr('qReq'));
  Object.assign(e,{status:'recu',dateRet:d,recPl:r,bl:$('skBl').value.trim()});store.set('gt_stk',stk);payRemPrime(e);toast(tr('remOk'))}
 $('skDlg').close();refresh()}
function delRem(id){const e=stk.find(x=>x.id===id);if(!e||e.status!=='route')return;stk=stk.filter(x=>x.id!==id);store.set('gt_stk',stk);chgs=chgs.filter(c=>c.rid!==id);store.set('gt_chg',chgs);toast(tr('mvDel'));refresh()}
function delInv(id){stk=stk.filter(x=>!(x.id===id&&x.k==='inv'));store.set('gt_stk',stk);toast(tr('mvDel'));refresh()}
const remSent=e=>T5.map(i=>e.envVi[i]+e.envDf[i]);
function stkHTML(l){const T=k=>tr(k,l),R=stockAll(),ty=i=>typL(TYPES[i],l),sm=a=>a.reduce((x,y)=>x+y,0);
 const sc=[[T('taille')],[T('stPl'),1],[T('stVi'),1],[T('stDf'),1],[T('stRoute'),1],[T('stCli2'),1],[T('stTotE'),1]];
 const fl=(title,rows,eq)=>{const c=[[''],...T5.map(i=>[ty(i),1])];return `<div class="blk"><h4><i style="background:#2BA8E0"></i>${title}</h4>${ptab(c,rows.map(r=>ptr(c,[r[0],...r[1].map(v=>N(v))])),[T('stEq'),...eq.map(v=>`<b>${N(v)}</b>`)])}</div>`};
 const trips=remTrips().slice(0,40),tc=[[T('dateDep')],[T('remName')],[T('remInfoDep'),1],[T('statut')],[T('dateRet')],[T('recPl'),1],[T('ecartRem'),1],[T('bl')]];
 return paperOpen(l)+paperHead(l,T('stRepT2'),'')
 +pkp([[T('stPl'),N(sm(R.pl))],[T('stVi'),N(sm(R.vi))],[T('stDf'),N(sm(R.df)),'#C8321F'],[T('stRoute'),N(sm(R.route))]])
 +`<div class="blk"><h4><i style="background:#E63B2E"></i>${T('tabSt')}</h4>${ptab(sc,T5.map(i=>ptr(sc,[ty(i),`<b>${N(R.pl[i])}</b>`,`<b>${N(R.vi[i])}</b>`,`<b>${N(R.df[i])}</b>`,N(R.route[i]),N(R.cli[i]),N(R.tot[i])])),[T('total'),N(sm(R.pl)),N(sm(R.vi)),N(sm(R.df)),N(sm(R.route)),N(sm(R.cli)),N(sm(R.tot))])}</div>`
 +fl(T('stPl'),[[T('fInv'),R.F.pl.inv],[T('fRemIn'),R.F.pl.rem],[T('fTourOut'),R.F.pl.tour],[T('fDep'),R.F.pl.dep]],R.pl)
 +fl(T('stVi'),[[T('fInv'),R.F.vi.inv],[T('fTourVi'),R.F.vi.tour],[T('fRemOut'),R.F.vi.rem],[T('fBt'),R.F.vi.bt],[T('fDep'),R.F.vi.dep],[T('fEtr'),R.F.vi.etr]],R.vi)
 +fl(T('stDf'),[[T('fInv'),R.F.df.inv],[T('fTourDf'),R.F.df.tour],[T('fRemOut'),R.F.df.rem]],R.df)
 +`<div class="blk"><h4><i style="background:#F7931E"></i>${T('remHist')}</h4>${ptab(tc,trips.length?trips.map(e=>{const s=sm(remSent(e)),r=e.status==='recu'?sm(e.recPl):0;return ptr(tc,[N(dfr(e.dateDep)),esc(e.rem||'—'),N(s),e.status==='recu'?T('stRecu'):`<b style="color:#8A4B00">${T('enAtt')}</b>`,e.dateRet?N(dfr(e.dateRet)):'',e.status==='recu'?N(r):'',e.status==='recu'?N(r-s):'',esc(e.bl||'')])}):[`<tr><td colspan="8">${T('noRem')}</td></tr>`])}</div>`
 +`<p class="blk" style="color:#5E616A;font-size:9px;margin:0">${T('stockNote2')}</p>`+psig('sigCo','sigRe',l)+pfoot(l,T('stRepT2'));
}

/* ---------- impression directe (fenêtre d'impression du navigateur, A4) ---------- */
function printNow(html,n){let a=document.getElementById('printArea');if(!a){a=document.createElement('div');a.id='printArea';document.body.appendChild(a)}
 a.innerHTML=Array.from({length:Math.max(1,Math.min(10,n||1))},()=>`<div class="pp">${html}</div>`).join('');
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 document.body.classList.add('printing');
 const done=()=>{document.body.classList.remove('printing');a.innerHTML='';window.removeEventListener('afterprint',done)};
 window.addEventListener('afterprint',done);
 const imgs=[...a.querySelectorAll('img')].filter(i=>!i.complete);
 Promise.all(imgs.map(i=>new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(()=>window.print(),80))}
function printBon(){if(bonT)printNow(bonHTML(bonT,$('bonLang').value),parseInt($('nCop').value,10)||1)}
function printCr(){const l=$('cpLang').value;if(CP.scope==='client'&&!balances().get(ck($('cpCli').value))){$('cpMsg').textContent=tr('cliReq');return}printNow(crHTML(l),parseInt($('cpN').value,10)||1)}
function printRp(){if(RP.kind==='vides'&&RP.scope==='client'&&!vBal().get(ck(RP.cli))){$('rpMsg').textContent=tr('cliReq');return}printNow(rpHTML($('rpLang').value),parseInt($('rpN').value,10)||1)}
/* feuille du chauffeur de la remorque → voyage (départ puis retour) */
/* applique un BL Afriquia vérifié à un voyage en attente (sans feuille du chauffeur) */
function remApplyBL(rid,b){const e=stk.find(s=>s.id===rid);if(!e)return null;const pl=z5(),rt=z5();(b.lignes||[]).forEach(l=>{if(l.ty>=0){pl[l.ty]+=Math.round(num(l.livree));rt[l.ty]+=Math.round(num(l.retenue))}});
 Object.assign(e,{status:'recu',dateRet:b.date,recPl:pl,retVi:rt,bl:b.numero,blId:b.id||''});store.set('gt_stk',stk);payRemPrime(e);refresh();return e}
function remDeclApply(dc,withRet){const x=dc.data||{},arr=a=>T5.map(i=>Math.max(0,Math.round(num((a||[])[i]))));
 let e=dc.rid&&stk.find(s=>s.id===dc.rid);
 if(!e){const rid='s'+Date.now(),ch=stById(dc.sid),pr=primeRemDef(),dd=x.dateDep||dc.date;
  e={id:rid,k:'rem',dateDep:dd,rem:x.rem||'',sid:dc.sid||'',chauffeur:ch?ch.nom:(dc.livreur||''),prime:pr,envVi:arr(x.vi),envDf:arr(x.df),status:'route',recPl:z5(),dateRet:'',bl:'',declId:dc.id};stk.push(e);}
 if(withRet&&arr(x.pl).some(v=>v))Object.assign(e,{status:'recu',dateRet:x.dateRet||new Date().toISOString().slice(0,10),recPl:arr(x.pl),retVi:arr(x.ret),bl:x.bl||'',blId:x.blId||'',chq:{m:num(x.chqM),num:x.chqN||'',photo:x.chqPhoto||''}});
 if(e.status==='recu')payRemPrime(e);
 store.set('gt_stk',stk);refresh();return e}

/* prime du chauffeur de la remorque : payée (charge du jour) quand le gérant valide le retour — une seule fois par voyage */
function payRemPrime(e){if(!e||!(num(e.prime)>0))return;if(chgs.some(c=>c.rid===e.id&&(c.src==='remorque'||c.src==='paie')))return;
 addChg({date:new Date().toISOString().slice(0,10),cat:'primeRem',veh:e.rem||'Remorque',sid:e.sid||'',lib:tr('primeRemLib')+(e.chauffeur?' — '+e.chauffeur:''),m:num(e.prime),src:'remorque',rid:e.id})}
