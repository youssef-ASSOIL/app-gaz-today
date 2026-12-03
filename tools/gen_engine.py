"""Génère client/src/engine/engine.js à partir des modules de calcul testés (version HTML).
Usage : python3 tools/gen_engine.py <dossier_src_html>
"""
import re, sys, os
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), 'html-src')
FILES = ['i18n.js', 'i18n_extra.js', 'core.js', 'credits.js', 'vides.js', 'etr.js', 'fer9.js',
         'amer.js', 'bt.js', 'registry.js', 'depot.js', 'stock.js', 'charges.js', 'fournisseurs.js', 'qr.js', 'print.js', 'print2.js']
code = '\n'.join(open(os.path.join(SRC, f), encoding='utf-8').read() for f in FILES)

def rep(a, b):
    global code
    assert code.count(a) == 1, a[:60]
    code = code.replace(a, b)

# 1) stockage : base de données du serveur Express (cache mémoire + PUT /api/store/:clé)
rep("const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};",
    "const store=SERVER_STORE;")
# 2) téléchargements : fichier enregistré directement par le navigateur
rep("const dlP=(window.claude&&typeof window.claude.use==='function')?Promise.resolve(window.claude.use('downloads')).catch(()=>null):Promise.resolve(null);",
    "const dlP=Promise.resolve(LOCAL_DOWNLOADS);")

# déclarations de premier niveau → exportées
names = []
def add(n):
    if n not in names:
        names.append(n)
for line in code.split('\n'):
    m = re.match(r'^(async function|function)\s+([A-Za-z_$][\w$]*)', line)
    if m:
        add(m.group(2)); continue
    m = re.match(r'^(const|let)\s+', line)
    if not m:
        continue
    # déclarateurs séparés par des virgules au niveau 0 : const a=1,b=2;
    depth, i, start, quote = 0, m.end(), m.end(), None
    parts = []
    while i < len(line):
        ch = line[i]
        if quote:
            if ch == '\\': i += 2; continue
            if ch == quote: quote = None
        elif ch in '\'"`': quote = ch
        elif ch in '([{': depth += 1
        elif ch in ')]}': depth -= 1
        elif depth == 0 and ch == ',': parts.append(line[start:i]); start = i + 1
        elif depth == 0 and ch == ';': break
        i += 1
    parts.append(line[start:i])
    for part in parts:
        mm = re.match(r'\s*([A-Za-z_$][\w$]*)\s*=', part)
        if mm: add(mm.group(1))

head = r'''/* eslint-disable */
// ⚠️ Fichier généré par tools/gen_engine.py — logique de calcul GazToday (testée).
// Ne pas modifier à la main : modifier les sources puis régénérer.
import { SERVER_STORE, LOCAL_DOWNLOADS } from '../api.js';
'''
tail = r'''
/* ---------- passerelle React ---------- */
function refresh(){window.dispatchEvent(new Event('gt:refresh'))}
let ttT;function toast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(ttT);ttT=setTimeout(()=>t.classList.remove('on'),2400)}
const getLang=()=>LANG,setLang=l=>{LANG=l==='ar'?'ar':'fr';store.set('gt_lang',LANG)};
function saveTarifs(){store.set('gt_tarifs',tarifs);refresh()}
function savePartners(){store.set('gt_partners',partners)}
function checkTour(t){const bad=[];CLI_ROWS.forEach(r=>(t[r]||[]).forEach(x=>{const raw=String(x.cl||'').trim();if(!raw)return;const c=cliById(x.cid)||cliResolve(raw);if(!c)bad.push(raw);else{x.cid=c.id;x.cl=c.nom}}));const s=stResolve(t.livreur);if(s){t.lid=s.id;t.livreur=s.nom}else{delete t.lid}return bad}
function saveTour(t){const copy=JSON.parse(JSON.stringify(t));const bad=checkTour(copy);if(bad.length)return{err:bad};const i=journal.findIndex(x=>x.id===copy.id);if(i>=0)journal[i]=copy;else journal.push(copy);store.set('gt_journal',journal);syncLedger(copy);syncVides(copy);syncEtr(copy);syncFer9(copy);syncAmer(copy);syncBt(copy);if(linkClients()|applyPrefixes())saveCliData();fillClients();refresh();return{ok:true,tour:copy}}
function deleteTour(id){journal=journal.filter(t=>t.id!==id);store.set('gt_journal',journal);ledger=ledger.filter(x=>x.tid!==id);store.set('gt_ledger',ledger);vides=vides.filter(x=>x.tid!==id);store.set('gt_vides',vides);etr=etr.filter(x=>x.tid!==id);store.set('gt_etr',etr);fer9s=fer9s.filter(x=>x.tid!==id);store.set('gt_fer9',fer9s);amers=amers.filter(x=>x.tid!==id);store.set('gt_amer',amers);bts=bts.filter(x=>x.tid!==id);store.set('gt_bt',bts);fillClients();refresh()}
const getClients=()=>clients,getStaff=()=>staff,getJournal=()=>journal,getLedger=()=>ledger,getVides=()=>vides,getPartners=()=>partners,getEtr=()=>etr,getFer9=()=>fer9s,getAmers=()=>amers,getBts=()=>bts,getStk=()=>stk;
LANG=store.get('gt_lang','fr')==='ar'?'ar':'fr';
'''
extra = ['refresh', 'toast', 'getLang', 'setLang', 'saveTarifs', 'savePartners', 'saveTour', 'checkTour', 'deleteTour',
         'getClients', 'getStaff', 'getJournal', 'getLedger', 'getVides', 'getPartners', 'getEtr', 'getFer9', 'getAmers', 'getBts', 'getStk']
out = head + code + tail + '\nexport {' + ','.join(names + extra) + '};\n'
dst = os.path.join(os.path.dirname(__file__), '..', 'client', 'src', 'engine', 'engine.js')
open(dst, 'w', encoding='utf-8').write(out)
print('engine.js :', len(out), 'octets,', len(names) + len(extra), 'exports')
