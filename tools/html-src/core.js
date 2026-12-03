/* ---------- affichage des erreurs ---------- */
(function(){const show=m=>{try{let d=document.getElementById('gtErr');if(!d){d=document.createElement('div');d.id='gtErr';d.setAttribute('role','alert');d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#7A1E14;color:#fff;padding:12px 14px;border-radius:12px;font:600 14px/1.4 system-ui;box-shadow:0 6px 20px rgba(0,0,0,.3)';d.onclick=()=>d.remove();document.body.appendChild(d)}d.textContent='Erreur / خطأ : '+m+'  (toucher pour fermer — envoyez une capture)'}catch(e){}};
 window.addEventListener('error',e=>show((e.message||'')+(e.lineno?' @'+e.lineno:'')));
 window.addEventListener('unhandledrejection',e=>show(String(e.reason&&e.reason.message||e.reason)))})();
let LANG='fr';
const tr=(k,l)=>(I18N[l||LANG]||I18N.fr)[k]??I18N.fr[k]??k;
const catL=(c,l)=>tr('cats',l)[c]||c;
const TYPES=['3 kg','6 kg','12 kg','BNG','34 kg'];
const typL=(x,l)=>(l||LANG)==='ar'?x.replace('kg','كغ'):x;
const CAMIONS=['4555-A-17','7218-A-45','8027-A-17','10793-A-17','36130-A-15','46789-B-8','10194-A-18'];
const LIVREURS=['—','Azzouz','Younes','Chater','Nhili','Jamai','Redouane','Brahim','Med'];
const CATS=Object.keys(I18N.fr.cats);
const DEF_TARIFS={gaz:[12.1,24.5,49,49,400],cons:[20,40,70,240,350]};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm=x=>{x=Math.round((x||0)*100)/100;const s=Math.abs(x).toFixed(2).split('.');return(x<0?'-':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+s[1]};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const dfr=d=>d?d.split('-').reverse().join('/'):'';
const N=x=>`<span class="num">${x}</span>`;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let tarifs=store.get('gt_tarifs',DEF_TARIFS);
const payLab=x=>[x.vt==='gz'?'GazToday ← '+(x.de||'—')+(x.mode?' ('+x.mode+')':''):x.de,x.banque,x.num?'N° '+x.num:'',x.compte?(LANG==='ar'?'حساب ':'Cpte ')+x.compte:'',x.ref].filter(Boolean).join(' · ');
const DEN=[[200,'b'],[100,'b'],[50,'b'],[20,'b'],[10,'p'],[5,'p'],[2,'p'],[1,'p'],[0.5,'p']];
const bilTot=(bil,k)=>DEN.reduce((a,[v,kk],i)=>a+(kk===k?v*num((bil||[])[i]):0),0);
const depBVal=d=>num(d.q)*num(tarifs.gaz[+d.ty||0]);
const depVal=d=>num(d.m)+depBVal(d);
const blank=()=>({id:'t'+Date.now(),date:new Date().toISOString().slice(0,10),camion:CAMIONS[0],livreur:'—',voyages:1,doublages:0,gaz:TYPES.map(()=>({s:0,r:0,d:0})),bout:[0,1,2,3].map(()=>({v:0,a:0,r:0,e:0})),credits:[],depenses:[],vides:[],etr:[],fer9:[],amer:[],bt2:[],vEsp:0,vChq:0});
const example={...blank(),id:'ex1',date:'2026-11-01',camion:'4555-A-17',gaz:[{s:132,r:0,d:0},{s:56,r:0,d:0},{s:198,r:0,d:0},{s:0,r:0,d:0},{s:0,r:0,d:0}],depenses:[{cat:'Remises',lib:'',m:128},{cat:'Avance salaire',lib:'Brahim',m:300}],vEsp:12243.2};
let journal=store.get('gt_journal',null)||[example];
let cur=JSON.parse(JSON.stringify(journal[0]||blank()));

const f9m=x=>x.m!==undefined&&x.m!==null&&x.m!==''?num(x.m):num(x.q)*num(x.pu);
/* achats / ventes / échanges d'emballages : 12 kg, 6 kg, 3 kg */
const BS=[2,1,0],bVal=ty=>num(tarifs.cons[ty]);
function btRow(x){const d=[0,0,0,0];
 if(x.k==='echange'){let vi=0,vo=0,qi=0,qo=0;BS.forEach(t=>{const o=num((x.o||[])[t]),n=num((x.n||[])[t]);d[t]+=n-o;vi+=n*bVal(t);vo+=o*bVal(t);qi+=n;qo+=o});const p=Math.abs(num(x.p));return{k:'echange',d,val:vi-vo,m:p,p,gain:vi-vo+p,net:p,qi,qo}}
 const q=num(x.q),ty=+x.ty||0,val=q*bVal(ty),m=(x.m===''||x.m==null)?val:num(x.m);
 if(x.k==='achat'){d[ty]+=q;return{k:'achat',d,ty,q,val,m,gain:val-m,net:-m}}
 d[ty]-=q;if(x.don){const gv=q*num(tarifs.gaz[ty]);return{k:'vente',don:1,d,ty,q,val,m:0,gv,gain:-val,net:-gv,cr:false,av:0,reste:0,cl:String(x.cl||'').trim(),to:String(x.cl||'').trim()}}
 const cr=!!x.cr,av=cr?Math.max(0,Math.min(num(x.av),m)):m;return{k:'vente',d,ty,q,val,m,gain:m-val,net:av,cr,av,reste:m-av,cl:cr?String(x.cl||'').trim():''}}
const LEG=['bv','ba','br','be','don'],RLs=c=>RL.filter(l=>!LEG.includes(l[1])||Math.abs(c[l[1]]||0)>0.001);
function calc(t){
 const g=t.gaz.map((x,i)=>{const v=num(x.s)-num(x.r);return{v,m:(v-num(x.d))*tarifs.gaz[i]}});
 const gaz=g.reduce((a,x)=>a+x.m,0);
 const bv=t.bout.reduce((a,x,i)=>a+num(x.v)*tarifs.cons[i],0),ba=t.bout.reduce((a,x,i)=>a+num(x.a)*tarifs.cons[i],0);
 const br=t.bout.reduce((a,x)=>a+num(x.r),0),be=t.bout.reduce((a,x)=>a+num(x.e),0);
 const cv=c=>num(c.q)*tarifs.gaz[c.ty===undefined||c.ty===''?2:+c.ty]+num(c.dh);
 const ca=t.credits.filter(c=>c.k==='accordé').reduce((a,c)=>a+cv(c),0),cr=t.credits.filter(c=>c.k==='recouvré').reduce((a,c)=>a+cv(c),0);
 const dep=t.depenses.reduce((a,d)=>a+depVal(d),0);
 const f9=(t.fer9||[]).reduce((a,x)=>a+f9m(x),0),em=(t.etr||[]).reduce((a,x)=>a+num(x.m),0);
 const am=(t.amer||[]).reduce((a,x)=>a+num(x.q)*num(x.pu),0),amG=(t.amer||[]).reduce((a,x)=>a+num(x.q)*(tarifs.gaz[+x.ty]||0),0);
 const B2=(t.bt2||[]).map(btRow),ach=B2.filter(x=>x.k==='achat').reduce((a,x)=>a+x.m,0),esp=B2.filter(x=>x.k==='echange').reduce((a,x)=>a+x.p,0),ven=B2.filter(x=>x.k==='vente'&&!x.don).reduce((a,x)=>a+x.net,0),don=-B2.filter(x=>x.don).reduce((a,x)=>a+x.net,0),donE=B2.filter(x=>x.don).reduce((a,x)=>a+x.val,0);
 const net=gaz-dep+bv-ba-br+be+cr-ca+f9+em+am-amG-ach+esp+ven-don,verse=num(t.vEsp)+num(t.vPie)+num(t.vChq)+num(t.vVir);
 return{g,gaz,bv,ba,br,be,ca,cr,cv,dep,f9,em,am,amG,ach,esp,ven,don,donE,B2,net,verse,ecart:verse-net};
}
const RL=[['rGaz','gaz'],['rDep','dep'],['rDon','don'],['rAch','ach'],['rVen','ven'],['rEsp','esp'],['rBV','bv'],['rBA','ba'],['rBR','br'],['rBE','be'],['rCR','cr'],['rCA','ca'],['rF9','f9'],['rEM','em'],['rAM','am'],['rAMG','amG']];
const opts=(list,sel,lab)=>list.map(x=>`<option value="${esc(x)}"${x===sel?' selected':''}>${esc(lab?lab(x):x)}</option>`).join('');

