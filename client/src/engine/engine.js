/* eslint-disable */
// ⚠️ Fichier généré par tools/gen_engine.py — logique de calcul GazToday (testée).
// Ne pas modifier à la main : modifier les sources puis régénérer.
import { SERVER_STORE, LOCAL_DOWNLOADS } from '../api.js';
const I18N={
fr:{sub:'Comptabilité GazToday',tabT:'Clôture de tournée',tabC:'Crédits clients',secs:'Sections',tarifs:'Tarifs',newT:'+ Nouvelle tournée',s1:'Tournée',date:'Date',camion:'Camion',livreur:'Livreur',voyages:'Voyages',doublages:'Doublages',s2:'Ventes de gaz',type:'Type',sortie:'Sortie',retour:'Retour',vendu:'Vendu',defect:'Défectueux',prix:'Prix',montant:'Montant',total:'Total',s3:'Mouvement des bouteilles (consigne)',bv:'Vente (qté)',ba:'Achat (qté)',br:'Remises (DH)',be:'Échanges (DH)',pcons:'Prix consigne',s4:'Crédits clients',addA:'+ Crédit accordé',addR:'+ Crédit recouvré',s5:'Dépenses de tournée',addD:'+ Ajouter une dépense',recap:'Récapitulatif',net:'Net à verser',vEsp:'Versé espèces',vChq:'Versé chèque',save:'Enregistrer la tournée',print:'Imprimer le bon de tournée',journal:'Journal du',jHint:'Cliquez une ligne pour la modifier',ventes:'Ventes gaz',depenses:'Dépenses',soldeCr:'Solde crédits',verse:'Versé',ecart:'Écart',totEnc:'Total encaissements',exNote:'Exemple réel chargé : tournée du 01/11/2026, camion 4555-A-17 (fichier Novembre). Les données restent dans ce navigateur.',
rGaz:'Ventes de gaz',rDep:'− Dépenses de tournée',rBV:'+ Vente bouteilles',rBA:'− Achat bouteilles',rBR:'− Remises',rBE:'+ Échanges',rCR:'+ Crédits recouvrés',rCA:'− Crédits accordés',
okC:'Caisse équilibrée',manque:'Manque',exces:'Excédent',noLiv:'livreur non précisé',noLiv2:'Non précisé',noCr:'Aucun crédit pour cette tournée.',noDp:'Aucune dépense.',noJ:'Aucune tournée enregistrée ce jour.',cliPh:'Client',detPh:'Détail (facultatif)',
accA:'Accordé −',accR:'Recouvré +',doit:'doit',regle:'réglé',nouveau:'nouveau',chk1:'retour > sortie',chk2:'défectueux > vendu',verif:'À vérifier — ',
tSaved:'Tournée enregistrée',tDel:'Tournée supprimée',tNew:'Nouvelle tournée',tarifsT:'Tarifs (DH TTC)',pvente:'Vente gaz',w34:'34 kg : l’Excel utilise 400, 370 et 340 selon les feuilles. Fixez ici le bon prix.',close:'Fermer',
bonPrev:'Bon de tournée — aperçu',copies:'Nombre de copies',bonLang:'Langue du bon',dlPdf:'Télécharger le PDF à imprimer',pdfInfo:'Le PDF contient une page A4 par copie, prête à imprimer.',pdfNo:'Le téléchargement n’est pas disponible dans cette vue. Ouvrez la page dans claude.ai sur un ordinateur.',pdfLoad:'Le générateur PDF ne s’est pas chargé. Vérifiez la connexion puis réessayez.',pdfMaking:'Préparation du PDF…',pdfOk:'PDF enregistré — ouvrez-le et imprimez',dlNo:'Téléchargement annulé',dlBusy:'Une demande est déjà ouverte',dlFail:'Le téléchargement n’a pas abouti dans cette vue.',
bonTitle:'BON DE TOURNÉE',consB:'Consigne bouteilles',crCli:'Crédits clients',depT:'Dépenses de tournée',noCrP:'Aucun crédit',noDpP:'Aucune dépense',nat:'Nature',valeur:'Valeur',detail:'Détail',cat:'Catégorie',sigCh:'Chauffeur — nom et signature',sigCo:'Comptable — nom et signature',sigRe:'Responsable — nom et signature',printed:'Imprimé le',vente:'Vente',achat:'Achat',accP:'Accordé (−)',recP:'Recouvré (+)',
periode:'Période',jour:'Jour',mois:'Mois',annee:'Année',tout:'Tout',nature:'Nature',client:'Client',reset:'Réinitialiser',csv:'Exporter CSV',cliPh2:'Nom du client…',mvts:'Mouvements de crédit',q12:'12 kg',dh:'DH',soldeCli:'Solde client',parLiv:'Par livreur',accordes:'Accordés',recouvres:'Recouvrés',parLivNote:'Qui a donné le crédit, et qui l’a ramené, sur la période choisie.',soldes:'Soldes clients à ce jour',accorde:'Accordé',recouvre:'Recouvré',solde:'Solde',dernier:'Dernier mouvement',livreurs:'Livreurs',statut:'Statut',
soldesNote:'Un crédit réglé n’est jamais effacé : il reste dans l’historique avec le statut « Réglé ». « Ancien solde » = recouvrements d’un crédit antérieur à l’application. Données de démonstration : crédits réels de janvier 2026 (fichier Janvier).',
tous:'Tous',natA:'Crédits accordés',natR:'Crédits recouvrés',kA:'Crédits accordés',kR:'Crédits recouvrés',kV:'Variation sur la période',kE:'Encours total clients',mvt:'mouvement(s)',up:'L’encours augmente',down:'L’encours baisse',debs:'client(s) doivent encore payer',toutePer:'toute la période',anneeL:'année',
pAcc:'Accordé',pRec:'Recouvré',stD:'Doit',stR:'Réglé',stA:'Ancien solde',noM:'Aucun crédit pour ces filtres.',noC:'Aucun client.',first:'premiers affichés sur',refine:'Affinez les filtres ou exportez en CSV.',mHelp:'Montant = bouteilles 12 kg × {p} + DH. Cliquez un client pour voir son historique.',lastM:'dernier mouvement',csvOk:'CSV enregistré',csvNo:'Export indisponible dans cette vue',
home:'Accueil',web:'Web',saveS:'Enregistrer',settings:'Réglages',today:'Encaissements du jour',nbTL:'Tournées',encours:'Encours crédits clients',seeCr:'Voir',dayT:'Tournées du jour',next:'Suivant',prev:'Précédent',stInfo:'Infos',stRec:'Récap',steps:'Étapes',lang:'Langue',desk:'Version ordinateur',mobV:'Version mobile',dataNote:'Les données sont partagées entre la version mobile et la version ordinateur dans ce navigateur.',listMv:'Mouvements',listSo:'Soldes clients',nouv:'Nouvelle',crShort:'Crédits',allVerse:'Tout versé en espèces',
cpBtn:'Imprimer les crédits',cpScope:'Relevé par',scLiv:'Livreur',scCli:'Client',scMois:'Mois',cpStat:'Crédits à imprimer',stAll:'Réglés et non réglés',stOpen:'Non réglés seulement',stPaid:'Réglés seulement',repTitle:'RELEVÉ DES CRÉDITS',nbCr:'Nombre de crédits',totA:'Total accordé',totP:'Total réglé',totR:'Reste à payer',regleCol:'Réglé',resteCol:'Reste',regleLe:'Réglé le',stPart:'Partiel',stNR:'Non réglé',stOK:'Réglé',paiements:'Paiements reçus',soldeAct:'Solde actuel du client',sousTot:'Sous-total',noRep:'Aucun crédit pour ce choix.',sigLiv:'Livreur — nom et signature',cliReq:'Choisissez un client.',printCli:'Imprimer le relevé',repInfo:'Le PDF passe automatiquement sur plusieurs pages A4 si la liste est longue.',
cats:{'Remises':'Remises','Chariot':'Chariot','Jondarm':'Jondarm','Amendes de circulation':'Amendes de circulation','Dons aux mosquées':'Dons aux mosquées','Avance salaire':'Avance salaire','Frais mécanique':'Frais mécanique','Pièces de rechange':'Pièces de rechange','Pneumatiques':'Pneumatiques','Gardien de véhicules':'Gardien de véhicules','Gasoil':'Gasoil','Lavage et graissage':'Lavage et graissage','Vidange moteur':'Vidange moteur','Autre':'Autre'}},
ar:{sub:'محاسبة غاز توداي',tabT:'إغلاق الجولة',tabC:'ديون الزبناء',secs:'الأقسام',tarifs:'الأثمنة',newT:'+ جولة جديدة',s1:'الجولة',date:'التاريخ',camion:'الشاحنة',livreur:'الموزع',voyages:'الرحلات',doublages:'الدوبلاج',s2:'مبيعات الغاز',type:'النوع',sortie:'الخروج',retour:'المرتجع',vendu:'المباع',defect:'المعيب',prix:'الثمن',montant:'المبلغ',total:'المجموع',s3:'حركة القنينات (الضمان)',bv:'بيع (كمية)',ba:'شراء (كمية)',br:'التخفيضات (درهم)',be:'التبادل (درهم)',pcons:'ثمن الضمان',s4:'ديون الزبناء',addA:'+ دين ممنوح',addR:'+ دين مسترجع',s5:'مصاريف الجولة',addD:'+ إضافة مصروف',recap:'الملخص',net:'الصافي للدفع',vEsp:'المدفوع نقداً',vChq:'المدفوع بشيك',save:'حفظ الجولة',print:'طباعة ورقة الجولة',journal:'يومية',jHint:'اضغط على سطر لتعديله',ventes:'مبيعات الغاز',depenses:'المصاريف',soldeCr:'رصيد الديون',verse:'المدفوع',ecart:'الفرق',totEnc:'مجموع المداخيل',exNote:'مثال حقيقي: جولة 01/11/2026، الشاحنة 4555-A-17 (ملف نونبر). البيانات تبقى في هذا المتصفح.',
rGaz:'مبيعات الغاز',rDep:'− مصاريف الجولة',rBV:'+ بيع القنينات',rBA:'− شراء القنينات',rBR:'− التخفيضات',rBE:'+ التبادل',rCR:'+ ديون مسترجعة',rCA:'− ديون ممنوحة',
okC:'الصندوق متوازن',manque:'نقص',exces:'فائض',noLiv:'الموزع غير محدد',noLiv2:'غير محدد',noCr:'لا توجد ديون في هذه الجولة.',noDp:'لا توجد مصاريف.',noJ:'لا توجد جولات مسجلة في هذا اليوم.',cliPh:'الزبون',detPh:'تفاصيل (اختياري)',
accA:'ممنوح −',accR:'مسترجع +',doit:'عليه',regle:'مسدد',nouveau:'جديد',chk1:'المرتجع > الخروج',chk2:'المعيب > المباع',verif:'للمراجعة — ',
tSaved:'تم حفظ الجولة',tDel:'تم حذف الجولة',tNew:'جولة جديدة',tarifsT:'الأثمنة (درهم مع الضريبة)',pvente:'بيع الغاز',w34:'34 كغ: ملف الإكسل يستعمل 400 و370 و340 حسب الأوراق. حدد هنا الثمن الصحيح.',close:'إغلاق',
bonPrev:'ورقة الجولة — معاينة',copies:'عدد النسخ',bonLang:'لغة الورقة',dlPdf:'تحميل PDF للطباعة',pdfInfo:'يحتوي الـPDF على صفحة A4 لكل نسخة، جاهزة للطباعة.',pdfNo:'التحميل غير متاح هنا. افتح الصفحة في claude.ai على حاسوب.',pdfLoad:'لم يتم تحميل مولد الـPDF. تحقق من الاتصال وأعد المحاولة.',pdfMaking:'جاري تحضير الـPDF…',pdfOk:'تم حفظ الـPDF — افتحه واطبعه',dlNo:'تم إلغاء التحميل',dlBusy:'هناك طلب مفتوح',dlFail:'لم يكتمل التحميل هنا.',
bonTitle:'ورقة الجولة',consB:'ضمان القنينات',crCli:'ديون الزبناء',depT:'مصاريف الجولة',noCrP:'لا توجد ديون',noDpP:'لا توجد مصاريف',nat:'النوع',valeur:'القيمة',detail:'التفاصيل',cat:'الفئة',sigCh:'السائق — الاسم والتوقيع',sigCo:'المحاسب — الاسم والتوقيع',sigRe:'المسؤول — الاسم والتوقيع',printed:'طبع في',vente:'بيع',achat:'شراء',accP:'ممنوح (−)',recP:'مسترجع (+)',
periode:'الفترة',jour:'يوم',mois:'شهر',annee:'سنة',tout:'الكل',nature:'النوع',client:'الزبون',reset:'إعادة تعيين',csv:'تصدير CSV',cliPh2:'اسم الزبون…',mvts:'حركات الديون',q12:'12 كغ',dh:'درهم',soldeCli:'رصيد الزبون',parLiv:'حسب الموزع',accordes:'ممنوحة',recouvres:'مسترجعة',parLivNote:'من منح الدين ومن استرجعه خلال الفترة المختارة.',soldes:'أرصدة الزبناء إلى اليوم',accorde:'ممنوح',recouvre:'مسترجع',solde:'الرصيد',dernier:'آخر حركة',livreurs:'الموزعون',statut:'الحالة',
soldesNote:'الدين المسدد لا يُحذف أبداً: يبقى في السجل بحالة «مسدد». «رصيد قديم» = استرجاع دين سابق لبداية التطبيق. بيانات تجريبية: ديون حقيقية لشهر يناير 2026 (ملف يناير).',
tous:'الكل',natA:'ديون ممنوحة',natR:'ديون مسترجعة',kA:'ديون ممنوحة',kR:'ديون مسترجعة',kV:'التغير خلال الفترة',kE:'مجموع ديون الزبناء',mvt:'حركة',up:'الديون ترتفع',down:'الديون تنخفض',debs:'زبون مازال عليه الدفع',toutePer:'كل الفترة',anneeL:'سنة',
pAcc:'ممنوح',pRec:'مسترجع',stD:'مدين',stR:'مسدد',stA:'رصيد قديم',noM:'لا توجد ديون لهذه الفلاتر.',noC:'لا يوجد زبناء.',first:'الأولى معروضة من أصل',refine:'دقق الفلاتر أو صدّر CSV.',mHelp:'المبلغ = قنينات 12 كغ × {p} + درهم. اضغط على زبون لرؤية سجله.',lastM:'آخر حركة',csvOk:'تم حفظ CSV',csvNo:'التصدير غير متاح هنا',
home:'الرئيسية',web:'الحاسوب',saveS:'حفظ',settings:'الإعدادات',today:'مداخيل اليوم',nbTL:'الجولات',encours:'ديون الزبناء الجارية',seeCr:'عرض',dayT:'جولات اليوم',next:'التالي',prev:'السابق',stInfo:'المعلومات',stRec:'الملخص',steps:'المراحل',lang:'اللغة',desk:'نسخة الحاسوب',mobV:'نسخة الهاتف',dataNote:'البيانات مشتركة بين نسخة الهاتف ونسخة الحاسوب في هذا المتصفح.',listMv:'الحركات',listSo:'أرصدة الزبناء',nouv:'جديدة',crShort:'الديون',allVerse:'الكل مدفوع نقداً',
cpBtn:'طباعة الديون',cpScope:'كشف حسب',scLiv:'الموزع',scCli:'الزبون',scMois:'الشهر',cpStat:'الديون المطبوعة',stAll:'المسددة وغير المسددة',stOpen:'غير المسددة فقط',stPaid:'المسددة فقط',repTitle:'كشف الديون',nbCr:'عدد الديون',totA:'مجموع الممنوح',totP:'مجموع المسدد',totR:'الباقي للأداء',regleCol:'المسدد',resteCol:'الباقي',regleLe:'سدد في',stPart:'جزئي',stNR:'غير مسدد',stOK:'مسدد',paiements:'الأداءات المستلمة',soldeAct:'الرصيد الحالي للزبون',sousTot:'المجموع الفرعي',noRep:'لا توجد ديون لهذا الاختيار.',sigLiv:'الموزع — الاسم والتوقيع',cliReq:'اختر زبوناً.',printCli:'طباعة الكشف',repInfo:'ينتقل الـPDF تلقائياً إلى عدة صفحات A4 إذا كانت اللائحة طويلة.',
cats:{'Remises':'تخفيضات','Chariot':'الكروسة','Jondarm':'الدرك','Amendes de circulation':'مخالفات السير','Dons aux mosquées':'تبرعات للمساجد','Avance salaire':'تسبيق الأجرة','Frais mécanique':'الميكانيك','Pièces de rechange':'قطع الغيار','Pneumatiques':'العجلات','Gardien de véhicules':'حارس السيارات','Gasoil':'الغازوال','Lavage et graissage':'الغسيل والتشحيم','Vidange moteur':'الفيدونج','Autre':'أخرى'}}};

