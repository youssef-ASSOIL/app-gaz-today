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
