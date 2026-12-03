/* ---------- Bon de tournée ---------- */
const COMPANY='GazToday · 23 Bloc 3 Biranzarane, Sefrou · IF 15235040 · TP 15314585 · ICE 001668913000020';
const dlP=(window.claude&&typeof window.claude.use==='function')?Promise.resolve(window.claude.use('downloads')).catch(()=>null):Promise.resolve(null);
let bonT=null;const jsL={};
const bonNo=t=>'BT-'+t.date.replace(/-/g,'')+'-'+String(t.camion).split('-')[0];
/* QR code imprimé : on le scanne avec le téléphone pour ouvrir le même document dans GazToday */
const qrBase=()=>{try{return location.origin&&/^https?:/.test(location.origin)?location.origin:'https://gaztoday.com'}catch(e){return 'https://gaztoday.com'}};
function qrBox(path,l){try{return `<div class="pqr">${qrSvg(qrBase()+'/#v='+path,58)}<span>${tr('qrScan',l)}</span></div>`}catch(e){return ''}}
/* courbe du solde d'un client (crédits accordés − recouvrés, jour après jour) */
function soldeChart(evs,l){
 if(evs.length<2)return '';
 const pts=[];let s=0;evs.forEach(e=>{s+=e.k==='accordé'?e.m:-e.m;pts.push([e.date,Math.round(s*100)/100])});
 const W=700,H=130,P=34,mx=Math.max(1,...pts.map(p=>p[1])),mn=Math.min(0,...pts.map(p=>p[1]));
 const t0=new Date(pts[0][0]).getTime(),t1=Math.max(t0+864e5,new Date(pts[pts.length-1][0]).getTime());
 const X=d=>P+(new Date(d).getTime()-t0)/(t1-t0)*(W-2*P),Y=v=>H-22-(v-mn)/(mx-mn||1)*(H-40);
 let d='';pts.forEach((p,i)=>{const x=X(p[0]),y=Y(p[1]);d+=(i?`H${x.toFixed(1)}V${y.toFixed(1)}`:`M${x.toFixed(1)} ${y.toFixed(1)}`)});
 const last=pts[pts.length-1];
 return `<div><h4><i style="background:#2BA8E0"></i>${tr('soldeEvol',l)}</h4><svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;background:#F7FAFC;border-radius:6px">
<line x1="${P}" x2="${W-P}" y1="${Y(0)}" y2="${Y(0)}" stroke="#C9D3DD" stroke-width="1"/>
<path d="${d}V${Y(0)}H${X(pts[0][0])}Z" fill="rgba(230,59,46,.10)"/><path d="${d}" fill="none" stroke="#E63B2E" stroke-width="2.2"/>
<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4" fill="#E63B2E"/><text x="${Math.min(W-P,X(last[0]))}" y="${Math.max(12,Y(last[1])-8)}" text-anchor="end" font-size="11" font-weight="700" fill="#9E2414">${fm(last[1])} DH</text>
<text x="${P}" y="${H-6}" font-size="10" fill="#5E616A">${dfr(pts[0][0])}</text><text x="${W-P}" y="${H-6}" font-size="10" fill="#5E616A" text-anchor="end">${dfr(pts[pts.length-1][0])}</text></svg></div>`;
}
function bonHTML(t,l){
 const c=calc(t),T=k=>tr(k,l),sum=f=>t.gaz.reduce((a,x)=>a+num(x[f]),0);
 const tb=(cols,rows,foot)=>`<table><thead><tr>${cols.map(x=>`<th style="text-align:${x[1]?'end':'start'}">${x[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>`<td style="text-align:${cols[i][1]?'end':'start'}">${v}</td>`).join('')}</tr>`).join('')}</tbody>${foot?`<tfoot><tr>${foot.map((v,i)=>`<td style="text-align:${cols[i][1]?'end':'start'}">${v}</td>`).join('')}</tr></tfoot>`:''}</table>`;
 const gR=GORD.map(i=>[TYPES[i],i]).map(([ty,i])=>[typL(ty,l),N(num(t.gaz[i].s)),N(num(t.gaz[i].r)),N(c.g[i].v),N(num(t.gaz[i].d)),N(fm(tarifs.gaz[i])),N(fm(c.g[i].m))]);
 const bR=TYPES.slice(0,4).map((ty,i)=>[typL(ty,l),N(num(t.bout[i].v)),N(num(t.bout[i].a)),N(fm(num(t.bout[i].r))),N(fm(num(t.bout[i].e)))]);
 const cR=t.credits.length?t.credits.map(x=>[esc(x.cl||'—'),T(x.k==='accordé'?'accP':'recP'),N(num(x.q)),N(fm(num(x.dh))),N(fm(c.cv(x)))]):[[T('noCrP'),'','','','']];
 const dR=t.depenses.length?t.depenses.map(x=>[esc(catL(x.cat,l)),esc(x.lib||''),num(x.q)?N(num(x.q)+' × '+typL(TYPES[+x.ty||0],l)+' = '+fm(depBVal(x))):'',N(fm(depVal(x)))]):[[T('noDpP'),'','','']];
 const info=[[T('date'),dfr(t.date)],[T('camion'),t.camion],[T('livreur'),t.livreur==='—'?T('noLiv2'):t.livreur],[T('voyages'),num(t.voyages)],[T('doublages'),num(t.doublages)]];
 const ok=Math.abs(c.ecart)<0.01,now=new Date().toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
 return `<div class="paper" lang="${l}" dir="${l==='ar'?'rtl':'ltr'}" style="font-family:${l==='ar'?"'IBM Plex Sans Arabic','Plus Jakarta Sans'":"'Plus Jakarta Sans','IBM Plex Sans Arabic'"},sans-serif"><div class="ph"><img src="logo.webp" alt="GazToday"><div style="text-align:end"><div style="font-size:17px;font-weight:800">${T('bonTitle')}</div><div style="color:#5E616A;font-size:9px">${N('N° '+esc(bonNo(t)))}</div></div>${qrBox('t:'+t.id,l)}</div>
<div class="bar"><i style="background:#2BA8E0"></i><i style="background:#F7931E"></i><i style="background:#E63B2E"></i></div>
<div style="color:#5E616A;font-size:8.5px" dir="ltr">${COMPANY}</div>
<div class="info">${info.map(x=>`<div><span>${x[0]}</span><b>${N(esc(x[1]))}</b></div>`).join('')}</div>
<div><h4><i style="background:#2BA8E0"></i>${T('s2')}</h4>${tb([[T('type')],[T('sortie'),1],[T('retour'),1],[T('vendu'),1],[T('defect'),1],[T('prix'),1],[T('montant')+' DH',1]],gR,[T('total'),N(sum('s')),N(sum('r')),N(c.g.reduce((a,x)=>a+x.v,0)),N(sum('d')),'',N(fm(c.gaz))])}</div>
<div class="two"><div style="display:flex;flex-direction:column;gap:8px">
${(t.bout||[]).some(x=>num(x.v)||num(x.a)||num(x.r)||num(x.e))?`<div><h4><i style="background:#F7931E"></i>${T('consB')}</h4>${tb([[T('type')],[T('vente'),1],[T('achat'),1],[T('br'),1],[T('be'),1]],bR,[T('montant'),N(fm(c.bv)),N(fm(c.ba)),N(fm(c.br)),N(fm(c.be))])}</div>`:''}
${c.B2.length?`<div><h4><i style="background:#F7931E"></i>${T('s3n')}</h4>${tb([[T('nature')],[T('detail')],[T('valFixe'),1],[T('montant'),1],[T('gainPerte'),1],[T('effetNet'),1]],(t.bt2||[]).map((x,i)=>{const r=c.B2[i];return [T(BKL[r.k]),esc(btDetail({k:r.k,ty:r.ty,q:r.q,o:x.o||[],n:x.n||[]},l)),r.k==='echange'?'':N(fm(r.val)),r.k==='echange'?'':N(fm(r.m)),N((r.gain>0?'+':'')+fm(r.gain)),r.net?N(fm(r.net)):'—']}))}</div>`:''}
<div><h4><i style="background:#E63B2E"></i>${T('crCli')}</h4>${tb([[T('client')],[T('nat')],[T('q12'),1],[T('dh'),1],[T('valeur'),1]],cR)}</div>
<div><h4><i style="background:#1B1D22"></i>${T('depT')}</h4>${tb([[T('cat')],[T('detail')],[T('boutL'),1],[T('montant'),1]],dR,[T('total'),'','',N(fm(c.dep))])}</div>
${(t.vides||[]).filter(v=>num(v.q)).length?`<div><h4><i style="background:#2BA8E0"></i>${T('s6')}</h4>${tb([[T('client')],[T('nature')],[T('taille')],[T('qte'),1]],(t.vides||[]).filter(v=>num(v.q)).map(v=>[esc(v.cl||'—'),T(VKL[v.k]),typL(TYPES[+v.ty],l),N(num(v.q))]))}</div>`:''}
${(t.etr||[]).filter(x=>num(x.q)).length?`<div><h4><i style="background:#F7931E"></i>${T('s7')}</h4>${tb([[T('marque')],[T('taille')],[T('qte'),1],[T('montRecu'),1]],(t.etr||[]).filter(x=>num(x.q)).map(x=>[esc(brL(+x.br,l)),szL(+x.sz,l),N(num(x.q)),N(fm(num(x.m)))]),[T('total'),'',N((t.etr||[]).reduce((a,x)=>a+num(x.q),0)),N(fm(c.em))])}</div>`:''}
${(t.amer||[]).filter(x=>num(x.q)*num(x.pu)).length?`<div><h4><i style="background:#17803F"></i>${T('s9')}</h4>${tb([[T('client')],[T('taille')],[T('qte'),1],[T('prixU'),1],[T('montant'),1],[T('dontGaz'),1]],(t.amer||[]).filter(x=>num(x.q)*num(x.pu)).map(x=>[esc(x.cl||'—'),typL(TYPES[+x.ty],l),N(num(x.q)),N(fm(num(x.pu))),N(fm(num(x.q)*num(x.pu))),N(fm(num(x.q)*(tarifs.gaz[+x.ty]||0)))]),[T('total'),'','','',N(fm(c.am)),N(fm(c.amG))])}</div>`:''}
${(t.fer9||[]).filter(x=>f9m(x)).length?`<div><h4><i style="background:#E63B2E"></i>${T('s8')}</h4>${tb([[T('client')],[T('motif')],[T('montant'),1]],(t.fer9||[]).filter(x=>f9m(x)).map(x=>[esc(x.cl||'—'),esc(x.mo||''),N(fm(f9m(x)))]),[T('total'),'',N(fm(c.f9))])}</div>`:''}
${(t.bil||[]).some(x=>num(x))||(t.chqs||[]).some(x=>num(x.m))||(t.virs||[]).some(x=>num(x.m))?`<div><h4><i style="background:#2BA8E0"></i>${T('encT')}</h4>${tb([[T('coupure')],[T('nombre'),1],[T('montant'),1]],[...DEN.map((d,i)=>[d,num((t.bil||[])[i])]).filter(x=>x[1]).map(([d,q])=>[N(fm(d[0])+' DH')+' · '+T(d[1]==='b'?'billet':'piece'),N(q),N(fm(d[0]*q))]),...(t.chqs||[]).filter(x=>num(x.m)).map(x=>[T('cheque')+(payLab(x)?' · '+esc(payLab(x)):''),'',N(fm(num(x.m)))]),...(t.virs||[]).filter(x=>num(x.m)).map(x=>[T('virement')+(payLab(x)?' · '+esc(payLab(x)):''),'',N(fm(num(x.m)))])],[T('totEncF'),'',N(fm(c.verse))])}</div>`:''}</div>
<div class="rb"><b style="font-size:10.5px">${T('recap')}</b>${RLs(c).map(x=>`<div><span>${T(x[0])}</span><b>${N(fm(c[x[1]]))}</b></div>`).join('')}
<div class="nb"><span style="font-size:8.5px">${T('net')}</span><b>${N(fm(c.net)+' DH')}</b></div>
<div><span>${T('vEsp')}</span><b>${N(fm(num(t.vEsp)))}</b></div><div><span>${T('vPie')}</span><b>${N(fm(num(t.vPie)))}</b></div><div><span>${T('vChq')}</span><b>${N(fm(num(t.vChq)))}</b></div><div><span>${T('vVir')}</span><b>${N(fm(num(t.vVir)))}</b></div><div><span><b>${T('totEncF')}</b></span><b>${N(fm(c.verse))}</b></div>
<div style="border:0;color:${ok?'#6FDB9A':'#FF8577'};font-weight:700"><span>${T(ok?'okC':c.ecart<0?'manque':'exces')}</span><b>${N(fm(Math.abs(c.ecart)))}</b></div></div></div>
<div class="sig"><div>${T('sigCh')}</div><div>${T('sigCo')}</div><div>${T('sigRe')}</div></div>
<div class="ft"><span>GazToday — Energie every day</span><span>${T('printed')} ${N(now)} · ${N('N° '+esc(bonNo(t)))}</span></div></div>`;
}
function loadJs(k,src){if(!jsL[k])jsL[k]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{delete jsL[k];rej(new Error('load'))};document.head.appendChild(s)});return jsL[k]}
const libs=()=>Promise.all([window.jspdf?1:loadJs('pdf','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),window.html2canvas?1:loadJs('h2c','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js')]);
function showPrev(){$('bonPrev').innerHTML=bonHTML(bonT,$('bonLang').value)}
function openBon(t){
 bonT=JSON.parse(JSON.stringify(t));$('bonLang').value=LANG;showPrev();
 $('bonMsg').textContent=tr('pdfInfo');$('bonDl').disabled=false;$('bonDlg').showModal();libs().catch(()=>{});
 dlP.then(ns=>{if(!ns){$('bonDl').disabled=true;$('bonMsg').textContent=tr('pdfNo')}});
}
async function downloadBon(){
 const n=parseInt($('nCop').value,10)||1,l=$('bonLang').value;
 const ns=await dlP;if(!ns)return;
 $('bonDl').disabled=true;$('bonMsg').textContent=tr('pdfMaking');
 try{
  try{await libs()}catch(e){$('bonMsg').textContent=tr('pdfLoad');return}
  const host=$('printHost');host.innerHTML=bonHTML(bonT,l);
  try{await document.fonts.ready}catch(e){}
  const img=host.querySelector('img');if(img&&!img.complete)await new Promise(r=>{img.onload=img.onerror=r});
  const cv=await window.html2canvas(host.firstElementChild,{scale:2.5,backgroundColor:'#ffffff',useCORS:true,logging:false});
  host.innerHTML='';
  const data=cv.toDataURL('image/jpeg',0.92),doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  let w=210,h=cv.height*210/cv.width,x=0;if(h>297){h=297;w=cv.width*297/cv.height;x=(210-w)/2}
  for(let i=0;i<n;i++){if(i)doc.addPage();doc.addImage(data,'JPEG',x,0,w,h)}
  try{await ns.save({filename:`Bon_tournee_${bonT.date}_${bonT.camion}.pdf`,data:doc.output('arraybuffer')});toast(tr('pdfOk'));$('bonMsg').textContent=tr('pdfInfo')}
  catch(err){const code=err&&err.code;if(code==='declined')toast(tr('dlNo'));else if(code==='rate_limited')toast(tr('dlBusy'));else $('bonMsg').textContent=tr('dlFail')}
 }finally{$('bonDl').disabled=false}
}
async function exportCsv(){
 const ns=await dlP;if(!ns){toast(tr('csvNo'));return}
 const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const lines=['Date;Client;Livreur;Camion;Nature;Bouteilles 12kg;DH;Montant'].concat(filtered().map(e=>[e.date,q(e.client),q(e.livreur||''),q(e.camion||''),e.k,e.q,String(e.dh).replace('.',','),e.m.toFixed(2).replace('.',',')].join(';')));
 try{await ns.save({filename:'credits_'+(F.per==='tout'?'tout':F.per==='jour'?F.jour:F.per==='mois'?F.mois:F.annee)+'.csv',data:'﻿'+lines.join('\n')});toast(tr('csvOk'))}catch(err){toast(tr(err&&err.code==='declined'?'dlNo':'dlFail'))}
}

/* ---------- Relevé des crédits ---------- */
function alloc(){
 const by=new Map();ledger.forEach(e=>{const k=ck(e.client);if(!k)return;(by.get(k)||by.set(k,[]).get(k)).push(e)});
 const A={};
 by.forEach(list=>{list.sort((a,b)=>a.date.localeCompare(b.date)||(a.k==='accordé'?-1:1));const q=[];
  list.forEach(e=>{if(e.k==='accordé'){const o={paid:0,reste:e.m,le:''};A[e.id]=o;q.push(o)}else{let m=e.m;for(const o of q){if(m<=0.009)break;if(o.reste<=0.009)continue;const p=Math.min(o.reste,m);o.reste-=p;o.paid+=p;m-=p;if(o.reste<=0.009)o.le=e.date}}})});
 return A;
}
const CP={scope:'mois',liv:'Azzouz',cli:'',mois:'2026-01',stat:'open'};
function cpSync(){CP.scope=$('cpScope').value;CP.liv=$('cpLiv').value;CP.cli=$('cpCli').value;CP.mois=$('cpMois').value||CP.mois;CP.stat=$('cpStat').value;
 $('cpWLiv').hidden=CP.scope!=='livreur';$('cpWCli').hidden=CP.scope!=='client';$('cpWMois').hidden=CP.scope!=='mois'}
function openCr(o){
 if(o)Object.assign(CP,o);else if(F.liv!=='Tous')Object.assign(CP,{scope:'livreur',liv:F.liv});else if(balances().get(ck(F.cli)))Object.assign(CP,{scope:'client',cli:F.cli});else Object.assign(CP,{scope:'mois',mois:F.per==='mois'?F.mois:CP.mois});
 $('cpScope').innerHTML=`<option value="livreur">${tr('scLiv')}</option><option value="client">${tr('scCli')}</option><option value="mois">${tr('scMois')}</option>`;
 $('cpStat').innerHTML=`<option value="open">${tr('stOpen')}</option><option value="all">${tr('stAll')}</option><option value="paid">${tr('stPaid')}</option>`;
 const livs=[...new Set(LIVREURS.slice(1).concat(ledger.map(e=>e.livreur).filter(Boolean)))];$('cpLiv').innerHTML=opts(livs,CP.liv);
 $('cpScope').value=CP.scope;$('cpLiv').value=CP.liv;$('cpCli').value=CP.cli;$('cpMois').value=CP.mois;$('cpStat').value=CP.stat;$('cpLang').value=LANG;
 cpSync();showCr();$('cpMsg').textContent=tr('repInfo');$('cpDl').disabled=false;$('crDlg').showModal();libs().catch(()=>{});
 dlP.then(ns=>{if(!ns){$('cpDl').disabled=true;$('cpMsg').textContent=tr('pdfNo')}});
}
function showCr(){CP.cli=$('cpCli').value;$('cpPrev').innerHTML=crHTML($('cpLang').value)}
function crHTML(l){
 const T=k=>tr(k,l),A=alloc(),B=balances(),ckc=ck(CP.cli);
 if(CP.scope==='client'&&!B.get(ckc))return `<div class="paper"><p>${T('cliReq')}</p></div>`;
 let list=ledger.filter(e=>e.k==='accordé'&&(CP.scope==='livreur'?e.livreur===CP.liv:CP.scope==='client'?ck(e.client)===ckc:e.date.startsWith(CP.mois)));
 list=list.filter(e=>{const r=A[e.id].reste;return CP.stat==='all'||(CP.stat==='open'?r>0.009:r<=0.009)});
 list.sort((a,b)=>ck(a.client).localeCompare(ck(b.client))||a.date.localeCompare(b.date));
 const tot={a:0,p:0,r:0};list.forEach(e=>{tot.a+=e.m;tot.p+=A[e.id].paid;tot.r+=A[e.id].reste});
 const showCli=CP.scope!=='client',showLiv=CP.scope!=='livreur';
 const cols=[[T('date')]].concat(showCli?[[T('client')]]:[],showLiv?[[T('livreur')]]:[],[[T('camion')],[T('q12'),1],[T('montant'),1],[T('regleCol'),1],[T('resteCol'),1],[T('statut')],[T('regleLe')]]);
 const st=o=>o.reste<=0.009?`<span style="color:#17663A;font-weight:700">${T('stOK')}</span>`:o.paid>0.009?`<span style="color:#8A4B00;font-weight:700">${T('stPart')}</span>`:`<span style="color:#9E2414;font-weight:700">${T('stNR')}</span>`;
 const row=e=>{const o=A[e.id];return [N(dfr(e.date))].concat(showCli?[esc(e.client)]:[],showLiv?[esc(e.livreur||'—')]:[],[esc(e.camion||'—'),e.q?N(e.q):'',N(fm(e.m)),N(fm(o.paid)),`<b>${N(fm(o.reste))}</b>`,st(o),o.le?N(dfr(o.le)):''])};
 const al=i=>cols[i][1]?'end':'start';
 let body='';
 if(showCli){let curK=null,sub=null;const flush=()=>{if(sub&&sub.n>1)body+=`<tr class="st"><td colspan="${cols.length-5}">${T('sousTot')} — ${esc(sub.name)}</td><td style="text-align:end">${N(fm(sub.a))}</td><td style="text-align:end">${N(fm(sub.p))}</td><td style="text-align:end">${N(fm(sub.r))}</td><td></td><td></td></tr>`};
  list.forEach(e=>{const k=ck(e.client);if(k!==curK){flush();curK=k;sub={name:e.client,a:0,p:0,r:0,n:0}}sub.a+=e.m;sub.p+=A[e.id].paid;sub.r+=A[e.id].reste;sub.n++;body+=`<tr>${row(e).map((v,i)=>`<td style="text-align:${al(i)}">${v}</td>`).join('')}</tr>`});flush()}
 else body=list.map(e=>`<tr>${row(e).map((v,i)=>`<td style="text-align:${al(i)}">${v}</td>`).join('')}</tr>`).join('');
 if(!list.length)body=`<tr><td colspan="${cols.length}">${T('noRep')}</td></tr>`;
 const mL=new Date(CP.mois+'-01T12:00').toLocaleDateString(l==='ar'?'ar-MA':'fr-FR',{month:'long',year:'numeric'});
 const scopeTxt=CP.scope==='livreur'?`${T('scLiv')} : <b>${esc(CP.liv)}</b>`:CP.scope==='client'?`${T('scCli')} : <b>${esc(B.get(ckc).name)}</b>`:`${T('scMois')} : <b>${esc(mL)}</b>`;
 const statTxt=T(CP.stat==='open'?'stOpen':CP.stat==='paid'?'stPaid':'stAll');
 let extra='',qrCli='';
 if(CP.scope==='client'){const b=B.get(ckc),pays=ledger.filter(e=>e.k==='recouvré'&&ck(e.client)===ckc).sort((a,b)=>a.date.localeCompare(b.date));
  const cl=(typeof clients!=='undefined'?clients:[]).find(x=>ck(x.nom)===ckc||(x.alias||[]).some(a=>ck(a)===ckc));
  const evs=ledger.filter(e=>ck(e.client)===ckc).sort((a,b)=>a.date.localeCompare(b.date)||(a.k==='accordé'?-1:1));
  const unpaid=ledger.filter(e=>e.k==='accordé'&&ck(e.client)===ckc&&A[e.id]&&A[e.id].reste>0.009).sort((a,b)=>a.date.localeCompare(b.date));
  const due=unpaid.length?new Date(new Date(unpaid[0].date+'T12:00').getTime()+30*864e5).toISOString().slice(0,10):'';
  const reste=b.a-b.r;
  extra=soldeChart(evs,l)+`<div><h4><i style="background:#17803F"></i>${T('paiements')}</h4><table><thead><tr><th style="text-align:start">${T('date')}</th><th style="text-align:start">${T('livreur')}</th><th style="text-align:start">${T('camion')}</th><th style="text-align:end">${T('montant')}</th></tr></thead><tbody>${pays.length?pays.map(e=>`<tr><td>${N(dfr(e.date))}</td><td>${esc(e.livreur||'—')}</td><td>${esc(e.camion||'—')}</td><td style="text-align:end">${N(fm(e.m))}</td></tr>`).join(''):`<tr><td colspan="4">—</td></tr>`}</tbody></table></div>
<div style="display:flex;justify-content:space-between;background:#1B1D22;color:#fff;border-radius:6px;padding:8px 10px;font-weight:800"><span>${T('soldeAct')}</span><span>${N(fm(reste)+' DH')}</span></div>
${reste>0.009&&due?`<div class="due ${due<new Date().toISOString().slice(0,10)?'late':''}"><b>${T(due<new Date().toISOString().slice(0,10)?'dueLate':'dueBy')} ${N(dfr(due))}</b><span>${T('dueTxt')} : <b>${N(fm(reste)+' DH')}</b></span></div>`:''}`;
  qrCli=cl?qrBox('c:'+cl.id,l):''}
 const now=new Date().toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
 return `<div class="paper" lang="${l}" dir="${l==='ar'?'rtl':'ltr'}" style="font-family:${l==='ar'?"'IBM Plex Sans Arabic','Plus Jakarta Sans'":"'Plus Jakarta Sans','IBM Plex Sans Arabic'"},sans-serif"><div class="ph"><img src="logo.webp" alt="GazToday"><div style="text-align:end"><div style="font-size:17px;font-weight:800">${T('repTitle')}</div><div style="color:#5E616A;font-size:9.5px">${T('printed')} ${N(now)}</div></div>${qrCli}</div>
<div class="bar"><i style="background:#2BA8E0"></i><i style="background:#F7931E"></i><i style="background:#E63B2E"></i></div>
<div style="color:#5E616A;font-size:8.5px" dir="ltr">${COMPANY}</div>
<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px"><span>${scopeTxt}</span><span style="background:#FDE7E5;color:#9E2414;font-weight:700;padding:2px 8px;border-radius:4px">${statTxt}</span></div>
<div class="kp"><div><span>${T('nbCr')}</span><b>${N(list.length)}</b></div><div><span>${T('totA')}</span><b>${N(fm(tot.a))}</b></div><div><span>${T('totP')}</span><b style="color:#17663A">${N(fm(tot.p))}</b></div><div><span>${T('totR')}</span><b style="color:#C8321F">${N(fm(tot.r)+' DH')}</b></div></div>
<div><h4><i style="background:#E63B2E"></i>${T('crCli')}</h4><table><thead><tr>${cols.map((c,i)=>`<th style="text-align:${al(i)}">${c[0]}</th>`).join('')}</tr></thead><tbody>${body}</tbody><tfoot><tr><td colspan="${cols.length-5}">${T('total')}</td><td style="text-align:end">${N(fm(tot.a))}</td><td style="text-align:end">${N(fm(tot.p))}</td><td style="text-align:end">${N(fm(tot.r))}</td><td></td><td></td></tr></tfoot></table></div>
${extra}
<div class="sig" style="grid-template-columns:repeat(2,1fr)"><div>${T(CP.scope==='client'?'sigCo':'sigLiv')}</div><div>${T(CP.scope==='client'?'sigRe':'sigCo')}</div></div>
<div class="ft"><span>GazToday — Energie every day</span><span>${T('repTitle')}</span></div></div>`;
}
async function downloadCr(){
 const l=$('cpLang').value,n=parseInt($('cpN').value,10)||1;
 if(CP.scope==='client'&&!balances().get(ck($('cpCli').value))){$('cpMsg').textContent=tr('cliReq');return}
 const ns=await dlP;if(!ns)return;
 $('cpDl').disabled=true;$('cpMsg').textContent=tr('pdfMaking');
 try{
  try{await libs()}catch(e){$('cpMsg').textContent=tr('pdfLoad');return}
  const doc=await pdfFromHTML(crHTML(l),n);
  const nm=CP.scope==='livreur'?CP.liv:CP.scope==='client'?$('cpCli').value.trim().replace(/\s+/g,'_'):CP.mois;
  try{await ns.save({filename:`Credits_${CP.scope}_${nm}_${CP.stat}.pdf`,data:doc.output('arraybuffer')});toast(tr('pdfOk'));$('cpMsg').textContent=tr('repInfo')}
  catch(err){const code=err&&err.code;if(code==='declined')toast(tr('dlNo'));else if(code==='rate_limited')toast(tr('dlBusy'));else $('cpMsg').textContent=tr('dlFail')}
 }finally{$('cpDl').disabled=false}
}