/* ---------- textes : vides + étrangers ---------- */
Object.assign(I18N.fr,{
tabV:'Vides chez clients',tabE:'Étrangers',more:'Plus',
s6:'Vides chez les clients',s7:'Bouteilles étrangères reçues',
addVL:'+ Vide laissé',addVR:'+ Vide récupéré',addVP:'+ Pleine sans vide (vide à rapporter)',addE:'+ Bouteilles étrangères',
vkL:'Vide laissé',vkP:'Pleine sans vide',vkR:'Vide récupéré',qte:'Qté',taille:'Taille',marque:'Marque',
noV:'Aucun vide pour cette tournée.',noE:'Aucune bouteille étrangère reçue.',chez:'chez lui',
rInfoV:'Vides sortis / récupérés',rInfoE:'Bouteilles étrangères reçues',infoNote:'Sans effet sur le net à verser',
vKA:'Bouteilles sorties',vKR:'Bouteilles récupérées',vKE:'Bouteilles chez les clients',vKC:'client(s) doivent rendre',
vMv:'Mouvements des vides',vSo:'Bouteilles chez les clients à ce jour',vStD:'Doit rendre',vStOk:'À jour',vStA:'Rendu en plus',
vSoNote:'Solde = vides laissés + pleines sans vide − vides récupérés. Démonstration : fichier « vides entre s » (la taille n’y est pas indiquée → 12 kg par défaut).',
addMv:'+ Mouvement',vpBtn:'Imprimer les vides',vRepT:'RELEVÉ DES VIDES CHEZ LES CLIENTS',
vStOpen:'Non rendus seulement',vStPaid:'Rendus seulement',vStAll:'Rendus et non rendus',
rendus:'Rendus',renduLe:'Rendu le',stRendu:'Rendu',stNon:'Non rendu',nbMv:'Nombre de mouvements',sortis:'Sortis',recups:'Récupérés',parType:'Par taille',
srcT:'Tournée',manual:'Saisie manuelle',mvT:'Nouveau mouvement de vides',saveMv:'Enregistrer',cancel:'Annuler',mvSaved:'Mouvement enregistré',mvDel:'Mouvement supprimé',qReq:'Indiquez le client et une quantité.',
videsDus:'Bouteilles à rendre',chezCli:'Chez le client',
partenaire:'Partenaire',partenaires:'Partenaires',addP:'Ajouter',newP:'Nouveau partenaire…',
eEnt:'Entrée (reçu du partenaire)',eSor:'Sortie (donné au partenaire)',eAv:'Avance (versement)',eCol:'Reçu en tournée',eInv:'Inventaire (stock compté)',
eEntS:'Entrée',eSorS:'Sortie',eAvS:'Avance',eColS:'Tournée',eInvS:'Inventaire',
soldeB:'Solde bouteilles (entrée − sortie)',montS:'Montant des sorties',totAv:'Total avances',soldeR:'Solde à régler',
prixU:'Prix unitaire',prixGrid:'Prix unitaires du partenaire (DH par bouteille)',eMvT:'Mouvements',eSum:'Sorties par marque',
stockT:'Stock des bouteilles étrangères au dépôt',recuT:'Reçues en tournée',donneT:'Données aux partenaires',invAdj:'Ajust. inventaire',stock:'Stock',
stockNote:'Les échanges importés de l’Excel n’ont pas de réceptions en tournée : faites un inventaire pour fixer le stock réel.',
etNote:'Montant = sorties × prix unitaire du partenaire. Solde à régler = montant − avances. Démonstration : fichier ETRANGER (Omar, Abdelhadi, Nordin).',
eBalNote:'Positif : le partenaire vous a donné plus de bouteilles. Négatif : vous lui en avez donné plus.',
epBtn:'Imprimer',eRepT:'RELEVÉ PARTENAIRE — BOUTEILLES ÉTRANGÈRES',eStockRepT:'STOCK DES BOUTEILLES ÉTRANGÈRES',
eMvNew:'Nouveau mouvement — bouteilles étrangères',montantAv:'Montant (DH)',qtyCount:'Quantité comptée',sansDate:'sans date',
repType:'Type de relevé',repPart:'Relevé du partenaire',repStock:'Stock au dépôt',sigPart:'Partenaire — nom et signature',grandTot:'Total général',
pExists:'Ce partenaire existe déjà',pAdded:'Partenaire ajouté',noEMv:'Aucun mouvement pour ces filtres.',bouteilles:'bouteilles',
rpPrint:'Imprimer',rpInfo:'Le PDF passe automatiquement sur plusieurs pages A4 si la liste est longue.',
vCliCard:'Vides chez ce client',reste:'Reste',delMv:'Supprimer',srcX:'Excel',noVd:'—',ttl:'Total'
});
Object.assign(I18N.ar,{
tabV:'الفارغ عند الزبناء',tabE:'القنينات الأجنبية',more:'المزيد',
s6:'القنينات الفارغة عند الزبناء',s7:'القنينات الأجنبية المستلمة',
addVL:'+ فارغة متروكة',addVR:'+ فارغة مسترجعة',addVP:'+ عامرة بلا فارغة (سيرجعها)',addE:'+ قنينات أجنبية',
vkL:'فارغة متروكة',vkP:'عامرة بلا فارغة',vkR:'فارغة مسترجعة',qte:'الكمية',taille:'الحجم',marque:'العلامة',
noV:'لا توجد قنينات فارغة في هذه الجولة.',noE:'لا توجد قنينات أجنبية مستلمة.',chez:'عنده',
rInfoV:'الفارغ الخارج / المسترجع',rInfoE:'القنينات الأجنبية المستلمة',infoNote:'لا يؤثر على الصافي للدفع',
vKA:'القنينات الخارجة',vKR:'القنينات المسترجعة',vKE:'القنينات عند الزبناء',vKC:'زبون عليه الإرجاع',
vMv:'حركات القنينات الفارغة',vSo:'القنينات عند الزبناء إلى اليوم',vStD:'عليه الإرجاع',vStOk:'مسوّى',vStA:'أرجع أكثر',
vSoNote:'الرصيد = الفارغة المتروكة + العامرة بلا فارغة − الفارغة المسترجعة. بيانات تجريبية: ملف «vides entre s» (الحجم غير مذكور → 12 كغ افتراضياً).',
addMv:'+ حركة',vpBtn:'طباعة القنينات الفارغة',vRepT:'كشف القنينات الفارغة عند الزبناء',
vStOpen:'غير المرجعة فقط',vStPaid:'المرجعة فقط',vStAll:'المرجعة وغير المرجعة',
rendus:'المرجع',renduLe:'أرجع في',stRendu:'مرجع',stNon:'غير مرجع',nbMv:'عدد الحركات',sortis:'الخارجة',recups:'المسترجعة',parType:'حسب الحجم',
srcT:'الجولة',manual:'إدخال يدوي',mvT:'حركة جديدة للقنينات الفارغة',saveMv:'حفظ',cancel:'إلغاء',mvSaved:'تم حفظ الحركة',mvDel:'تم حذف الحركة',qReq:'أدخل الزبون والكمية.',
videsDus:'قنينات عليه إرجاعها',chezCli:'عند الزبون',
partenaire:'الشريك',partenaires:'الشركاء',addP:'إضافة',newP:'شريك جديد…',
eEnt:'دخول (مستلم من الشريك)',eSor:'خروج (مسلم للشريك)',eAv:'تسبيق (دفعة)',eCol:'مستلم في الجولة',eInv:'جرد (المخزون المعدود)',
eEntS:'دخول',eSorS:'خروج',eAvS:'تسبيق',eColS:'جولة',eInvS:'جرد',
soldeB:'رصيد القنينات (دخول − خروج)',montS:'مبلغ الخروج',totAv:'مجموع التسبيقات',soldeR:'الرصيد للتسوية',
prixU:'الثمن الأحادي',prixGrid:'أثمنة الشريك (درهم للقنينة)',eMvT:'الحركات',eSum:'الخروج حسب العلامة',
stockT:'مخزون القنينات الأجنبية في المستودع',recuT:'المستلمة في الجولات',donneT:'المسلمة للشركاء',invAdj:'تعديل الجرد',stock:'المخزون',
stockNote:'المبادلات المستوردة من الإكسل ليس فيها استلام في الجولات: قم بجرد لتحديد المخزون الحقيقي.',
etNote:'المبلغ = الخروج × ثمن الشريك. الرصيد للتسوية = المبلغ − التسبيقات. بيانات تجريبية: ملف ETRANGER (عمر، عبد الهادي، نور الدين).',
eBalNote:'موجب: الشريك سلمكم قنينات أكثر. سالب: سلمتموه أكثر.',
epBtn:'طباعة',eRepT:'كشف الشريك — القنينات الأجنبية',eStockRepT:'مخزون القنينات الأجنبية',
eMvNew:'حركة جديدة — قنينات أجنبية',montantAv:'المبلغ (درهم)',qtyCount:'الكمية المعدودة',sansDate:'بدون تاريخ',
repType:'نوع الكشف',repPart:'كشف الشريك',repStock:'المخزون في المستودع',sigPart:'الشريك — الاسم والتوقيع',grandTot:'المجموع العام',
pExists:'هذا الشريك موجود',pAdded:'تمت إضافة الشريك',noEMv:'لا توجد حركات لهذه الفلاتر.',bouteilles:'قنينة',
rpPrint:'طباعة',rpInfo:'ينتقل الـPDF تلقائياً إلى عدة صفحات A4 إذا كانت اللائحة طويلة.',
vCliCard:'القنينات عند هذا الزبون',reste:'الباقي',delMv:'حذف',srcX:'إكسل',noVd:'—',ttl:'المجموع'
});
Object.assign(I18N.fr,{
s8:'Fer9 — supplément d’argent',montF9:'Montant du fer9 (DH)',moyOp:'Moyenne par opération',addF9:'+ Fer9',motif:'Motif (montagne, accès…)',puF9:'Supplément / bouteille',noF9:'Aucun fer9 pour cette tournée.',
rF9:'+ Fer9 (suppléments)',rEM:'+ Échanges étrangers (encaissé)',montRecu:'Montant reçu (DH)',
tabF:'Fer9',fK1:'Total fer9',fK2:'Opérations',fK3:'Bouteilles',fK4:'Clients concernés',fMv:'Détail des fer9',parCli:'Par client',
f9Note:'Le fer9 est ajouté au net à verser du livreur.',fRepT:'RELEVÉ DES FER9 (SUPPLÉMENTS D’ARGENT)',fpBtn:'Imprimer les fer9',scTout:'Tous',
rentT:'Échanges en tournée : encaissé / coût chez le partenaire',encaisse:'Encaissé',moyB:'Moyenne / bouteille',coutP:'Coût partenaire',marge:'Gain / perte',
rentNote:'Coût = bouteilles reçues × prix unitaire du partenaire choisi. Positif = gain, négatif = perte.',repRent:'Gain / perte des échanges',
eRentRepT:'GAIN / PERTE DES ÉCHANGES DE BOUTEILLES ÉTRANGÈRES',sansPrix:'prix non fixé',refPart:'Partenaire de référence',
etrMNote:'Montant reçu = ce que le client a payé pour échanger sa bouteille. Il est ajouté au net à verser.'
});
Object.assign(I18N.ar,{
s8:'الفرق — زيادة في المبلغ',montF9:'مبلغ الفرق (درهم)',moyOp:'المعدل للعملية',addF9:'+ فرق',motif:'السبب (جبل، طريق…)',puF9:'الزيادة للقنينة',noF9:'لا يوجد فرق في هذه الجولة.',
rF9:'+ الفرق (الزيادات)',rEM:'+ مبادلة القنينات الأجنبية (المحصل)',montRecu:'المبلغ المحصل (درهم)',
tabF:'الفرق',fK1:'مجموع الفرق',fK2:'العمليات',fK3:'القنينات',fK4:'الزبناء المعنيون',fMv:'تفاصيل الفرق',parCli:'حسب الزبون',
f9Note:'الفرق يضاف إلى الصافي الذي يدفعه الموزع.',fRepT:'كشف الفرق (الزيادة في المبلغ)',fpBtn:'طباعة الفرق',scTout:'الكل',
rentT:'المبادلات في الجولة: المحصل / الكلفة عند الشريك',encaisse:'المحصل',moyB:'المعدل للقنينة',coutP:'كلفة الشريك',marge:'الربح / الخسارة',
rentNote:'الكلفة = القنينات المستلمة × ثمن الشريك المختار. موجب = ربح، سالب = خسارة.',repRent:'ربح / خسارة المبادلات',
eRentRepT:'ربح / خسارة مبادلة القنينات الأجنبية',sansPrix:'ثمن غير محدد',refPart:'الشريك المرجعي',
etrMNote:'المبلغ المحصل = ما دفعه الزبون لتبديل قنينته. يضاف إلى الصافي للدفع.'
});
Object.assign(I18N.fr,{
s9:'L3amer — bouteille vendue avec son emballage',addAM:'+ L3amer',prixAM:'Prix / bouteille (fixé par le livreur)',dontGaz:'Gaz déjà compté',ajoute:'Ajouté au net',noAM:'Aucune vente l3amer pour cette tournée.',
rAM:'+ L3amer (prix total)',rAMG:'− Gaz des bouteilles l3amer (déjà dans les ventes)',
amNote:'Les bouteilles l3amer font partie de la sortie du camion : leur gaz est déjà compté dans « Ventes de gaz ». L’application ajoute seulement la différence (prix l3amer − prix du gaz).',
tabAM:'L3amer',aK1:'Bouteilles vendues l3amer',aK2:'Total encaissé',aK3:'Valeur des emballages (prix − gaz)',aK4:'Clients',aMv:'Détail des ventes l3amer',prixMoy:'Prix moyen',
aRepT:'RELEVÉ DES VENTES L3AMER (BOUTEILLE + EMBALLAGE)',apBtn:'Imprimer l3amer',emb:'Emballage'
});
Object.assign(I18N.ar,{
s9:'العامر — بيع القنينة مع غلافها',addAM:'+ عامر',prixAM:'الثمن للقنينة (حدده الموزع)',dontGaz:'الغاز المحسوب',ajoute:'يضاف إلى الصافي',noAM:'لا توجد مبيعات عامر في هذه الجولة.',
rAM:'+ العامر (الثمن الكامل)',rAMG:'− غاز قنينات العامر (محسوب في المبيعات)',
amNote:'قنينات العامر جزء من خروج الشاحنة: غازها محسوب في «مبيعات الغاز». التطبيق يضيف فقط الفرق (ثمن العامر − ثمن الغاز).',
tabAM:'العامر',aK1:'قنينات العامر المباعة',aK2:'مجموع المحصل',aK3:'قيمة الأغلفة (الثمن − الغاز)',aK4:'الزبناء',aMv:'تفاصيل مبيعات العامر',prixMoy:'متوسط الثمن',
aRepT:'كشف مبيعات العامر (القنينة + الغلاف)',apBtn:'طباعة العامر',emb:'الغلاف'
});
Object.assign(I18N.fr,{
s3n:'Achats / ventes / échanges de bouteilles (emballages)',addBA:'+ Achat',addBV:'+ Vente',addBE:'+ Échange',bkA:'Achat',bkV:'Vente',bkE:'Échange',bkI:'Inventaire',
mPaye:'Montant payé (DH)',addBVC:'+ Vente avec crédit',bkVC:'Vente à crédit',prixTot:'Prix total (DH)',avRecu:'Avance reçue (DH)',resteCr:'Reste en crédit',mRecu:'Montant reçu (DH)',valFixe:'Valeur fixe',gainPerte:'Gain / perte',effetNet:'Effet sur le net',donne:'Donné',recu:'Reçu',
noBt:'Aucun achat, vente ou échange de bouteilles.',
btNote:'Achat : le montant payé est retiré du net à verser et les bouteilles entrent en stock. Vente : le montant reçu du client s’ajoute au net à verser ; les bouteilles sortent du stock. Échange : effet sur le stock et le gain / perte. Échange : le supplément reçu du client (toujours positif) s’ajoute au gain et au net à verser. Valeurs fixes : 12 kg 70 DH, 6 kg 40 DH, 3 kg 20 DH (modifiables dans Tarifs → Prix consigne).',
rAch:'− Achats de bouteilles (payé)',rInfoBt:'Ventes de bouteilles (qté · reçu / valeur fixe)',rInfoBe:'Échanges de bouteilles (hors net)',
tabAV:'Achats & ventes',tabSt:'Stock bouteilles',avK1:'Achats (payé)',avK2:'Ventes (reçu)',avK3:'Échanges',avK4:'Gain / perte total',avMv:'Opérations',avParLiv:'Gain / perte par livreur',
avRepT:'RELEVÉ ACHATS / VENTES / ÉCHANGES DE BOUTEILLES',avBtn:'Imprimer',
stT:'Stock des bouteilles (emballages)',stInit:'Inventaire',stAch:'+ Achats',stVen:'− Ventes',stEch:'± Échanges',stAM:'− L3amer',stTot:'Stock total',stCli:'Chez les clients (vides)',stDep:'Au dépôt / camions',stVal:'Valeur',
stNote:'Stock total = inventaire + achats − ventes ± échanges − bouteilles vendues l3amer. « Au dépôt / camions » = stock total − vides chez les clients. Faites un inventaire pour fixer le point de départ.',
invBt:'Inventaire (nombre compté)',btDlgT:'Nouvelle opération — bouteilles',stRepT:'STOCK DES BOUTEILLES (EMBALLAGES)',manualNote:'Saisie hors tournée : aucun effet sur un net à verser.',stMv:'Mouvements du stock',
nbOp:'opération(s)',rEsp:'+ Suppléments reçus (échanges de bouteilles)',suppE:'Supplément reçu',suppEL:'Supplément reçu du client (DH, toujours +)'
});
Object.assign(I18N.ar,{
s3n:'شراء / بيع / تبادل القنينات (الأغلفة)',addBA:'+ شراء',addBV:'+ بيع',addBE:'+ تبادل',bkA:'شراء',bkV:'بيع',bkE:'تبادل',bkI:'جرد',
mPaye:'المبلغ المدفوع (درهم)',addBVC:'+ بيع بالكريدي',bkVC:'بيع بالكريدي',prixTot:'الثمن الكامل (درهم)',avRecu:'التسبيق (درهم)',resteCr:'الباقي كريدي',mRecu:'المبلغ المحصل (درهم)',valFixe:'القيمة الثابتة',gainPerte:'الربح / الخسارة',effetNet:'الأثر على الصافي',donne:'المسلم',recu:'المستلم',
noBt:'لا يوجد شراء أو بيع أو تبادل للقنينات.',
btNote:'الشراء: المبلغ المدفوع ينقص من الصافي والقنينات تدخل المخزون. البيع: المبلغ المستلم من الزبون يضاف إلى الصافي للدفع والقنينات تخرج من المخزون. التبادل: أثر على المخزون والربح / الخسارة. التبادل: الزيادة المستلمة من الزبون (دائماً موجبة) تضاف إلى الربح وإلى الصافي للدفع. القيم الثابتة: 12 كغ 70 درهم، 6 كغ 40 درهم، 3 كغ 20 درهم (تعدل في الأثمنة ← ثمن الضمان).',
rAch:'− شراء القنينات (المدفوع)',rInfoBt:'بيع القنينات (العدد · المستلم / القيمة الثابتة)',rInfoBe:'تبادل القنينات (خارج الصافي)',
tabAV:'الشراء والبيع',tabSt:'مخزون القنينات',avK1:'المشتريات (المدفوع)',avK2:'المبيعات (المحصل)',avK3:'المبادلات',avK4:'مجموع الربح / الخسارة',avMv:'العمليات',avParLiv:'الربح / الخسارة حسب الموزع',
avRepT:'كشف شراء / بيع / تبادل القنينات',avBtn:'طباعة',
stT:'مخزون القنينات (الأغلفة)',stInit:'الجرد',stAch:'+ الشراء',stVen:'− البيع',stEch:'± التبادل',stAM:'− العامر',stTot:'المخزون الكلي',stCli:'عند الزبناء (الفارغ)',stDep:'في المستودع / الشاحنات',stVal:'القيمة',
stNote:'المخزون الكلي = الجرد + الشراء − البيع ± التبادل − قنينات العامر. «في المستودع / الشاحنات» = المخزون الكلي − الفارغ عند الزبناء. قم بجرد لتحديد نقطة البداية.',
invBt:'الجرد (العدد المعدود)',btDlgT:'عملية جديدة — القنينات',stRepT:'مخزون القنينات (الأغلفة)',manualNote:'إدخال خارج الجولة: لا أثر على أي صافي.',stMv:'حركات المخزون',
nbOp:'عملية',rEsp:'+ زيادات مستلمة (تبادل القنينات)',suppE:'زيادة مستلمة',suppEL:'زيادة مستلمة من الزبون (درهم، دائماً +)'
});
Object.assign(I18N.fr,{
tabSt:'Stock',stPl:'Pleines',stVi:'Vides',stDf:'Défectueuses',stRoute:'Dans la remorque (en attente)',stCli2:'Vides chez les clients',stTotE:'Total emballages',
fInv:'Inventaire',fRemIn:'+ Reçues de la remorque',fTourOut:'− Sorties des camions (sortie − retour)',fTourVi:'+ Retour des tournées (après ventes et échanges)',fRemOut:'− Envoyées avec la remorque',fBt:'± Achats / ventes / échanges (hors tournées)',fEtrP:'± Échanges avec les partenaires (étrangères)',stMoment:'Moment du comptage',crPour:'Crédit de',crPourMoi:'ce livreur',crPourL:'pour',addRO:'+ Recouvrement (crédit d’un autre livreur)',stDebut:'Début de journée (avant les tournées du jour)',stFin:'Fin de journée (après les tournées du jour)',stInvNote:'Le stock repart de ce comptage : les clôtures ou opérations datées d’avant ne le changent plus.',fTourDf:'+ Déclarées en tournée',stEq:'= Stock',
remT:'Remorque — Jorf El Melha',remDep:'+ Départ remorque',remVal:'Valider l’arrivée',remName:'Remorque / chauffeur',envVi:'Vides envoyés',envDf:'Défectueuses envoyées',recPl:'Pleines reçues',bl:'N° BL / BC',dateDep:'Départ',dateRet:'Arrivée',
enAtt:'En attente',stRecu:'Reçue',ecartRem:'Écart',coutAf:'Coût Afriquia estimé',noRem:'Aucun voyage de remorque.',delRem:'Annuler le départ',
remNote:'Au départ, les vides et les défectueuses sortent du stock et restent « en attente ». À l’arrivée, validez : les pleines reçues entrent en stock.',
stInvT:'Inventaire du stock (nombre compté)',stState:'État',
stockNote2:'Pleines = inventaire + reçues de la remorque − sorties des camions (sortie − retour). Défectueuses = inventaire + déclarées en tournée − envoyées avec la remorque. Vides = inventaire + retour des tournées (vendu − défectueux − l3amer − pleines sans vide − vides laissés + vides récupérés − bouteilles étrangères reçues) − envoyés avec la remorque ± achats / ventes / échanges. Commencez par un inventaire de chaque état.',
stRepT2:'ÉTAT DU STOCK — PLEINES / VIDES / DÉFECTUEUSES',rStock:'Stock (cette tournée)',remSaved:'Départ enregistré : en attente',remOk:'Arrivée validée : stock mis à jour',prixAch:'Prix d’achat Afriquia',
stFlow:'Détail du calcul',remHist:'Voyages de la remorque',remInfoDep:'Envoyé',sel:'Choisir'
});
Object.assign(I18N.ar,{
tabSt:'المخزون',stPl:'العامرة',stVi:'الفارغة',stDf:'المعيبة',stRoute:'في المقطورة (في الانتظار)',stCli2:'الفارغ عند الزبناء',stTotE:'مجموع الأغلفة',
fInv:'الجرد',fRemIn:'+ المستلمة من المقطورة',fTourOut:'− خروج الشاحنات (خروج − مرتجع)',fTourVi:'+ الراجع من الجولات (من بعد البيع والتبدال)',fRemOut:'− المرسلة مع المقطورة',fBt:'± شراء / بيع / تبادل (من غير الجولات)',fEtrP:'± التبدال مع الشركاء (الطرونجي)',stMoment:'وقت الحساب',crPour:'الكريدي ديال',crPourMoi:'هاد الموزع',crPourL:'ديال',addRO:'+ خلاص كريدي ديال موزع آخر',stDebut:'بداية النهار (قبل جولات النهار)',stFin:'آخر النهار (من بعد جولات النهار)',stInvNote:'الستوك كيبدا من هاد الحساب: الكلوتورات والعمليات ديال قبل ما بقاوش كيبدلوه.',fTourDf:'+ المصرح بها في الجولة',stEq:'= المخزون',
remT:'المقطورة — الجرف الملحة',remDep:'+ خروج المقطورة',remVal:'تأكيد الوصول',remName:'المقطورة / السائق',envVi:'الفارغ المرسل',envDf:'المعيب المرسل',recPl:'العامرة المستلمة',bl:'رقم الوصل',dateDep:'الخروج',dateRet:'الوصول',
enAtt:'في الانتظار',stRecu:'مستلمة',ecartRem:'الفرق',coutAf:'كلفة أفريقيا التقديرية',noRem:'لا توجد رحلات للمقطورة.',delRem:'إلغاء الخروج',
remNote:'عند الخروج، يخرج الفارغ والمعيب من المخزون ويبقى «في الانتظار». عند الوصول، أكد الاستلام: تدخل العامرة المستلمة إلى المخزون.',
stInvT:'جرد المخزون (العدد المعدود)',stState:'الحالة',
stockNote2:'العامرة = الجرد + المستلمة من المقطورة − خروج الشاحنات (خروج − مرتجع). المعيبة = الجرد + المصرح بها في الجولة − المرسلة مع المقطورة. الفارغة = الجرد + الراجع من الجولات (المباع − المعيب − العامر − العامرة بلا فارغة − الفارغة المتروكة + الفارغة المسترجعة − القنينات الأجنبية) − المرسلة مع المقطورة ± شراء / بيع / تبادل. ابدأ بجرد كل حالة.',
stRepT2:'حالة المخزون — العامرة / الفارغة / المعيبة',rStock:'المخزون (هذه الجولة)',remSaved:'تم تسجيل الخروج: في الانتظار',remOk:'تم تأكيد الوصول: تم تحديث المخزون',prixAch:'ثمن الشراء من أفريقيا',
stFlow:'تفاصيل الحساب',remHist:'رحلات المقطورة',remInfoDep:'المرسل',sel:'اختر'
});
Object.assign(I18N.fr,{
tabCl:'Clients',tabPe:'Personnel',idL:'ID',nomL:'Nom',telL:'Téléphone',adrL:'Adresse',noteL:'Remarque',cinL:'CIN',roleL:'Fonction',
addCli:'+ Nouveau client',addSt:'+ Nouvel employé',editL:'Modifier',saveL:'Enregistrer',mergeL:'Fusionner',mergeInto:'Fusionner ce client dans…',mergeIntoSt:'Fusionner cet employé dans…',
mergeConf:'Tous les mouvements de « {a} » seront rattachés à « {b} » ({id}). Continuer ?',mergeDone:'Fiches fusionnées',
cliUnknown:'Client non enregistré : choisissez-le dans la liste ou créez sa fiche.',cliExists:'Ce nom existe déjà (ID {id}).',createCli:'+ Créer la fiche',cliCreated:'Fiche client créée',
saveBlocked:'Enregistrement bloqué — clients sans fiche : ',actifL:'Actif',inactifL:'Inactif',aliasL:'Anciens noms',searchCli:'Nom, ID ou téléphone',
soldeCr:'Solde crédit',videsChez:'Vides chez lui',f9Tot:'Fer9',amTot:'L3amer',lastAct:'Dernière activité',histo:'Historique complet',
crA:'Crédit accordé',crR:'Crédit recouvré',vd_laisse:'Vide laissé',vd_recup:'Vide récupéré',vd_pleine:'Pleine sans vide',f9:'Fer9',am:'L3amer',
nbTours:'Tournées',ventesGaz:'Ventes gaz',netTot:'Net à verser',verseTot:'Versé',manqueTot:'Manque cumulé',excesTot:'Excédent cumulé',avances:'Avances salaire',crAcc:'Crédits accordés',crRec:'Crédits recouvrés',
ro_livreur:'Livreur',ro_aide:'Aide',ro_chauffeur:'Chauffeur',ro_remorque:'Chauffeur remorque',ro_gardien:'Gardien du dépôt (24h/24)',ro2_gardien:'Gardien (dépôt)',ro_gerant:'Gérant',ro_autre:'Autre',fiche:'Fiche',saved:'Enregistré',
regNote:'Chaque client a un ID unique. Dans la clôture, choisissez toujours le client dans la liste : une faute de frappe ne crée plus un faux client. Pour corriger un nom, modifiez la fiche : le nom est corrigé partout. Deux fiches pour la même personne ? Fusionnez-les.',
stNote:'Le suivi est calculé à partir des tournées enregistrées. Avances = dépenses « Avance salaire » dont le détail porte le nom de l’employé.'
});
Object.assign(I18N.ar,{
tabCl:'الزبناء',tabPe:'المستخدمون',idL:'المعرف',nomL:'الاسم',telL:'الهاتف',adrL:'العنوان',noteL:'ملاحظة',cinL:'رقم البطاقة',roleL:'الوظيفة',
addCli:'+ زبون جديد',addSt:'+ مستخدم جديد',editL:'تعديل',saveL:'حفظ',mergeL:'دمج',mergeInto:'دمج هذا الزبون في…',mergeIntoSt:'دمج هذا المستخدم في…',
mergeConf:'جميع حركات «{a}» ستُنقل إلى «{b}» ({id}). متابعة؟',mergeDone:'تم دمج البطاقات',
cliUnknown:'زبون غير مسجل: اختره من اللائحة أو أنشئ بطاقته.',cliExists:'هذا الاسم موجود (المعرف {id}).',createCli:'+ إنشاء البطاقة',cliCreated:'تم إنشاء بطاقة الزبون',
saveBlocked:'تم منع الحفظ — زبناء بدون بطاقة: ',actifL:'نشط',inactifL:'غير نشط',aliasL:'أسماء سابقة',searchCli:'الاسم أو المعرف أو الهاتف',
soldeCr:'رصيد الكريدي',videsChez:'الفارغ عنده',f9Tot:'الفرق',amTot:'العامر',lastAct:'آخر نشاط',histo:'السجل الكامل',
crA:'كريدي ممنوح',crR:'كريدي مسترجع',vd_laisse:'فارغة متروكة',vd_recup:'فارغة مسترجعة',vd_pleine:'عامرة بلا فارغة',f9:'الفرق',am:'العامر',
nbTours:'الجولات',ventesGaz:'مبيعات الغاز',netTot:'الصافي للدفع',verseTot:'المدفوع',manqueTot:'مجموع النقص',excesTot:'مجموع الزيادة',avances:'تسبيقات الأجر',crAcc:'الكريدي الممنوح',crRec:'الكريدي المسترجع',
ro_livreur:'موزع',ro_aide:'مساعد',ro_chauffeur:'سائق',ro_remorque:'سائق الرموك',ro_gardien:'عساس الديبو (24/24)',ro2_gardien:'عساس (الديبو)',ro_gerant:'مسير',ro_autre:'آخر',fiche:'البطاقة',saved:'تم الحفظ',
regNote:'لكل زبون معرف فريد. في إغلاق الجولة اختر الزبون دائماً من اللائحة: خطأ في الكتابة لن ينشئ زبوناً وهمياً. لتصحيح اسم عدّل البطاقة فيُصحَّح في كل مكان. بطاقتان لنفس الشخص؟ ادمجهما.',
stNote:'يُحسب التتبع من الجولات المسجلة. التسبيقات = مصاريف «تسبيق الأجر» التي يحمل تفصيلها اسم المستخدم.'
});
Object.assign(I18N.fr,{rVen:'+ Ventes de bouteilles (encaissé)',printNow:'Imprimer directement'});
Object.assign(I18N.ar,{rVen:'+ بيع القنينات (المستلم)',printNow:'طباعة مباشرة'});
Object.assign(I18N.fr,{vEsp:'Versé espèces (billets)',vPie:'Versé pièces',bilT:'Compter billets et pièces',bilTitle:'Billetage (comptage de la caisse)',coupure:'Coupure',nombre:'Nombre',billet:'billet',piece:'pièce',billetsL:'Billets',piecesL:'Pièces',bilNote:'Tapez le nombre de chaque billet et pièce : les totaux remplissent Versé espèces (billets) et Versé pièces.',bilClear:'Vider',bilTot:'Total compté',fermer:'Fermer'});
Object.assign(I18N.ar,{vEsp:'المدفوع نقداً (أوراق)',vPie:'المدفوع قطع نقدية',bilT:'عدّ الأوراق والقطع',bilTitle:'عدّ الصندوق',coupure:'الفئة',nombre:'العدد',billet:'ورقة',piece:'قطعة',billetsL:'الأوراق',piecesL:'القطع النقدية',bilNote:'أدخل عدد كل ورقة وقطعة: المجاميع تملأ المدفوع نقداً (أوراق) والمدفوع قطعاً.',bilClear:'مسح',bilTot:'المجموع المعدود',fermer:'إغلاق'});
Object.assign(I18N.fr,{vVir:'Versé virement',totEncF:'Total encaissement',encT:'Encaissement (billets, pièces, chèques, virements)',bilT:'Calculer le total encaissement',cheque:'Chèque',virement:'Virement',chequesL:'Chèques',virementsL:'Virements',addChq:'+ Chèque',addVir:'+ Virement',refPh:'N° / banque / nom',bilNote:'Tapez le nombre de chaque billet et pièce, puis les chèques et les virements : les totaux remplissent les champs « Versé » et donnent le total encaissement.',bilTot:'Total encaissement',bilClear:'Tout vider'});
Object.assign(I18N.ar,{vVir:'المدفوع بالتحويل',totEncF:'مجموع المقبوض',encT:'المقبوض (أوراق، قطع، شيكات، تحويلات)',bilT:'حساب مجموع المقبوض',cheque:'شيك',virement:'تحويل',chequesL:'الشيكات',virementsL:'التحويلات',addChq:'+ شيك',addVir:'+ تحويل',refPh:'الرقم / البنك / الاسم',bilNote:'أدخل عدد كل ورقة وقطعة ثم الشيكات والتحويلات: المجاميع تملأ خانات «المدفوع» وتعطي مجموع المقبوض.',bilTot:'مجموع المقبوض',bilClear:'مسح الكل'});
Object.assign(I18N.fr,{tabEnc:'Encaissements',deL:'De (client / payeur)',banqueL:'Banque',numChq:'N° du chèque',compteL:'N° de compte',echL:'Échéance',dateVir:'Date du virement',refVir:'Référence',photoL:'Photo',addPhoto:'Ajouter la photo',chgPhoto:'Changer la photo',delPhoto:'Retirer la photo',photoUp:'Envoi de la photo…',photoErr:'Photo non envoyée au serveur : gardée dans l’application.',
chqT:'Chèque',virT:'Virement',especesL:'Espèces (billets + pièces)',nbChq:'chèque(s)',nbVir:'virement(s)',parCompte:'Chèques par compte',parTour:'Encaissement par tournée',listeChq:'Liste des chèques',listeVir:'Liste des virements',sansDet:'(montant sans détail)',
encNote:'Tout ce qui est versé à la clôture des tournées enregistrées : espèces, chèques et virements, avec le payeur, la banque, le compte et la photo.',typeL:'Type',tousT:'Tous',searchPay:'Payeur, banque, n° ou compte',vue:'Voir',ouvrirT:'Ouvrir la tournée',
payeurReq:'Indiquez le montant.'});
Object.assign(I18N.ar,{tabEnc:'المقبوضات',deL:'من (الزبون / الدافع)',banqueL:'البنك',numChq:'رقم الشيك',compteL:'رقم الحساب',echL:'تاريخ الاستحقاق',dateVir:'تاريخ التحويل',refVir:'المرجع',photoL:'الصورة',addPhoto:'إضافة صورة',chgPhoto:'تغيير الصورة',delPhoto:'حذف الصورة',photoUp:'جارٍ إرسال الصورة…',photoErr:'لم تُرسل الصورة للخادم: محفوظة في التطبيق.',
chqT:'شيك',virT:'تحويل',especesL:'نقداً (أوراق + قطع)',nbChq:'شيك',nbVir:'تحويل',parCompte:'الشيكات حسب الحساب',parTour:'المقبوض حسب الجولة',listeChq:'لائحة الشيكات',listeVir:'لائحة التحويلات',sansDet:'(مبلغ بدون تفاصيل)',
encNote:'كل ما تم دفعه عند إغلاق الجولات المسجلة: نقداً وشيكات وتحويلات، مع الدافع والبنك والحساب والصورة.',typeL:'النوع',tousT:'الكل',searchPay:'الدافع أو البنك أو الرقم أو الحساب',vue:'عرض',ouvrirT:'فتح الجولة',
payeurReq:'أدخل المبلغ.'});
Object.assign(I18N.fr,{vtL:'Type de virement',vtCli:'Virement d’un client',vtGz:'Virement GazToday (envoyé par un employé)',vtGzS:'Virement GazToday',employeL:'Employé qui envoie',modeL:'Moyen d’envoi',compteGz:'Compte GazToday qui reçoit',
virCliL:'Virements clients',virGzL:'Virements GazToday (personnel)',listeVirGz:'Virements GazToday envoyés par le personnel',parEmp:'Virements GazToday par employé',empReq:'Choisissez l’employé.',
virGzNote:'Quand un employé envoie de l’argent en urgence (virement, Wafacash, CashPlus…) sur le compte GazToday, enregistrez-le ici avec le reçu en photo : il compte dans le versé de sa tournée.',virGzTot:'Virements GazToday'});
Object.assign(I18N.ar,{vtL:'نوع التحويل',vtCli:'تحويل من زبون',vtGz:'تحويل GazToday (أرسله مستخدم)',vtGzS:'تحويل GazToday',employeL:'المستخدم المرسل',modeL:'وسيلة الإرسال',compteGz:'حساب GazToday المستلم',
virCliL:'تحويلات الزبناء',virGzL:'تحويلات GazToday (المستخدمون)',listeVirGz:'تحويلات GazToday التي أرسلها المستخدمون',parEmp:'تحويلات GazToday حسب المستخدم',empReq:'اختر المستخدم.',
virGzNote:'عندما يرسل مستخدم مالاً بسرعة (تحويل، وفاكاش، كاش بلوس…) إلى حساب GazToday، سجله هنا مع صورة الوصل: يُحسب في المدفوع لجولته.',virGzTot:'تحويلات GazToday'});
Object.assign(I18N.fr,{tabDep:'Dépôt (comptoir)',fDep:'± Ventes / achats au dépôt',
dk_recharge:'Vente gaz (vide contre pleine)',dk_complete:'Vente bouteille complète',dk_achatVi:'Achat bouteille vide',dk_achatPl:'Achat bouteille pleine',dk_echange:'Échange d’emballages',
depNew:'Nouvelle opération au dépôt',heureL:'Heure',puL:'Prix unitaire',modePay:'Paiement',mp_esp:'Espèces',mp_chq:'Chèque',mp_vir:'Virement',parL:'Fait par',noteL2:'Remarque',
encDep:'Encaissé au dépôt',decDep:'Payé par le dépôt (achats)',netDep:'Net dépôt',opsDep:'Opérations au dépôt',addOp:'Enregistrer l’opération',opSaved:'Opération enregistrée',
recuCli:'Reçu du client',donneCli:'Donné au client',suppCli:'Supplément reçu (DH)',depStock:'Effet sur le stock',sortiesPl:'Pleines sorties',entreesVi:'Vides entrés',
depNote:'Chaque opération faite au dépôt met à jour le stock (pleines / vides) et la caisse du jour. Les achats sont payés par le dépôt : ils diminuent l’encaissement.',
depEncK:'Dépôt (comptoir)',qteReq:'Indiquez la quantité.'});
Object.assign(I18N.ar,{tabDep:'المستودع (البيع المباشر)',fDep:'± البيع / الشراء في المستودع',
dk_recharge:'بيع الغاز (فارغة مقابل عامرة)',dk_complete:'بيع قنينة كاملة',dk_achatVi:'شراء قنينة فارغة',dk_achatPl:'شراء قنينة عامرة',dk_echange:'تبادل الأغلفة',
depNew:'عملية جديدة في المستودع',heureL:'الساعة',puL:'الثمن الأحادي',modePay:'الأداء',mp_esp:'نقداً',mp_chq:'شيك',mp_vir:'تحويل',parL:'من طرف',noteL2:'ملاحظة',
encDep:'المقبوض في المستودع',decDep:'المدفوع من المستودع (المشتريات)',netDep:'صافي المستودع',opsDep:'عمليات المستودع',addOp:'تسجيل العملية',opSaved:'تم تسجيل العملية',
recuCli:'المستلم من الزبون',donneCli:'المعطى للزبون',suppCli:'الزيادة المستلمة (درهم)',depStock:'الأثر على المخزون',sortiesPl:'العامرة الخارجة',entreesVi:'الفارغة الداخلة',
depNote:'كل عملية في المستودع تحدّث المخزون (العامرة / الفارغة) وصندوق اليوم. المشتريات يدفعها المستودع: تنقص من المقبوض.',
depEncK:'المستودع (البيع المباشر)',qteReq:'أدخل الكمية.'});
Object.assign(I18N.fr,{tabChg:'Charges',remName:'Remorque',chauffeurL:'Chauffeur',primeRem:'Prime voyage (DH)',primeRemLib:'Prime voyage Jorf El Melha',primeRemT:'Prime voyage remorque (DH, par aller-retour)',
cc_meca:'Mécanique / réparation',cc_pieces:'Pièces de rechange',cc_carbu:'Carburant',cc_primeRem:'Prime voyage remorque',cc_transport:'Transport / péage',cc_autre:'Autre',
chgNew:'Nouvelle charge',vehL:'Véhicule',benefL:'Payé à (mécanicien, employé…)',chgTot:'Total charges',parVeh:'Par véhicule',parCat:'Par catégorie',primesCh:'Primes de voyage par chauffeur',
chgNote:'Toute dépense payée avec l’argent de la caisse (mécanicien, pièces, carburant, prime de voyage…). Elle est retirée de la caisse du jour. La prime de voyage de la remorque est ajoutée automatiquement à chaque départ.',
chgSaved:'Charge enregistrée',chgAuto:'auto (remorque)',netCaisse:'Reste en caisse',chgPay:'Charges payées',voyages2:'voyages',primeTot:'Primes voyage',montReq:'Indiquez le montant.'});
Object.assign(I18N.ar,{tabChg:'المصاريف',remName:'المقطورة',chauffeurL:'السائق',primeRem:'منحة الرحلة (درهم)',primeRemLib:'منحة رحلة الجرف الملحة',primeRemT:'منحة رحلة المقطورة (درهم، ذهاب وإياب)',
cc_meca:'ميكانيك / إصلاح',cc_pieces:'قطع الغيار',cc_carbu:'الوقود',cc_primeRem:'منحة رحلة المقطورة',cc_transport:'نقل / طريق سيار',cc_autre:'أخرى',
chgNew:'مصروف جديد',vehL:'المركبة',benefL:'مدفوع لـ (ميكانيكي، مستخدم…)',chgTot:'مجموع المصاريف',parVeh:'حسب المركبة',parCat:'حسب النوع',primesCh:'منح الرحلات حسب السائق',
chgNote:'كل مصروف يُدفع من مال الصندوق (ميكانيكي، قطع، وقود، منحة رحلة…). يُخصم من صندوق اليوم. منحة رحلة المقطورة تضاف تلقائياً عند كل خروج.',
chgSaved:'تم تسجيل المصروف',chgAuto:'تلقائي (المقطورة)',netCaisse:'الباقي في الصندوق',chgPay:'المصاريف المدفوعة',voyages2:'رحلات',primeTot:'منح الرحلات',montReq:'أدخل المبلغ.'});
Object.assign(I18N.fr,{tabFour:'Fournisseurs',cc_fournisseur:'Paiement fournisseur',paieFour:'Paiement fournisseur',
addFour:'+ Nouveau fournisseur',actL:'Activité',fa_pieces:'Pièces de rechange',fa_pneus:'Pneus',fa_meca:'Mécanique',fa_carbu:'Carburant',fa_gaz:'Gaz / emballages',fa_autre:'Autre',
iceL:'ICE',codeChez:'Notre code client chez lui',facturesL:'Factures',paiementsL:'Paiements',addFac:'+ Facture',addPay:'+ Paiement',numFac:'N° facture',
codeL:'Code',desL:'Désignation',htL:'Total HT',tvaL:'TVA %',ttcL:'Total TTC',resteDu:'Reste à payer',dejaPaye:'Payé',fichiersL:'Photos / PDF de la facture',addFile:'Ajouter photo ou PDF',
fs_payee:'Payée',fs_partielle:'Partielle',fs_due:'À payer',mp_eff:'Effet / traite',refPay:'Référence (n° chèque, remise…)',facLiee:'Facture concernée',caisseL:'Payé avec l’argent de la caisse du jour (compte dans les charges)',
fourDette:'Total dû aux fournisseurs',fourNote:'Chaque fournisseur a un ID. Enregistrez chaque facture (avec la photo ou le PDF qu’il vous envoie, le camion et les pièces) et chaque paiement : le reste à payer est calculé automatiquement.',
piecesVeh:'Pièces par véhicule',avanceF:'Avance (payé en plus)',addLigne:'+ Ligne',facSaved:'Facture enregistrée',paySaved:'Paiement enregistré',voirFac:'Voir',tousF:'Tous les fournisseurs'});
Object.assign(I18N.ar,{tabFour:'المورّدون',cc_fournisseur:'أداء للمورّد',paieFour:'أداء للمورّد',
addFour:'+ مورّد جديد',actL:'النشاط',fa_pieces:'قطع الغيار',fa_pneus:'العجلات',fa_meca:'ميكانيك',fa_carbu:'الوقود',fa_gaz:'غاز / أغلفة',fa_autre:'آخر',
iceL:'ICE',codeChez:'رمزنا عنده',facturesL:'الفواتير',paiementsL:'الأداءات',addFac:'+ فاتورة',addPay:'+ أداء',numFac:'رقم الفاتورة',
codeL:'الرمز',desL:'البيان',htL:'المجموع بدون ضريبة',tvaL:'الضريبة %',ttcL:'المجموع مع الضريبة',resteDu:'الباقي للأداء',dejaPaye:'المؤدى',fichiersL:'صور / PDF الفاتورة',addFile:'إضافة صورة أو PDF',
fs_payee:'مؤداة',fs_partielle:'جزئية',fs_due:'للأداء',mp_eff:'كمبيالة',refPay:'المرجع (رقم الشيك…)',facLiee:'الفاتورة المعنية',caisseL:'مدفوع من مال صندوق اليوم (يُحسب في المصاريف)',
fourDette:'مجموع الديون للمورّدين',fourNote:'لكل مورّد معرف. سجل كل فاتورة (مع الصورة أو PDF الذي يرسله، والشاحنة والقطع) وكل أداء: الباقي للأداء يُحسب تلقائياً.',
piecesVeh:'القطع حسب المركبة',avanceF:'تسبيق (مدفوع زيادة)',addLigne:'+ سطر',facSaved:'تم تسجيل الفاتورة',paySaved:'تم تسجيل الأداء',voirFac:'عرض',tousF:'كل المورّدين'});
Object.assign(I18N.fr,{fa_controle:'Visite technique',fa_fer:'Fer / métallerie',blL:'N° bon de livraison (BL)',prixTTCq:'Les prix des lignes sont TTC (TVA comprise)',fraisL:'Frais / taxes hors TVA (DH)',fraisLibL:'Détail des frais',netPayer:'Net à payer',tvaMt:'Montant TVA',ttcAvant:'Total TTC (avant frais)',netAuto:'calculé'});
Object.assign(I18N.ar,{fa_controle:'الفحص التقني',fa_fer:'الحديد',blL:'رقم وصل التسليم',prixTTCq:'أثمنة الأسطر مع الضريبة',fraisL:'مصاريف / رسوم خارج الضريبة (درهم)',fraisLibL:'تفاصيل المصاريف',netPayer:'الصافي للأداء',tvaMt:'مبلغ الضريبة',ttcAvant:'المجموع مع الضريبة (قبل المصاريف)',netAuto:'محسوب'});
Object.assign(I18N.fr,{fEtr:'+ Nos bouteilles rapportées par les partenaires',eRegS:'Bouteilles réglées en argent',eVenS:'Étrangères vendues (argent)',eEchS:'Étrangères données (échange)',eIlPaie:'Il nous paie',eNousPay:'Nous lui payons',
bOweHim:'Il nous doit',bOweUs:'Nous lui devons',bQuit:'Soldé',soldeBout:'Solde bouteilles',soldeArg:'Solde argent',opL:'Opération',argentL:'Argent',apres:'Solde',soldeAvant:'Solde au début de la période',releveP:'RELEVÉ DU PARTENAIRE — BOUTEILLES ÉTRANGÈRES',
opVisite:'Nouvelle opération avec le partenaire',recuNos:'Il nous apporte nos bouteilles (Tissir) — entrent dans le stock vides',donEtr:'On lui donne des bouteilles étrangères (sortent du stock étrangères)',enEchDe:'En échange de',regBout:'Ses bouteilles (échange)',regArg:'De l’argent seulement (vente)',
ilPaieDH:'Il nous paie (DH)',nousPayDH:'Nous lui payons (DH)',reglT:'Régler des bouteilles en argent',reglNote:'Pour solder des bouteilles dues : quantité positive = il nous paie des bouteilles qu’il nous doit ; négative = nous lui payons des bouteilles que nous lui devons.',
stockWarn:'Stock insuffisant ({n} en stock)',addLigneE:'+ Marque',opSavedE:'Opération enregistrée',noOp:'Rien à enregistrer.',
eBalNote2:'Bouteilles : positif = il nous doit des bouteilles, négatif = nous lui devons des bouteilles.',etNote2:'Le partenaire prend nos bouteilles étrangères et nous rapporte nos bouteilles (elles entrent dans le stock). Pour chaque étrangère qu’il prend en échange, c’est NOUS qui lui payons le prix d’échange : ce montant est « nous lui devons », et ce que nous lui payons le réduit. Il ne nous doit de l’argent que s’il achète des étrangères (vente) ou règle des bouteilles en argent. Le solde bouteilles et le solde argent sont suivis séparément.',
apercuOp:'Effet de cette opération',partID:'ID partenaire'});
Object.assign(I18N.ar,{fEtr:'+ قنيناتنا التي أرجعها الشركاء',eRegS:'قنينات مسواة بالمال',eVenS:'أجنبية مباعة (مال)',eEchS:'أجنبية معطاة (تبادل)',eIlPaie:'يدفع لنا',eNousPay:'ندفع له',
bOweHim:'يدين لنا',bOweUs:'ندين له',bQuit:'مسوّى',soldeBout:'رصيد القنينات',soldeArg:'رصيد المال',opL:'العملية',argentL:'المال',apres:'الرصيد',soldeAvant:'الرصيد في بداية الفترة',releveP:'كشف الشريك — القنينات الأجنبية',
opVisite:'عملية جديدة مع الشريك',recuNos:'يأتينا بقنيناتنا (تيسير) — تدخل مخزون الفارغ',donEtr:'نعطيه قنينات أجنبية (تخرج من مخزون الأجنبية)',enEchDe:'مقابل',regBout:'قنيناته (تبادل)',regArg:'مال فقط (بيع)',
ilPaieDH:'يدفع لنا (درهم)',nousPayDH:'ندفع له (درهم)',reglT:'تسوية قنينات بالمال',reglNote:'لتسوية قنينات مستحقة: كمية موجبة = يدفع لنا ثمن قنينات يدين بها؛ سالبة = ندفع له ثمن قنينات ندين بها.',
stockWarn:'المخزون غير كافٍ ({n} في المخزون)',addLigneE:'+ علامة',opSavedE:'تم تسجيل العملية',noOp:'لا شيء للتسجيل.',
eBalNote2:'القنينات: موجب = يدين لنا بقنينات، سالب = ندين له بقنينات.',etNote2:'الشريك كياخد القنينات الأجنبية وكيرجع لينا قنيناتنا. على كل أجنبية كياخدها فالتبادل، حنا لي كنخلصوه الثمن ديال التبادل: هادشي «ندين له»، وملي كنخلصوه كينقص. هو ما كيدين لينا فلوس غير إلا شرا أجنبية (بيع) أو سوّى قنينات بالمال.',
apercuOp:'أثر هذه العملية',partID:'معرف الشريك'});
Object.assign(I18N.fr,{recuNosS:'Nos bouteilles reçues'});Object.assign(I18N.ar,{recuNosS:'قنيناتنا المستلمة'});
Object.assign(I18N.fr,{boutL:'Bouteilles',depBNote:'Une dépense peut être payée en argent (DH) et/ou en bouteilles pleines : chaque bouteille compte au prix du gaz et ne revient pas en vide.',prefL:'Préfixe',prefStL:'Préfixe des clients (ex. IM)',prefNote:'Les clients livrés surtout par ce livreur reçoivent ce préfixe devant leur ID (ex. IM-C0045).',applyPref:'Appliquer les préfixes des livreurs',prefDone:'Préfixes appliqués',codeCli:'Code client'});
Object.assign(I18N.ar,{boutL:'القنينات',depBNote:'يمكن أداء المصروف نقداً (درهم) و/أو بقنينات عامرة: كل قنينة تُحسب بثمن الغاز ولا ترجع فارغة.',prefL:'البادئة',prefStL:'بادئة الزبناء (مثال IM)',prefNote:'الزبناء الذين يوزع لهم هذا الموزع غالباً يأخذون هذه البادئة قبل معرفهم (مثال IM-C0045).',applyPref:'تطبيق بادئات الموزعين',prefDone:'تم تطبيق البادئات',codeCli:'رمز الزبون'});
Object.assign(I18N.fr,{camAttr:'Camion attribué (matricule)',camNote:'Dans la clôture, choisir ce livreur sélectionne son camion, et choisir le camion sélectionne ce livreur.'});Object.assign(I18N.ar,{camAttr:'الشاحنة المخصصة (الترقيم)',camNote:'في إغلاق الجولة، اختيار هذا الموزع يختار شاحنته، واختيار الشاحنة يختار هذا الموزع.'});
I18N.fr.cats['Main d’œuvre']='Main d’œuvre (khddama)';I18N.ar.cats['Main d’œuvre']='الخدامة';
Object.assign(I18N.fr,{tabUsers:'Utilisateurs',grpAdm:'Administration',logoutL:'Se déconnecter',pwdL:'Mot de passe',pwdNew:'Nouveau mot de passe',pwdChg:'Changer mon mot de passe',pwdDone:'Mot de passe changé',
ro2_admin:'Administrateur',ro2_gerant:'Gérant',ro2_livreur:'Livreur / chauffeur',userL:'Identifiant',addUser:'+ Nouveau compte',linkStaff:'Employé lié',usersNote:'Admin : tout, y compris les comptes. Gérant : toute la comptabilité (les droits détaillés viendront plus tard). Livreur : seulement sa feuille du jour, en darija, sans voir les finances.',
resetPwd:'Nouveau mot de passe (laisser vide pour ne pas changer)',
declT:'Feuilles envoyées par les livreurs',declNone:'Aucune feuille en attente.',declLoad:'Charger dans la clôture',declRej:'Refuser',declLoaded:'Feuille chargée : vérifiez puis enregistrez la tournée',declDone:'Feuille marquée « traitée »',
ds_envoyee:'À traiter',ds_traitee:'Traitée',ds_rejetee:'Refusée',declFrom:'Feuille du livreur',declNote:'Le livreur remplit sa feuille sur son téléphone (en darija). Chargez-la ici, vérifiez les chiffres, puis enregistrez : la feuille passe en « traitée ».',
voirTout:'Voir aussi les feuilles traitées'});
Object.assign(I18N.ar,{tabUsers:'المستخدمون (الحسابات)',grpAdm:'الإدارة',logoutL:'خروج',pwdL:'كلمة السر',pwdNew:'كلمة سر جديدة',pwdChg:'تغيير كلمة السر',pwdDone:'تم تغيير كلمة السر',
ro2_admin:'مدير',ro2_gerant:'مسير',ro2_livreur:'موزع / سائق',userL:'اسم المستخدم',addUser:'+ حساب جديد',linkStaff:'المستخدم المرتبط',usersNote:'المدير: كل شيء بما فيه الحسابات. المسير: كل المحاسبة (الصلاحيات المفصلة لاحقاً). الموزع: ورقة يومه فقط، بالدارجة، بدون رؤية المالية.',
resetPwd:'كلمة سر جديدة (اتركها فارغة إذا لا تريد تغييرها)',
declT:'الأوراق المرسلة من الموزعين',declNone:'لا توجد أوراق في الانتظار.',declLoad:'تحميل في الإغلاق',declRej:'رفض',declLoaded:'تم تحميل الورقة: راجع ثم احفظ الجولة',declDone:'تم تعليم الورقة «معالجة»',
ds_envoyee:'للمعالجة',ds_traitee:'معالجة',ds_rejetee:'مرفوضة',declFrom:'ورقة الموزع',declNote:'الموزع يملأ ورقته في هاتفه (بالدارجة). حمّلها هنا وراجع الأرقام ثم احفظ: تصبح الورقة «معالجة».',
voirTout:'عرض الأوراق المعالجة أيضاً'});
Object.assign(I18N.fr,{ro2_remorque:'Remorque (chauffeur)',ds_depart:'Départ validé',rdT:'Feuilles de la remorque',rdNone:'Aucune feuille de remorque en attente.',rdEnv:'Chargé (vides + défect.)',rdPl:'Pleines rapportées',rdChq:'Chèque',rdCout:'Coût Afriquia estimé',rdEcart:'Écart chèque − coût',rdValDep:'Valider le départ',rdValRet:'Valider le retour',rdValAll:'Valider départ + retour',rdOkDep:'Départ validé : bouteilles « dans la remorque »',rdOkRet:'Retour validé : pleines ajoutées au stock',rdAttRet:'retour pas encore saisi',
rdNote:'Le chauffeur de la remorque remplit sa feuille sur son téléphone. Validez le départ (stock « dans la remorque » + prime de voyage), puis le retour en contrôlant le chèque face au coût estimé des pleines.',rdChqL:'Chèque'});
Object.assign(I18N.ar,{ro2_remorque:'سائق المقطورة',ds_depart:'تم تأكيد الخروج',rdT:'أوراق المقطورة',rdNone:'لا توجد أوراق للمقطورة في الانتظار.',rdEnv:'المشحون (فارغ + معيب)',rdPl:'العامرة المستلمة',rdChq:'الشيك',rdCout:'كلفة أفريقيا التقديرية',rdEcart:'الفرق شيك − كلفة',rdValDep:'تأكيد الخروج',rdValRet:'تأكيد الرجوع',rdValAll:'تأكيد الخروج والرجوع',rdOkDep:'تم تأكيد الخروج',rdOkRet:'تم تأكيد الرجوع وإضافة العامرة للمخزون',rdAttRet:'الرجوع لم يُدخل بعد',
rdNote:'سائق المقطورة يملأ ورقته في هاتفه. أكد الخروج ثم الرجوع مع مراقبة الشيك مقابل الكلفة التقديرية.',rdChqL:'الشيك'});
Object.assign(I18N.fr,{blRet:'Retenues (rendues, retour aux vides)',tabBL:'Bons Afriquia'});
Object.assign(I18N.ar,{blRet:'المحتجزة (رجعات للخاوي)',tabBL:'وصولات أفريقيا'});
Object.assign(I18N.fr,{cc_salaire:'Salaires / avances'});Object.assign(I18N.ar,{cc_salaire:'الأجور / التسبيقات'});

Object.assign(I18N.fr,{rDon:'− Bouteilles complètes données (gaz, non payé)',bkDon:'Donnée gratuite',donGaz:'Gaz offert',donEmb:'Emballage perdu',addBDon:'+ Bouteille complète donnée',donA:'Donnée à',donNote:'Bouteille pleine + emballage donnés sans paiement et sans retour du vide : le gaz n’est pas réclamé au livreur ; l’emballage sort du stock. Coût compté dans les bénéfices.'});
Object.assign(I18N.ar,{rDon:'− قنينات كاملة معطاة (الغاز، بلا خلاص)',bkDon:'معطاة فابور',donGaz:'الغاز المعطى',donEmb:'الحديد الضايع',addBDon:'+ قنينة كاملة معطاة',donA:'معطاة لـ',donNote:'قنينة عامرة + الحديد معطيين بلا خلاص وبلا ما يرجع الخاوي: الغاز ما كيتطلبش من الموزع؛ الحديد كيخرج من الستوك. الخسارة كتتحسب فـ الأرباح.'});

Object.assign(I18N.fr,{qrScan:'Scannez pour ouvrir dans GazToday',soldeEvol:'Évolution du crédit',dueBy:'À régler avant le',dueLate:'En retard depuis le',dueTxt:'Montant à régler'});
Object.assign(I18N.ar,{qrScan:'سكاني باش تحلها فـ GazToday',soldeEvol:'تطور الكريدي',dueBy:'خاصو يتخلص قبل',dueLate:'متأخر من',dueTxt:'المبلغ اللي خاصو يتخلص'});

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
const store=SERVER_STORE;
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


/* ---------- Crédits : grand livre ---------- */
const SEED=[["2026-01-01","Azzouz","r","Dris",7,0],["2026-01-01","Younes","r","Rue Ifran",0,200],["2026-01-01","Nhili","a","Abdelali",0,171.5],["2026-01-01","Younes","a","Ali Rue Ifran",0,100],["2026-01-01","Nhili","r","Jamal",0,250],["2026-01-01","Jamai","r","Yousef Dt A Khawi",0,100],["2026-01-01","Jamai","r","Dris D A Khawi",0,50],["2026-01-02","Nhili","a","Jamal Aluminuim",18,0],["2026-01-02","Nhili","r","Abdelali",5,0],["2026-01-02","Younes","r","Boulakhrif",2,0],["2026-01-03","Azzouz","r","Dris Lahsini Khawi",0,200],["2026-01-03","Younes","a","Younes",0,90],["2026-01-03","Younes","r","Abdelkader Lamzaaza",8,0],["2026-01-03","Jamai","r","Fettah Khawi",0,150],["2026-01-04","Younes","a","Younes",0,120],["2026-01-05","Younes","a","Younes",0,75],["2026-01-06","Azzouz","r","Bernousia Khawi",0,100],["2026-01-06","Nhili","a","Abdelali",0,294],["2026-01-06","Jamai","a","Hassan Brachma",0,400],["2026-01-07","Azzouz","r","Lahsini Khaoui",0,100],["2026-01-07","Jamai","a","Sbai",0,196],["2026-01-08","Azzouz","r","Mbarka",0,100],["2026-01-08","Jamai","r","Dris Dait Aoua Khawi",0,50],["2026-01-09","Jamai","a","Aziz",0,190],["2026-01-10","Nhili","a","Abdelali",7,0],["2026-01-10","Azzouz","r","Lahsini Khawi",0,200],["2026-01-10","Azzouz","r","Smail",33,0],["2026-01-11","Younes","r","Adnane",19,0],["2026-01-11","Azzouz","r","Hassan Oukhayi",0,500],["2026-01-11","Younes","a","Abdelkader",0,50],["2026-01-11","Younes","r","Abdellah",17,0],["2026-01-11","Azzouz","a","Mol Zeft",0,350],["2026-01-11","Younes","r","Hassan Taxi",4,0],["2026-01-11","Younes","r","Yahya",10,0],["2026-01-11","Younes","r","Sbai",0,90],["2026-01-12","Younes","r","Fettah",0,200],["2026-01-12","Jamai","a","Aziz Ait Kais",0,350],["2026-01-12","Azzouz","r","Azeroil",0,10000],["2026-01-13","Younes","a","Younes",0,157],["2026-01-13","Younes","r","Abdelkader Ala Yecho",6,0],["2026-01-13","Chater","a","Abdeltif Souk Khaoui",0,400],["2026-01-13","Younes","r","Fettah",0,200],["2026-01-14","Azzouz","r","Lahsini Khaoui",0,100],["2026-01-14","Younes","a","Younes",0,80],["2026-01-15","Younes","r","Younes",0,500],["2026-01-15","Younes","a","Younes",0,32],["2026-01-16","Azzouz","r","Lahsini Khaoui",0,100],["2026-01-16","Azzouz","r","Azeroil",0,10000],["2026-01-19","Jamai","r","Aziz Ait Kais",0,150],["2026-01-19","Azzouz","a","Said Ou Haddo",0,350],["2026-01-19","Chater","r","Abdlatif Souk",0,100],["2026-01-21","Jamai","a","Smail Fekhar",0,300],["2026-01-22","Azzouz","r","Aluninuim",507,0],["2026-01-22","Azzouz","r","Lahsini Khawi",0,200],["2026-01-22","Younes","a","Adnan",0,200],["2026-01-23","Younes","a","Omar",0,450],["2026-01-24","Azzouz","a","Hassan Oukhayi",20,0],["2026-01-24","Azzouz","r","Mol Loz",0,18300],["2026-01-27","Azzouz","r","Lafsini Dris Khawi",0,200],["2026-01-27","Azzouz","a","Oujigh Chek",20,0],["2026-01-27","Younes","a","Abdellah",0,810],["2026-01-27","Younes","a","Younes",0,70],["2026-01-28","Jamai","a","Mellok",0,200],["2026-01-28","Azzouz","a","Oujigh",70,0],["2026-01-28","Jamai","r","Otman Khawi Khales",0,150],["2026-01-29","Azzouz","a","Mol Loz",0,2200],["2026-01-30","Chater","a","Abdelghafour",0,300],["2026-01-31","Younes","r","Yahya",11,0]];
let ledger=store.get('gt_ledger',null);
if(!ledger){ledger=SEED.map((x,i)=>({id:'x'+i,date:x[0],livreur:x[1],camion:'',k:x[2]==='a'?'accordé':'recouvré',client:x[3],q:x[4],dh:x[5],m:x[4]*49+x[5],src:'excel'}));store.set('gt_ledger',ledger)}
const ck=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const F={per:'tout',jour:'2026-01-11',mois:'2026-01',annee:'2026',liv:'Tous',type:'Tous',cli:''};
function balances(){const B=new Map();for(const e of ledger){const k=ck(e.client);if(!k)continue;let b=B.get(k);if(!b){b={k,name:e.client,a:0,r:0,last:'',livs:new Set()};B.set(k,b)}if(e.k==='accordé')b.a+=e.m;else b.r+=e.m;if(e.date>b.last)b.last=e.date;if(e.livreur)b.livs.add(e.livreur)}return B}
function soldeHint(name){const k=ck(name);if(!k)return'';const b=balances().get(k);if(!b)return' · '+tr('nouveau');const sb=b.a-b.r;return sb>0.009?' · '+tr('doit')+' '+fm(sb):' · '+tr('regle')}
function syncLedger(t){ledger=ledger.filter(x=>x.tid!==t.id);t.credits.forEach((c,i)=>{if(!String(c.cl).trim()&&!num(c.q)&&!num(c.dh))return;ledger.push({id:t.id+'-'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,k:c.k,client:String(c.cl).trim()||'—',q:num(c.q),ty:c.ty===undefined||c.ty===''?2:+c.ty,dh:num(c.dh),m:num(c.q)*tarifs.gaz[c.ty===undefined||c.ty===''?2:+c.ty]+num(c.dh),...(c.k==='recouvré'&&c.other&&c.pour?{pour:String(c.pour)}:{}),src:'tournee'})});(t.bt2||[]).forEach((x,i)=>{if(x.k!=='vente'||!x.cr)return;const r=btRow(x);if(r.reste<=0.001)return;ledger.push({id:t.id+'-vc'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,k:'accordé',client:r.cl||'—',cid:x.cid||'',q:0,ty:r.ty,dh:r.reste,m:r.reste,lib:'Vente '+r.q+' bouteille(s) à crédit',src:'tournee'})});store.set('gt_ledger',ledger);fillClients()}
function addCredit(e){const ty=e.ty===undefined||e.ty===''?2:+e.ty,q=num(e.q),dh=num(e.dh);if(!q&&!dh)return null;
 const x={id:'k'+Date.now()+Math.random().toString(36).slice(2,5),date:e.date||todayISO(),livreur:String(e.livreur||''),camion:'',k:'accordé',client:String(e.client||'').trim()||'—',cid:e.cid||'',q,ty,dh,m:q*num(tarifs.gaz[ty])+dh,lib:String(e.lib||''),src:e.src||'manuel'};
 ledger.push(x);store.set('gt_ledger',ledger);fillClients();refresh();return x}
function inPer(d){return F.per==='jour'?d===F.jour:F.per==='mois'?d.startsWith(F.mois):F.per==='annee'?d.startsWith(F.annee):true}
const perLabel=()=>F.per==='jour'?dfr(F.jour):F.per==='mois'?new Date(F.mois+'-01T12:00').toLocaleDateString(LANG==='ar'?'ar-MA':'fr-FR',{month:'long',year:'numeric'}):F.per==='annee'?tr('anneeL')+' '+F.annee:tr('toutePer');
function filtered(){const q=ck(F.cli);return ledger.filter(e=>inPer(e.date)&&(F.liv==='Tous'||e.livreur===F.liv)&&(F.type==='Tous'||e.k===F.type)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}

/* ---------- Vides chez clients ---------- */
const VSEED=[["2026-09-12","Redouane","Youssef Kennoune",30],["2026-09-12","Redouane","Lemqadem Kennoune",20],["2026-09-19","Redouane","Bennani Boubker",160],["2026-09-21","Redouane","Hicham Ouled Tayeb",43],["2026-09-21","Redouane","Lhaj Houssin",10],["2026-09-25","Redouane","Ali Ouarfa",70],["2026-09-25","Redouane","Abdellah Jerrah",30],["2026-09-25","Redouane","Aziz Masoudi",20],["2026-09-30","Redouane","Laatari",25],["2026-10-05","Redouane","Lmaati",10],["2026-10-06","Redouane","Berqoq",105],["2026-10-11","Redouane","Haider Ahmed",23],["2026-10-11","Redouane","Abou Eloula",45],["2026-10-11","Redouane","Boulakhrit Miloud",25],["2026-10-11","Redouane","Lahssen Meziani",40],["2026-10-11","Redouane","Lemqadmi Driss",24],["2026-10-11","Redouane","Younnes Rifi",47],["2026-10-11","Redouane","Kazzou Med",28],["2026-10-11","Redouane","Aziz Boulaalam",18],["2026-10-11","Redouane","Sefrioui Moulay Ali",18],["2026-10-11","Redouane","Lahssen(200)",10],["2026-10-21","Redouane","Jawad Ghouddan",10],["2026-10-21","Redouane","Ali Bennacer",30],["2026-10-21","Redouane","Abdelali Dayet Yefrah",25],["2026-10-21","Redouane","Hafid Tazi",32],["2026-10-21","Redouane","Azeroil",15],["2026-09-13","Jamai","Abdellah Berrada",14],["2026-09-13","Jamai","Nadia Ayachi",111],["2026-09-13","Jamai","Abderrahmane Ain Chgag",3],["2026-10-11","Jamai","Abdelaziz Golf Lbab",18],["2026-10-11","Jamai","Adil Aharhar",25],["2026-10-11","Jamai","Boubker",62],["2026-10-02","Chater","Maati Anfif",20],["2026-10-02","Chater","Smail Anfif",15],["2026-10-02","Chater","Hassan Lazaar",33],["2026-10-02","Chater","Lahboub Weld Said",31],["2026-10-02","Chater","Abdelhaq Anfif",50],["2026-10-02","Chater","Youssef Lahsini",10],["2026-10-02","Chater","Med Lahsini",40],["2026-10-02","Chater","Youssef Lahsini Lhaj",7],["2026-09-30","Chater","Amaador Houssin",93],["2026-09-30","Chater","Med Adghagh",65],["2026-09-30","Chater","Abderrahmane Adghagh",43],["2026-09-30","Chater","Aziz Adghagh",32],["2026-09-16","Nhili","Areddad Moustapha",66],["2026-09-16","Nhili","Med Ahnouche",43],["2026-09-16","Nhili","Khaled Ismail",34],["2026-09-16","Nhili","Adnan Khaled",20],["2026-09-16","Nhili","Med Janne",30],["2026-09-16","Nhili","Lahssen Meziani",43],["2026-09-16","Nhili","Said Areddad",20],["2026-09-16","Nhili","Houssin Belghouch",24],["2026-09-30","Nhili","Moul Lbarqoq Ain Chifa",70],["2026-10-02","Nhili","Hamid Aatar",40],["2026-10-02","Nhili","Med Bisan",8],["2026-10-02","Nhili","Lafqih Amdoul Hassan",32],["2026-10-14","Nhili","Lahssen Areddad",36],["2026-10-14","Nhili","Said Areddad",47],["2026-10-14","Nhili","Khaled Ahnouch",76],["2026-10-14","Nhili","Smail Khaled",33],["2026-10-14","Nhili","Moustapha Aatar",66],["2026-10-14","Nhili","Hakim Janne",57]];
const VK=['laisse','pleine','recup'],VKL={laisse:'vkL',pleine:'vkP',recup:'vkR'},VTY=[0,1,2,3];
let vides=store.get('gt_vides',null);
if(!vides){vides=VSEED.map((x,i)=>({id:'v'+i,date:x[0],livreur:x[1],camion:'',k:'laisse',client:x[2],ty:2,q:x[3],src:'excel'}));store.set('gt_vides',vides)}
const VF={per:'tout',jour:'2026-10-11',mois:'2026-10',annee:'2026',liv:'Tous',k:'Tous',ty:'Tous',cli:''};
const inP=(d,P)=>P.per==='jour'?d===P.jour:P.per==='mois'?String(d).startsWith(P.mois):P.per==='annee'?String(d).startsWith(P.annee):true;
const perLab=(P,l)=>P.per==='jour'?dfr(P.jour):P.per==='mois'?new Date(P.mois+'-01T12:00').toLocaleDateString((l||LANG)==='ar'?'ar-MA':'fr-FR',{month:'long',year:'numeric'}):P.per==='annee'?tr('anneeL',l)+' '+P.annee:tr('toutePer',l);
const vSign=k=>k==='recup'?-1:1;
function vBal(){const B=new Map();for(const e of vides){const k=ck(e.client);if(!k)continue;let b=B.get(k);if(!b){b={k,name:e.client,t:[0,0,0,0],out:0,ret:0,last:'',livs:new Set()};B.set(k,b)}b.t[e.ty]+=vSign(e.k)*e.q;if(e.k==='recup')b.ret+=e.q;else b.out+=e.q;if(e.date>b.last)b.last=e.date;if(e.livreur)b.livs.add(e.livreur)}B.forEach(b=>b.tot=b.t.reduce((a,x)=>a+x,0));return B}
function vHint(name){const b=vBal().get(ck(name));if(!b)return'';return b.tot>0?' · '+tr('chez')+' '+b.tot:''}
function syncVides(t){vides=vides.filter(x=>x.tid!==t.id);(t.vides||[]).forEach((v,i)=>{if(!String(v.cl).trim()||!num(v.q))return;vides.push({id:t.id+'-v'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,k:v.k,client:String(v.cl).trim(),ty:+v.ty,q:num(v.q),src:'tournee'})});store.set('gt_vides',vides)}
function vAlloc(){const by=new Map();vides.forEach(e=>{const k=ck(e.client)+'|'+e.ty;(by.get(k)||by.set(k,[]).get(k)).push(e)});const A={};
 by.forEach(list=>{list.sort((a,b)=>a.date.localeCompare(b.date)||(a.k==='recup'?1:0)-(b.k==='recup'?1:0));const q=[];
  list.forEach(e=>{if(e.k!=='recup'){const o={ret:0,reste:e.q,le:''};A[e.id]=o;q.push(o)}else{let m=e.q;for(const o of q){if(m<=0)break;if(o.reste<=0)continue;const p=Math.min(o.reste,m);o.reste-=p;o.ret+=p;m-=p;if(o.reste<=0)o.le=e.date}}})});
 return A}
function vFiltered(){const q=ck(VF.cli);return vides.filter(e=>inP(e.date,VF)&&(VF.liv==='Tous'||e.livreur===VF.liv)&&(VF.k==='Tous'||e.k===VF.k)&&(VF.ty==='Tous'||e.ty===+VF.ty)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}
function allClientNames(){const m=new Map();balances().forEach(b=>m.set(b.k,b.name));vBal().forEach(b=>{if(!m.has(b.k))m.set(b.k,b.name)});return [...m.values()].sort((a,b)=>a.localeCompare(b))}
const livList=()=>[...new Set(LIVREURS.slice(1).concat(ledger.map(e=>e.livreur),vides.map(e=>e.livreur)).filter(Boolean))];

/* ---------- Bouteilles étrangères ---------- */
const BRANDS=['Tissir Gaz','Fleur Gaz','Ziz Gaz','Total Gaz','Buta Gaz','Buta Frique','Autre'],ESZ=['12 kg','6 kg','3 kg'];
const brL=(b,l)=>b===6?((l||LANG)==='ar'?'أخرى':'Autre'):BRANDS[b];
const szL=(s,l)=>(l||LANG)==='ar'?ESZ[s].replace('kg','كغ'):ESZ[s];
const EK=['entree','sortie','avance','collecte','inventaire'],EKL={entree:'eEntS',sortie:'eSorS',avance:'eAvS',collecte:'eColS',inventaire:'eInvS',regl:'eRegS'};
const ESEED={"E":[["","p1","avance",0,0,0,0,-7136],["2025-01-12","p1","entree",0,1,31],["2025-01-12","p1","entree",0,2,30],["2025-01-13","p1","sortie",1,0,8,35],["2025-01-13","p1","sortie",1,1,14,17],["2025-01-21","p1","sortie",1,0,2,35],["2025-01-21","p1","sortie",1,1,12,17],["2025-01-21","p1","sortie",5,0,11,25],["2025-01-29","p1","entree",0,0,15],["2025-01-29","p1","entree",0,2,7],["2025-02-07","p1","entree",0,2,13],["2025-02-20","p1","entree",0,0,43],["2025-02-20","p1","sortie",1,0,3,35],["2025-02-20","p1","sortie",1,1,9,17],["2025-02-20","p1","sortie",2,0,348,28],["2025-02-26","p1","entree",0,0,35],["2025-02-26","p1","sortie",5,0,9,25],["2025-03-18","p1","entree",0,0,35],["2025-03-18","p1","entree",0,1,8],["2025-03-18","p1","entree",0,2,30],["2025-03-22","p1","sortie",1,1,4,17],["2025-03-22","p1","sortie",1,2,167,0],["2025-04-10","p1","entree",0,0,37],["2025-04-10","p1","entree",0,1,3],["2025-04-10","p1","entree",0,2,16],["2025-04-10","p1","sortie",1,0,9,35],["2025-04-10","p1","sortie",1,1,5,17],["2025-04-10","p1","sortie",5,0,3,25],["2025-04-10","p1","sortie",5,1,15,10],["2025-04-14","p1","entree",0,0,18],["2025-04-16","p1","entree",0,2,42],["2025-04-16","p1","sortie",2,2,108,0],["2025-05-13","p1","entree",0,0,13],["2025-05-13","p1","entree",0,1,12],["2025-05-13","p1","entree",0,2,64],["2025-05-13","p1","sortie",1,1,4,17],["2025-05-27","p1","entree",0,0,12],["2025-05-27","p1","entree",0,1,6],["2025-05-27","p1","entree",0,2,12],["2025-06-10","p1","entree",0,0,22],["2025-06-14","p1","entree",0,0,9],["2025-06-14","p1","sortie",1,0,63,35],["2025-06-14","p1","sortie",4,0,7,20],["2025-06-14","p1","avance",0,0,0,0,-2500],["2025-06-22","p1","sortie",1,0,50,35],["2025-06-22","p1","sortie",1,1,108,17],["2025-06-22","p1","avance",0,0,0,0,-5200],["2025-07-04","p1","sortie",1,0,45,35],["2025-07-04","p1","sortie",1,1,8,17],["2025-08-26","p1","entree",0,0,78],["2025-09-13","p1","entree",0,0,43],["2025-09-18","p1","entree",0,0,16],["2025-10-21","p1","entree",0,1,67],["2025-10-21","p1","avance",0,0,0,0,4000],["2025-11-15","p1","entree",0,0,63],["2025-11-15","p1","sortie",2,0,35,28],["2025-11-22","p1","entree",0,0,9],["2025-11-22","p1","entree",0,1,6],["2025-11-22","p1","entree",0,2,8],["2025-12-08","p1","entree",0,0,14],["2025-12-08","p1","entree",0,2,39],["2025-12-08","p1","sortie",2,0,10,28],["2025-12-08","p1","sortie",2,2,126,0],["2026-01-07","p1","entree",0,0,35],["2026-01-07","p1","entree",0,2,24],["2026-01-17","p1","entree",0,1,40],["2026-01-31","p1","entree",0,0,76],["2026-01-31","p1","entree",0,1,41],["2026-01-31","p1","entree",0,2,84],["2026-01-31","p1","avance",0,0,0,0,2000],["2026-03-14","p1","sortie",5,2,34,0],["2026-03-28","p1","sortie",1,0,13,35],["2026-04-14","p1","avance",0,0,0,0,5000],["2026-05-08","p1","sortie",2,0,29,28],["2026-05-08","p1","sortie",2,1,7,10],["2026-05-08","p1","avance",0,0,0,0,2000],["2026-07-20","p1","entree",0,0,140],["2026-07-20","p1","avance",0,0,0,0,4000],["2026-07-27","p1","entree",0,2,73],["2026-07-27","p1","sortie",3,2,39,0],["2026-09-30","p1","entree",0,0,25],["2026-10-10","p1","avance",0,0,0,0,130],["2026-10-22","p1","avance",0,0,0,0,7000],["","p1","entree",0,0,174],["","p1","sortie",4,0,174,20],["2026-11-10","p1","entree",0,0,26],["2026-11-10","p1","sortie",4,0,70,20],["2026-11-10","p1","avance",0,0,0,0,4880],["","p2","entree",0,0,10],["","p2","entree",0,1,2],["","p2","sortie",1,0,4,30],["","p2","sortie",1,1,2,14],["","p2","sortie",3,0,7,20],["","p2","avance",0,0,0,0,1350],["","p2","entree",0,0,11],["","p2","entree",0,1,1],["","p2","sortie",1,0,2,30],["","p2","sortie",1,1,2,14],["","p2","sortie",3,0,9,20],["","p2","avance",0,0,0,0,500],["","p2","entree",0,0,11],["","p2","sortie",1,0,5,30],["","p2","sortie",1,1,1,14],["","p2","sortie",3,0,12,20],["","p2","avance",0,0,0,0,300],["","p2","entree",0,0,5],["","p2","sortie",1,0,11,30],["","p2","sortie",3,0,7,20],["","p2","avance",0,0,0,0,200],["","p2","entree",0,0,13],["","p2","sortie",1,0,4,30],["","p2","sortie",3,0,7,20],["","p2","avance",0,0,0,0,600],["","p2","entree",0,0,12],["","p2","sortie",1,0,11,30],["","p2","sortie",3,0,10,20],["","p2","avance",0,0,0,0,100],["","p2","entree",0,0,12],["","p2","sortie",1,0,1,30],["","p2","sortie",3,0,3,20],["","p2","avance",0,0,0,0,500],["","p2","entree",0,0,10],["","p2","sortie",1,0,8,30],["","p2","sortie",3,0,4,20],["","p2","avance",0,0,0,0,1000],["","p2","entree",0,0,11],["","p2","sortie",1,0,11,30],["","p2","sortie",3,0,8,20],["","p2","avance",0,0,0,0,1000],["","p2","entree",0,0,10],["","p2","sortie",1,0,7,30],["","p2","sortie",3,0,12,20],["","p2","avance",0,0,0,0,500],["","p2","entree",0,0,7],["","p2","sortie",1,0,7,30],["","p2","avance",0,0,0,0,600],["","p2","entree",0,0,9],["","p2","sortie",1,0,11,30],["","p2","avance",0,0,0,0,500],["","p2","entree",0,0,11],["","p2","sortie",1,0,11,30],["","p2","entree",0,0,12],["","p2","sortie",1,0,11,30],["","p2","entree",0,0,18],["","p2","sortie",1,0,11,30],["","p2","entree",0,0,11],["","p2","sortie",1,0,11,30],["","p2","entree",0,0,12],["","p2","entree",0,0,11],["","p2","entree",0,0,7],["","p2","sortie",1,0,7,30],["","p2","sortie",3,0,3,20],["2026-02-26","p2","entree",0,0,11],["2026-02-26","p2","sortie",1,0,5,30],["2026-02-26","p2","sortie",3,0,6,20],["2026-03-08","p2","entree",0,0,11],["2026-03-08","p2","sortie",1,0,11,30],["2026-03-11","p2","entree",0,0,10],["2026-03-11","p2","sortie",1,0,4,30],["2026-03-11","p2","sortie",3,0,7,20],["2026-03-14","p2","entree",0,0,6],["2026-03-14","p2","sortie",1,0,11,30],["2026-03-26","p2","entree",0,0,11],["2026-03-26","p2","sortie",1,0,11,30],["2026-03-30","p2","entree",0,0,4],["2026-03-30","p2","entree",0,1,1],["2026-03-30","p2","entree",0,2,1],["2026-03-30","p2","sortie",1,0,3,30],["2026-03-30","p2","sortie",1,1,5,14],["2026-03-30","p2","sortie",1,2,1,7],["2026-03-30","p2","sortie",3,0,1,20],["2026-03-30","p2","avance",0,0,0,0,1100],["2026-04-01","p2","entree",0,0,6],["2026-04-01","p2","sortie",1,0,5,30],["2026-04-01","p2","sortie",3,0,4,20],["2026-04-01","p2","avance",0,0,0,0,100],["2026-04-04","p2","entree",0,0,8],["2026-04-04","p2","sortie",1,0,11,30],["2026-04-04","p2","avance",0,0,0,0,600],["2026-04-09","p2","entree",0,0,10],["2026-04-09","p2","sortie",1,0,6,30],["2026-04-09","p2","sortie",3,0,6,20],["2026-04-14","p2","entree",0,0,11],["2026-04-14","p2","sortie",1,0,9,30],["2026-04-14","p2","sortie",3,0,2,20],["2026-04-14","p2","avance",0,0,0,0,500],["2026-04-29","p2","entree",0,0,8],["2026-04-29","p2","sortie",1,0,11,30],["2026-04-29","p2","avance",0,0,0,0,500],["2026-05-17","p2","entree",0,0,12],["2026-05-17","p2","entree",0,1,2],["2026-05-17","p2","sortie",1,0,12,30],["2026-05-17","p2","sortie",1,1,2,14],["2026-05-25","p2","entree",0,0,6],["2026-05-25","p2","entree",0,1,1],["2026-05-25","p2","sortie",1,0,15,30],["2026-05-25","p2","sortie",1,1,1,14],["","p2","entree",0,0,9],["","p2","sortie",1,0,11,30],["2026-06-01","p2","entree",0,0,2],["2026-06-01","p2","sortie",1,0,11,30],["2026-06-17","p2","entree",0,0,14],["2026-06-17","p2","sortie",1,0,14,30],["2026-07-03","p2","entree",0,0,11],["2026-07-03","p2","entree",0,1,2],["2026-07-03","p2","sortie",1,0,11,30],["2026-07-03","p2","sortie",1,1,2,14],["2026-08-01","p2","entree",0,0,11],["2026-08-01","p2","sortie",1,0,7,30],["2026-08-01","p2","sortie",3,0,4,20],["2026-08-01","p2","avance",0,0,0,0,1537],["2026-08-29","p2","entree",0,0,14],["2026-08-29","p2","sortie",1,0,14,30],["2026-08-29","p2","avance",0,0,0,0,850],["","p2","avance",0,0,0,0,1000],["","p3","entree",6,1,38],["","p3","sortie",6,1,86,0]],"P":{"p1":{"1|0":35,"1|1":17,"2|0":28,"2|1":10,"4|0":20,"5|0":25,"5|1":10},"p2":{"1|0":30,"1|1":14,"1|2":7,"3|0":20}}};
let partners=store.get('gt_partners',null);
if(!partners){partners=[{id:'p1',name:'Omar',prix:ESEED.P.p1},{id:'p2',name:'Abdelhadi',prix:ESEED.P.p2},{id:'p3',name:'Nordin',prix:{}}];store.set('gt_partners',partners)}
let etr=store.get('gt_etr',null);
if(!etr){etr=ESEED.E.map((x,i)=>x[2]==='avance'?{id:'e'+i,date:x[0],part:x[1],k:'avance',m:x[7],src:'excel'}:{id:'e'+i,date:x[0],part:x[1],k:x[2],br:x[3],sz:x[4],q:x[5],prix:x[2]==='sortie'?(x[6]||0):0,src:'excel'});store.set('gt_etr',etr)}
const EF={per:'tout',jour:'2026-11-10',mois:'2026-11',annee:'2026',part:'p1'};
const pName=id=>(partners.find(p=>p.id===id)||{}).name||'—';
const pPrix=(pid,br,sz)=>num(((partners.find(p=>p.id===pid)||{}).prix||{})[br+'|'+sz]);
/* Compte d'un partenaire.
   Bouteilles (par taille) : + étrangères qu'on lui donne en échange − nos bouteilles qu'il nous apporte − bouteilles réglées en argent
     → solde > 0 : il nous doit des bouteilles ; < 0 : nous lui devons des bouteilles.
   Argent : + étrangères vendues + bouteilles réglées en argent − frais d'échange (c'est NOUS qui le payons pour chaque étrangère qu'il prend)
            − ce qu'il nous paie + ce que nous lui payons
     → solde > 0 : il nous doit de l'argent ; < 0 : nous lui devons de l'argent. */
const eIsVente=e=>e.k==='sortie'&&e.regl==='arg';
/* argent versé AU partenaire : saisie « nous lui payons » (dir nous, montant négatif) ou avances de l'Excel (montant = ce que nous lui avons payé ; négatif = ancien solde dû) */
const eNous=e=>e.k==='avance'&&(e.dir==='nous'||e.src==='excel');
const eNousAmt=e=>e.src==='excel'?num(e.m):-num(e.m);
function eEffect(e){const b=[0,0,0];let m=0;
 if(e.k==='entree')b[e.sz]-=e.q;
 else if(e.k==='sortie'){if(eIsVente(e))m+=e.q*num(e.prix);else{b[e.sz]+=e.q;m-=e.q*num(e.prix)}}
 else if(e.k==='regl'){b[e.sz]-=e.q;m+=e.q*num(e.prix)}
 else if(e.k==='avance'){if(eNous(e))m+=eNousAmt(e);else m-=num(e.m)}
 return{b,m}}
function pAcc(pid,P){
 const R={ent:[0,0,0],sor:[0,0,0],ven:[0,0,0],reg:[0,0,0],bal:[0,0,0],mont:0,av:0,paye:0,reste:0,by:new Map(),rows:[],open:{b:[0,0,0],m:0}};
 const KR={entree:0,sortie:1,regl:2,avance:3},grp=e=>String(e.op||e.id).replace(/[a-z]\d*$/,'');
 const L=etr.filter(e=>e.part===pid).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.op&&b.op?(grp(a).localeCompare(grp(b))||((KR[a.k]??9)-(KR[b.k]??9))):0)||String(a.id).localeCompare(String(b.id)));
 const run={b:[0,0,0],m:0};
 L.forEach(e=>{const x=eEffect(e);
  if(P&&P.per!=='tout'&&!inP(e.date,P)&&(!e.date||String(e.date)<perStart(P))){run.b=run.b.map((v,i)=>v+x.b[i]);run.m+=x.m;R.open={b:run.b.slice(),m:run.m};return}
  run.b=run.b.map((v,i)=>v+x.b[i]);run.m+=x.m;
  if(P&&!inP(e.date,P))return;
  R.rows.push({...e,eb:x.b,em:x.m,rb:run.b.slice(),rm:run.m});
  if(e.k==='entree')R.ent[e.sz]+=e.q;
  else if(e.k==='sortie'){if(eIsVente(e))R.ven[e.sz]+=e.q;else R.sor[e.sz]+=e.q;const m=e.q*num(e.prix);R.mont+=m;const k=e.br+'|'+e.sz+'|'+(eIsVente(e)?'v':'e');const o=R.by.get(k)||{br:e.br,sz:e.sz,vente:eIsVente(e),q:0,m:0,prix:new Set()};o.q+=e.q;o.m+=m;o.prix.add(num(e.prix));R.by.set(k,o)}
  else if(e.k==='regl'){R.reg[e.sz]+=e.q;R.mont+=e.q*num(e.prix)}
  else if(e.k==='avance'){if(eNous(e))R.paye+=eNousAmt(e);else R.av+=num(e.m)}});
 R.bal=run.b.slice();R.reste=run.m;R.balP=R.sor.map((v,i)=>v-R.ent[i]-R.reg[i]);R.resteP=R.rows.reduce((a,x)=>a+x.em,0);
 R.rows.reverse();return R}
function perStart(P){return P.per==='mois'?P.mois+'-01':P.per==='annee'?String(P.annee)+'-01-01':P.per==='jour'?P.jour:''}
/* une visite du partenaire : nos bouteilles reçues, étrangères données, argent reçu ou payé */
function addEtrOp(o){const op='op'+Date.now(),d=o.date||todayISO(),base={part:o.part,date:d,op,src:'manuel',note:String(o.note||'').trim()};let n=0;
 (o.recu||[]).forEach((q,sz)=>{q=num(q);if(q>0){etr.push({...base,id:op+'r'+sz,k:'entree',br:0,sz,q});n++}});
 (o.lignes||[]).forEach((l,i)=>{const q=num(l.q);if(q>0){etr.push({...base,id:op+'s'+i,k:'sortie',br:+l.br,sz:+l.sz,q,prix:num(l.prix),regl:o.regl==='arg'?'arg':'bout'});n++}});
 if(num(o.paye)>0){etr.push({...base,id:op+'a',k:'avance',m:num(o.paye)});n++}
 if(num(o.nousPayons)>0){etr.push({...base,id:op+'n',k:'avance',m:-num(o.nousPayons),dir:'nous'});n++}
 (o.regls||[]).forEach((r,i)=>{const q=num(r.q);if(q){etr.push({...base,id:op+'g'+i,k:'regl',br:0,sz:+r.sz,q,prix:num(r.prix)});n++}});
 if(n){store.set('gt_etr',etr);refresh()}return n}
const eOpsVi=()=>{const v=[0,0,0,0,0];etr.forEach(e=>{if(e.k==='entree'&&e.src!=='excel')v[ETY[e.sz]]+=e.q});return v};
function eStock(P){
 const S=new Map(),g=(br,sz)=>{const k=br+'|'+sz;let o=S.get(k);if(!o){o={br,sz,rec:0,don:0,inv:0,stock:0,recP:0,donP:0};S.set(k,o)}return o};
 /* même règle que le stock : on part du dernier inventaire compté (marque + taille), puis mouvements datés à partir de ce jour */
 const AN=new Map();etr.filter(e=>e.k==='inventaire'&&e.br>0).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.id).localeCompare(String(b.id))).forEach(e=>AN.set(e.br+'|'+e.sz,{d:e.date,c:num(e.compte!=null?e.compte:e.q)}));
 etr.forEach(e=>{if(!['collecte','sortie','inventaire'].includes(e.k)||!(e.br>0))return;const o=g(e.br,e.sz),inp=!P||inP(e.date,P),a=AN.get(e.br+'|'+e.sz),ok=!a||String(e.date)>=a.d;
  if(e.k==='collecte'){if(ok)o.rec+=e.q;if(inp)o.recP+=e.q}else if(e.k==='sortie'){if(ok)o.don+=e.q;if(inp)o.donP+=e.q}});
 AN.forEach((a,k)=>{const[br,sz]=k.split('|').map(Number);g(br,sz).inv=a.c});
 S.forEach(o=>o.stock=o.rec+o.inv-o.don);
 return [...S.values()].sort((a,b)=>a.br-b.br||a.sz-b.sz)}
const stockOf=(br,sz)=>{const o=eStock().find(x=>x.br===br&&x.sz===sz);return o?o.stock:0};
function syncEtr(t){etr=etr.filter(x=>x.tid!==t.id);(t.etr||[]).forEach((x,i)=>{if(!num(x.q))return;etr.push({id:t.id+'-e'+i,tid:t.id,date:t.date,part:'',k:'collecte',br:+x.br,sz:+x.sz,q:num(x.q),m:num(x.m),livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,src:'tournee'})});store.set('gt_etr',etr)}
function eRent(P,pid){const M=new Map();etr.forEach(e=>{if(e.k!=='collecte'||(P&&!inP(e.date,P)))return;const k=e.br+'|'+e.sz;const o=M.get(k)||{br:e.br,sz:e.sz,q:0,m:0};o.q+=e.q;o.m+=num(e.m);M.set(k,o)});
 return [...M.values()].sort((a,b)=>a.br-b.br||a.sz-b.sz).map(o=>{const pu=pPrix(pid,o.br,o.sz);return{...o,pu,cout:o.q*pu,gain:o.m-o.q*pu,moy:o.q?o.m/o.q:0}})}

/* ---------- Fer9 (suppléments de prix) ---------- */
let fer9s=store.get('gt_fer9',[]);
const FF={per:'tout',jour:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),annee:String(new Date().getFullYear()),liv:'Tous',cli:''};
function syncFer9(t){fer9s=fer9s.filter(x=>x.tid!==t.id);(t.fer9||[]).forEach((x,i)=>{const m=f9m(x);if(!m)return;fer9s.push({id:t.id+'-f'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,client:String(x.cl||'').trim()||'—',motif:String(x.mo||'').trim(),m})});store.set('gt_fer9',fer9s)}
function f9Filtered(P){P=P||FF;const q=ck(P.cli);return fer9s.filter(e=>inP(e.date,P)&&(P.liv==='Tous'||!P.liv||e.livreur===P.liv)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}
function f9Group(rows,key){const M=new Map();rows.forEach(e=>{const k=key(e);const o=M.get(k)||{k,n:0,q:0,m:0,last:'',motifs:new Set()};o.n++;o.m+=e.m;if(e.date>o.last)o.last=e.date;if(e.motif)o.motifs.add(e.motif);M.set(k,o)});return [...M.values()].sort((a,b)=>b.m-a.m)}

/* ---------- L3amer (bouteille vendue avec son emballage) ---------- */
let amers=store.get('gt_amer',[]);
const AF={per:'tout',jour:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),annee:String(new Date().getFullYear()),liv:'Tous',cli:'',ty:'Tous'};
function syncAmer(t){amers=amers.filter(x=>x.tid!==t.id);(t.amer||[]).forEach((x,i)=>{const q=num(x.q),pu=num(x.pu);if(!q||!pu)return;const g=tarifs.gaz[+x.ty]||0;amers.push({id:t.id+'-a'+i,tid:t.id,date:t.date,livreur:t.livreur==='—'?'':t.livreur,camion:t.camion,client:String(x.cl||'').trim()||'—',ty:+x.ty,q,pu,m:q*pu,gaz:q*g,emb:q*pu-q*g})});store.set('gt_amer',amers)}
function amFiltered(P){P=P||AF;const q=ck(P.cli);return amers.filter(e=>inP(e.date,P)&&(!P.liv||P.liv==='Tous'||e.livreur===P.liv)&&(!P.ty||P.ty==='Tous'||e.ty===+P.ty)&&(!q||ck(e.client).includes(q))).sort((a,b)=>b.date.localeCompare(a.date))}
function amGroup(rows,key){const M=new Map();rows.forEach(e=>{const k=key(e);const o=M.get(k)||{k,n:0,q:0,m:0,emb:0,last:''};o.n++;o.q+=e.q;o.m+=e.m;o.emb+=e.emb;if(e.date>o.last)o.last=e.date;M.set(k,o)});return [...M.values()].sort((a,b)=>b.m-a.m)}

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

/* ---------- Dépôt (comptoir) : ventes, achats et échanges faits au dépôt pendant la journée ---------- */
/* k : recharge  = le client donne un vide et prend une pleine      → pleines −q, vides +q, encaissé +montant
       complete  = bouteille pleine vendue avec son emballage      → pleines −q,           encaissé +montant
       achatVi   = le dépôt achète une bouteille vide (emballage)  → vides +q,             décaissé −montant
       achatPl   = le dépôt achète une bouteille pleine            → pleines +q,           décaissé −montant
       echange   = échange d'emballages : reçus o[] / donnés n[]   → vides +o −n,          encaissé +supplément */
let deps=store.get('gt_dep',[]);
const DEPK=['recharge','complete','achatVi','achatPl','echange'];
const DEP_MODES=['esp','chq','vir'];
const depDefPU=(k,ty)=>k==='recharge'?num(tarifs.gaz[ty]):k==='complete'?num(tarifs.gaz[ty])+num(tarifs.cons[ty]):k==='achatVi'?num(tarifs.cons[ty]):k==='achatPl'?num(tarifs.gaz[ty])+num(tarifs.cons[ty]):0;
function depEffect(e){const pl=z5(),vi=z5();let cash=0;const q=num(e.q),ty=+e.ty;
 if(e.k==='recharge'){pl[ty]-=q;vi[ty]+=q;cash=num(e.m)}
 else if(e.k==='complete'){pl[ty]-=q;cash=num(e.m)}
 else if(e.k==='achatVi'){vi[ty]+=q;cash=-num(e.m)}
 else if(e.k==='achatPl'){pl[ty]+=q;cash=-num(e.m)}
 else if(e.k==='echange'){(e.o||[]).forEach((v,i)=>vi[BS[i]]+=num(v));(e.n||[]).forEach((v,i)=>vi[BS[i]]-=num(v));cash=num(e.m)}
 return{pl,vi,cash}}
function addDep(e){const x={id:'d'+Date.now()+Math.random().toString(36).slice(2,5),date:e.date||todayISO(),heure:e.heure||new Date().toTimeString().slice(0,5),k:e.k,ty:+e.ty||0,q:num(e.q),pu:num(e.pu),m:num(e.m),o:(e.o||[]).map(num),n:(e.n||[]).map(num),client:String(e.client||'').trim(),cid:e.cid||'',mode:DEP_MODES.includes(e.mode)?e.mode:'esp',note:String(e.note||'').trim(),par:String(e.par||'').trim()};
 deps.push(x);store.set('gt_dep',deps);refresh();return x}
function delDep(id){deps=deps.filter(x=>x.id!==id);store.set('gt_dep',deps);refresh()}
const getDeps=()=>deps;
function depDetail(e){if(e.k==='echange'){const f=a=>(a||[]).map((v,i)=>num(v)?num(v)+' × '+typL(TYPES[BS[i]]):'').filter(Boolean).join(' + ')||'—';return f(e.o)+' → '+f(e.n)}return num(e.q)+' × '+typL(TYPES[+e.ty])+(e.pu?' · '+fm(e.pu):'')}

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

/* ---------- Charges : dépenses payées par la caisse du dépôt (mécanique, pièces, carburant, primes de voyage remorque…) ---------- */
let chgs=store.get('gt_chg',[]);
const CHG_CATS=['meca','pieces','carbu','primeRem','salaire','fournisseur','transport','autre'];
const primeRemDef=()=>num(tarifs.primeRem!==undefined?tarifs.primeRem:100);
const remNames=()=>[...new Set(stk.filter(e=>e.k==='rem'&&e.rem).map(e=>e.rem))].sort();
const chgVehicules=()=>['Dépôt',...CAMIONS,...remNames().filter(n=>!CAMIONS.includes(n))];
function addChg(e){const s=stById(e.sid);
 const x={id:'c'+Date.now()+Math.random().toString(36).slice(2,5),date:e.date||todayISO(),cat:CHG_CATS.includes(e.cat)?e.cat:'autre',veh:String(e.veh||'Dépôt'),sid:s?s.id:'',benef:s?s.nom:String(e.benef||'').trim(),lib:String(e.lib||'').trim(),m:num(e.m),mode:DEP_MODES.includes(e.mode)?e.mode:'esp',src:e.src||'manuel',rid:e.rid||'',photo:e.photo||''};
 chgs.push(x);store.set('gt_chg',chgs);refresh();return x}
function delChg(id){chgs=chgs.filter(x=>x.id!==id||x.src==='remorque'||x.src==='fournisseur'||x.src==='paie');store.set('gt_chg',chgs);refresh()}
const getChgs=()=>chgs;

/* paie : la sortie de caisse d'un salaire / d'une avance est gérée depuis la page Paie */
function setPaieChg(rid,e){chgs=chgs.filter(x=>!(x.src==='paie'&&x.rid===rid));if(e)return addChg({...e,src:'paie',rid});store.set('gt_chg',chgs);refresh();return null}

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

// QR code (mode octets, correction M, versions 1 à 10) — d'après l'algorithme de référence (ISO 18004).
// qrSvg(texte, taille) → <svg> prêt à mettre dans une feuille imprimée.
const QR_ECC_M={cw:[0,10,16,26,18,24,16,18,22,22,26],nb:[0,1,1,1,2,2,4,4,4,5,5]};
const QR_ALIGN=[[],[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
function qrRawModules(v){let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
function qrDataCw(v){return Math.floor(qrRawModules(v)/8)-QR_ECC_M.cw[v]*QR_ECC_M.nb[v]}
function qrRsDiv(deg){const r=new Array(deg).fill(0);r[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<r.length;j++){r[j]=qrMul(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=qrMul(root,2)}return r}
function qrMul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255}
function qrRsRem(data,div){const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=qrMul(c,f)})}return r}
function qrEncode(text){
 const bytes=[...new TextEncoder().encode(text)];
 let v=1;for(;v<=10;v++){if(4+8+(v>=10?8:0)+bytes.length*8<=qrDataCw(v)*8)break}if(v>10)throw new Error('QR trop long');
 const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
 put(4,4);put(bytes.length,v>=10?16:8);bytes.forEach(b=>put(b,8));
 const cap=qrDataCw(v)*8;put(0,Math.min(4,cap-bits.length));put(0,(8-bits.length%8)%8);
 for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)put(p,8);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
 // blocs + correction d'erreurs, puis entrelacement
 const nb=QR_ECC_M.nb[v],ecl=QR_ECC_M.cw[v],raw=Math.floor(qrRawModules(v)/8),nShort=nb-raw%nb,shortLen=Math.floor(raw/nb);
 const div=qrRsDiv(ecl),blocks=[];
 for(let i=0,k=0;i<nb;i++){const dat=data.slice(k,k+shortLen-ecl+(i<nShort?0:1));k+=dat.length;const ecc=qrRsRem(dat,div);if(i<nShort)dat.push(0);blocks.push(dat.concat(ecc))}
 const cw=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-ecl||j>=nShort)cw.push(b[i])});
 // matrice
 const size=v*4+17,M=[...Array(size)].map(()=>new Array(size).fill(false)),F=[...Array(size)].map(()=>new Array(size).fill(false));
 const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<size&&yy>=0&&yy<size)set(xx,yy,d!==2&&d!==4)}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 const al=QR_ALIGN[v];al.forEach((ax,i)=>al.forEach((ay,j)=>{if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
 const fmt=(mask)=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412;
  for(let i=0;i<=5;i++)set(8,i,((b>>>i)&1)!==0);set(8,7,((b>>>6)&1)!==0);set(8,8,((b>>>7)&1)!==0);set(7,8,((b>>>8)&1)!==0);
  for(let i=9;i<15;i++)set(14-i,8,((b>>>i)&1)!==0);for(let i=0;i<8;i++)set(size-1-i,8,((b>>>i)&1)!==0);for(let i=8;i<15;i++)set(8,size-15+i,((b>>>i)&1)!==0);set(8,size-8,true)};
 fmt(0);
 if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const bt=((b>>>i)&1)!==0,a=size-11+i%3,c=Math.floor(i/3);set(a,c,bt);set(c,a,bt)}}
 // données en zigzag
 let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<cw.length*8){M[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)!==0;i++}}}
 // masque : on garde celui qui pénalise le moins
 const maskFn=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 const apply=(m)=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&maskFn[m](x,y))M[y][x]=!M[y][x]};
 const penalty=()=>{let p=0;const line=(get)=>{for(let a=0;a<size;a++){let run=1;for(let b=1;b<size;b++){if(get(a,b)===get(a,b-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}};line((a,b)=>M[a][b]);line((a,b)=>M[b][a]);
  for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
  let dark=0;M.forEach(r=>r.forEach(c=>{if(c)dark++}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p};
 let best=0,bp=Infinity;for(let m=0;m<8;m++){apply(m);fmt(m);const p=penalty();if(p<bp){bp=p;best=m}apply(m)}
 apply(best);fmt(best);
 return M;
}
function qrSvg(text,px){const M=qrEncode(text),n=M.length,q=4;let d='';M.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+q} ${y+q}h1v1h-1z`}));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+2*q} ${n+2*q}" width="${px||80}" height="${px||80}" shape-rendering="crispEdges" style="display:block"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0B1220"/></svg>`}

/* ---------- Bon de tournée ---------- */
const COMPANY='GazToday · 23 Bloc 3 Biranzarane, Sefrou · IF 15235040 · TP 15314585 · ICE 001668913000020';
const dlP=Promise.resolve(LOCAL_DOWNLOADS);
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

export {I18N,LANG,tr,catL,TYPES,typL,CAMIONS,LIVREURS,CATS,DEF_TARIFS,$,esc,fm,num,dfr,N,store,tarifs,payLab,DEN,bilTot,depBVal,depVal,blank,example,journal,cur,f9m,BS,bVal,btRow,LEG,RLs,calc,RL,opts,SEED,ledger,ck,F,balances,soldeHint,syncLedger,addCredit,inPer,perLabel,filtered,VSEED,VK,VKL,VTY,vides,VF,inP,perLab,vSign,vBal,vHint,syncVides,vAlloc,vFiltered,allClientNames,livList,BRANDS,ESZ,brL,szL,EK,EKL,ESEED,partners,etr,EF,pName,pPrix,eIsVente,eNous,eNousAmt,eEffect,pAcc,perStart,addEtrOp,eOpsVi,eStock,stockOf,syncEtr,eRent,fer9s,FF,syncFer9,f9Filtered,f9Group,amers,AF,syncAmer,amFiltered,amGroup,bts,BF,BKL,syncBt,btFiltered,btDetail,btByLiv,btStock,GORD,todayISO,nextId,clients,staff,cliById,cliCode,cliResolve,CLI_ROWS,cliEntryLists,saveCliData,linkClients,cliCheckName,addClient,updateClient,mergeClients,cliSummary,cliHistory,ROLES,stById,stResolve,stByCamion,syncLivreurs,staffLists,saveStaffData,linkStaff,stCheckName,addStaff,renameEverywhere,updateStaff,mergeStaff,stSummary,cliMainLiv,applyPrefixes,fillClients,deps,DEPK,DEP_MODES,depDefPU,depEffect,addDep,delDep,getDeps,depDetail,DEF_ACH,pAch,stk,SS,SSL,T5,ETY,z5,tourStock,invAnchors,afterInv,stockAll,addInv,remTrips,chgs,CHG_CATS,primeRemDef,remNames,chgVehicules,addChg,delChg,getChgs,setPaieChg,fours,ffacs,fpays,FOUR_ACT,fById,fCheck,addFour,updFour,facTotals,facCalc,saveFac,delFac,savePay,delPay,fourAcc,getFours,getFfacs,getFpays,QR_ECC_M,QR_ALIGN,qrRawModules,qrDataCw,qrRsDiv,qrMul,qrRsRem,qrEncode,qrSvg,COMPANY,dlP,bonT,bonNo,qrBase,qrBox,soldeChart,bonHTML,loadJs,libs,showPrev,openBon,downloadBon,exportCsv,alloc,CP,cpSync,openCr,showCr,crHTML,downloadCr,pdfFromHTML,paperOpen,paperHead,ptab,ptr,pkp,psig,pfoot,dOr,openVd,saveVd,delVd,openEt,etToggle,saveEt,delEt,addPartner,RP,openRp,rpSync,rpHTML,downloadRp,vdHTML,etHTML,saveCsv,csvq,exportVCsv,exportECsv,f9HTML,exportFCsv,amHTML,exportACsv,openBt,btToggle,btInfo,saveBt,delBt,avHTML,stHTML,exportBCsv,SK,skRow,skVals,openSk,skInfo,saveSk,delRem,delInv,remSent,stkHTML,printNow,printBon,printCr,printRp,remApplyBL,remDeclApply,payRemPrime,refresh,toast,getLang,setLang,saveTarifs,savePartners,saveTour,checkTour,deleteTour,getClients,getStaff,getJournal,getLedger,getVides,getPartners,getEtr,getFer9,getAmers,getBts,getStk};
