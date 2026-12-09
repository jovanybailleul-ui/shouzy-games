/* ==========================================================
   Shou'zy Games — données : ingrédients, aliments, recettes, savoirs
   Tous les textes pédagogiques sont ici, pour pouvoir les relire et
   les corriger sans toucher au code des jeux.
   ========================================================== */
(function (SZ) {
  'use strict';

  /* ---------- catalogue de tout ce qui s'affiche (id = nom du sprite) ----------
     g : groupe pour l'atelier (farine, oeufs, liquide, gras, sucre, levure, sel, fruit, arome, garniture, piege)
     n : apports pour l'assiette / « Sauve ton dessert » (fl = fruits&légumes, fe = féculents, pr = protéines, su = sucres, gr = graisses, fi = fibres) */
  const I = {
    farine:      { nom: 'Farine', emoji: '🌾', g: 'farine', role: 'La farine fait le « squelette » du gâteau : son gluten forme un filet qui retient les bulles.' },
    'farine-complete': { nom: 'Farine complète', emoji: '🌾', g: 'farine', role: 'Plus de fibres que la farine blanche : elle cale plus longtemps.' },
    avoine:      { nom: 'Flocons d\'avoine', emoji: '🥣', g: 'farine', role: 'Céréale complète riche en fibres, elle remplace une partie de la farine.' },
    sucre:       { nom: 'Sucre', emoji: '🍬', g: 'sucre', role: 'Il sucre, aide à dorer… mais trop de sucre, c\'est mauvais pour les dents et la santé.' },
    miel:        { nom: 'Miel', emoji: '🍯', g: 'sucre', role: 'Il sucre plus fort que le sucre : on en met moins. Ça reste du sucre !' },
    caramel:     { nom: 'Caramel', emoji: '🍮', g: 'sucre', role: 'Du sucre cuit qui a pris une belle couleur brune. Très sucré.' },
    sel:         { nom: 'Sel', emoji: '🧂', g: 'sel', role: 'Une pincée relève le goût… Attention, il ressemble au sucre !' },
    oeufs:       { nom: 'Œufs', emoji: '🥚', g: 'oeufs', role: 'La « colle » du gâteau : en cuisant, leurs protéines durcissent et tiennent tout.' },
    lait:        { nom: 'Lait', emoji: '🥛', g: 'liquide', role: 'Il mouille la farine pour faire une pâte lisse, et apporte du calcium.' },
    eau:         { nom: 'Eau', emoji: '💧', g: 'liquide', role: 'Elle mouille la pâte, sans goût ni gras.' },
    yaourt:      { nom: 'Yaourt', emoji: '🥛', g: 'liquide', role: 'Il rend le gâteau moelleux avec moins de beurre.' },
    beurre:      { nom: 'Beurre', emoji: '🧈', g: 'gras', role: 'Il donne du moelleux et du goût. Trop de beurre rend le gâteau lourd et gras.' },
    huile:       { nom: 'Huile', emoji: '🫒', g: 'gras', role: 'Une matière grasse liquide : un gâteau bien moelleux.' },
    levure:      { nom: 'Levure', emoji: '🫧', g: 'levure', role: 'Elle fabrique des bulles de gaz à la chaleur : la pâte gonfle comme un ballon.' },
    fraise:      { nom: 'Fraise', emoji: '🍓', g: 'fruit', role: 'Vitamine C, eau et un goût sucré naturel.' },
    myrtille:    { nom: 'Myrtilles', emoji: '🫐', g: 'fruit', role: 'Petites baies pleines de vitamines et d\'antioxydants.' },
    framboise:   { nom: 'Framboises', emoji: '🍇', g: 'fruit', role: 'Acidulées et riches en fibres.' },
    banane:      { nom: 'Banane', emoji: '🍌', g: 'fruit', sucrant: true, role: 'Bien mûre, elle sucre naturellement la pâte : on peut mettre moins de sucre !' },
    pomme:       { nom: 'Pomme', emoji: '🍎', g: 'fruit', role: 'Fibres et douceur. Cuite, elle devient fondante.' },
    citron:      { nom: 'Citron', emoji: '🍋', g: 'arome', role: 'Son zeste parfume, son jus est acide et plein de vitamine C.' },
    compote:     { nom: 'Compote', emoji: '🍏', g: 'liquide', sucrant: true, role: 'Elle remplace une partie du beurre ET du sucre : astuce de pâtissier healthy !' },
    vanille:     { nom: 'Vanille', emoji: '🌼', g: 'arome', role: 'Un arôme doux qui donne l\'impression que c\'est plus sucré.' },
    cannelle:    { nom: 'Cannelle', emoji: '🪵', g: 'arome', role: 'Une épice douce qui parfume sans sucrer.' },
    chocolat:    { nom: 'Chocolat', emoji: '🍫', g: 'garniture', role: 'Fondant et gourmand ; le chocolat noir contient moins de sucre que le chocolat au lait.' },
    noisettes:   { nom: 'Noisettes', emoji: '🌰', g: 'garniture', role: 'Bonnes graisses, croquant et goût grillé.' },
    creme:       { nom: 'Crème fouettée', emoji: '🍦', g: 'garniture', role: 'De la crème battue avec de l\'air : légère et mousseuse.' },
    confiture:   { nom: 'Confiture', emoji: '🍓', g: 'garniture', role: 'Des fruits cuits avec… beaucoup de sucre (souvent la moitié du pot !).' },
    carotte:     { nom: 'Carotte', emoji: '🥕', g: 'fruit', role: 'Oui, un légume dans un gâteau ! Râpée, elle rend le carrot cake moelleux.' },
    piment:      { nom: 'Piment', emoji: '🌶️', g: 'piege', role: 'Il pique très fort : c\'est pour les plats salés.' },
    poivre:      { nom: 'Poivre', emoji: '🫙', g: 'piege', role: 'Une épice des plats salés.' },
    cornichon:   { nom: 'Cornichon', emoji: '🥒', g: 'piege', role: 'Salé et vinaigré : rien à faire dans un gâteau !' },
    ketchup:     { nom: 'Ketchup', emoji: '🥫', g: 'piege', role: 'Sauce tomate sucrée et vinaigrée, pour les frites.' },
    /* nouveaux ingrédients (planche Tripo du 09/12) */
    cerise:      { nom: 'Cerises', emoji: '🍒', g: 'fruit', role: 'Juteuses et sucrées : de la vitamine C et des antioxydants.' },
    kiwi:        { nom: 'Kiwi', emoji: '🥝', g: 'fruit', role: 'Un des fruits les plus riches en vitamine C, et acidulé !' },
    mangue:      { nom: 'Mangue', emoji: '🥭', g: 'fruit', sucrant: true, role: 'Très parfumée et naturellement sucrée : on peut mettre moins de sucre.' },
    peche:       { nom: 'Pêche', emoji: '🍑', g: 'fruit', role: 'Fondante et douce, pleine d’eau et de vitamines.' },
    'fromage-blanc': { nom: 'Fromage blanc', emoji: '🥣', g: 'liquide', role: 'Il rend la pâte moelleuse avec peu de gras, et apporte des protéines.' },
    mascarpone:  { nom: 'Mascarpone', emoji: '🧀', g: 'gras', role: 'Un fromage très crémeux… et très gras : on en met un peu.' },
    'lait-amande': { nom: 'Lait d’amande', emoji: '🥛', g: 'liquide', role: 'Une boisson végétale, sans lactose, au petit goût d’amande.' },
    'citron-vert': { nom: 'Citron vert', emoji: '🍋', g: 'arome', role: 'Son zeste parfume très fort, sans sucre.' },
    cacao:       { nom: 'Cacao en poudre', emoji: '🍫', g: 'garniture', role: 'Le goût du chocolat, avec beaucoup moins de sucre et de gras que les tablettes.' },
    'noix-coco': { nom: 'Noix de coco', emoji: '🥥', g: 'garniture', role: 'Râpée, elle apporte du croquant et des fibres… mais elle est assez grasse.' },
    amandes:     { nom: 'Amandes', emoji: '🌰', g: 'garniture', role: 'Bonnes graisses, protéines et croquant.' },
    pepites:     { nom: 'Pépites de chocolat', emoji: '🍫', g: 'garniture', role: 'Elles fondent à moitié dans le four : la star des cookies.' },
    'sucre-glace': { nom: 'Sucre glace', emoji: '🍚', g: 'sucre', role: 'Du sucre en poudre très fine : pour décorer, il fond sur la langue.' },
    cassonade:   { nom: 'Cassonade', emoji: '🟫', g: 'sucre', role: 'Du sucre de canne roux : il a un goût de caramel, mais ça reste du sucre.' },
    'sirop-erable': { nom: 'Sirop d’érable', emoji: '🍁', g: 'sucre', role: 'La sève sucrée de l’érable : délicieux, mais c’est du sucre !' },
    gingembre:   { nom: 'Gingembre', emoji: '🫚', g: 'arome', role: 'Une racine qui pique un peu et réchauffe : quelques pincées suffisent.' },

    /* pâtisseries */
    'gateau-fruits': { nom: 'Gâteau aux fruits', emoji: '🎂' },
    fraisier:    { nom: 'Fraisier', emoji: '🍰' },
    cupcake:     { nom: 'Cupcake', emoji: '🧁' },
    macaron:     { nom: 'Macaron', emoji: '🍥' },
    'donut-choco': { nom: 'Donut chocolat', emoji: '🍩' },
    'donut-rose': { nom: 'Donut rose', emoji: '🍩' },
    cookie:      { nom: 'Cookie', emoji: '🍪' },
    chou:        { nom: 'Chou à la crème', emoji: '🥮' },
    'part-gateau': { nom: 'Part de gâteau', emoji: '🍰' },
    muffin:      { nom: 'Muffin myrtille', emoji: '🧁' },
    brownie:     { nom: 'Brownie', emoji: '🟫' },
    'tarte-pommes': { nom: 'Tarte aux pommes', emoji: '🥧' },
    'tarte-citron': { nom: 'Tarte au citron', emoji: '🥧' },
    crepes:      { nom: 'Crêpes', emoji: '🥞' },
    madeleines:  { nom: 'Madeleines', emoji: '🐚' },
    'banana-bread': { nom: 'Banana bread', emoji: '🍞' },

    /* ratés */
    'rate-brule': { nom: 'Gâteau brûlé', emoji: '🔥' },
    'rate-plat': { nom: 'Gâteau tout plat', emoji: '🫓' },
    'rate-cru': { nom: 'Gâteau pas cuit', emoji: '🫠' },
    'rate-deborde': { nom: 'Gâteau qui déborde', emoji: '🌋' },
    'rate-friable': { nom: 'Gâteau en miettes', emoji: '🍪' },
    'rate-omelette': { nom: 'Gâteau caoutchouc', emoji: '🍳' },
    'rate-gras': { nom: 'Gâteau gras', emoji: '🧈' },
    'rate-beurk': { nom: 'Gâteau beurk', emoji: '🤢' },
    'rate-sec': { nom: 'Gâteau sec', emoji: '🪨' },

    /* assiette */
    brocoli:     { nom: 'Brocoli', emoji: '🥦', n: { fl: 3, fi: 2 } },
    tomate:      { nom: 'Tomate', emoji: '🍅', n: { fl: 3 } },
    salade:      { nom: 'Salade', emoji: '🥬', n: { fl: 3, fi: 1 } },
    frites:      { nom: 'Frites', emoji: '🍟', n: { fe: 2, gr: 3 }, cuisson: true },
    steak:       { nom: 'Steak', emoji: '🥩', n: { pr: 3, gr: 1 }, cuisson: 'viande' },
    poulet:      { nom: 'Poulet', emoji: '🍗', n: { pr: 3, gr: 1 }, cuisson: 'volaille' },
    pates:       { nom: 'Pâtes', emoji: '🍝', n: { fe: 3 } },
    riz:         { nom: 'Riz', emoji: '🍚', n: { fe: 3 } },
    pain:        { nom: 'Pain', emoji: '🥖', n: { fe: 2 } },
    poisson:     { nom: 'Poisson', emoji: '🐟', n: { pr: 3, gr: .5 }, cuisson: 'poisson' },
    'oeuf-plat': { nom: 'Œuf au plat', emoji: '🍳', n: { pr: 2, gr: 1 } },
    fromage:     { nom: 'Fromage', emoji: '🧀', n: { pr: 1.5, gr: 2 } },
    haricots:    { nom: 'Haricots verts', emoji: '🫛', n: { fl: 3, fi: 2 } },
    soda:        { nom: 'Soda', emoji: '🥤', n: { su: 4 } },
    bonbons:     { nom: 'Bonbons', emoji: '🍭', n: { su: 4 } },
    orange:      { nom: 'Orange', emoji: '🍊', n: { fl: 3, su: .5 } },

    /* ustensiles et objets */
    fouet: { nom: 'Fouet', emoji: '🥄' }, 'cuillere-bois': { nom: 'Cuillère en bois', emoji: '🥄' }, couteau: { nom: 'Couteau', emoji: '🔪' },
    spatule: { nom: 'Maryse', emoji: '🥄' }, rouleau: { nom: 'Rouleau', emoji: '🪵' }, verre: { nom: 'Verre doseur', emoji: '🥛' },
    balance: { nom: 'Balance', emoji: '⚖️' }, bol: { nom: 'Saladier', emoji: '🥣' }, moule: { nom: 'Moule', emoji: '⭕' },
    maniques: { nom: 'Gant de four', emoji: '🧤' }, tamis: { nom: 'Tamis', emoji: '🕸️' }, casserole: { nom: 'Casserole', emoji: '🍲' },
    poele: { nom: 'Poêle', emoji: '🍳' }, fourchette: { nom: 'Fourchette', emoji: '🍴' }, savon: { nom: 'Savon', emoji: '🧼' }, torchon: { nom: 'Torchon', emoji: '🧻' }
  };
  /* apports nutritionnels des pâtisseries/aliments sucrés pour l'assiette */
  Object.assign(I.pomme, { n: { fl: 3, fi: 1, su: .5 } });
  Object.assign(I.banane, { n: { fl: 2.5, su: 1 } });
  Object.assign(I.fraise, { n: { fl: 2.5 } });
  Object.assign(I.cupcake, { n: { su: 3, gr: 2 } });
  Object.assign(I.macaron, { n: { su: 3, gr: 1 } });
  Object.assign(I['part-gateau'], { n: { su: 3, gr: 2, fe: 1 } });
  Object.assign(I.yaourt, { n: { pr: 1.5, fl: 0 } });
  Object.assign(I.eau, { n: {} });
  SZ.ITEMS = I;

  /* ---------- l'atelier : ingrédients rangés dans le frigo et le placard ---------- */
  SZ.FRIGO = ['oeufs', 'lait', 'lait-amande', 'beurre', 'yaourt', 'fromage-blanc',
    'creme', 'mascarpone', 'compote', 'confiture', 'cornichon', 'ketchup',
    'fraise', 'myrtille', 'framboise', 'cerise', 'pomme', 'peche',
    'banane', 'mangue', 'kiwi', 'citron', 'citron-vert', 'carotte'];
  SZ.PLACARD = ['farine', 'farine-complete', 'avoine', 'levure', 'sel', 'poivre',
    'sucre', 'cassonade', 'sucre-glace', 'miel', 'sirop-erable', 'caramel',
    'chocolat', 'cacao', 'pepites', 'noisettes', 'amandes', 'noix-coco',
    'vanille', 'cannelle', 'gingembre', 'piment', 'huile', 'eau'];

  /* ---------- recettes de l'atelier ----------
     cible : nombre de doses par groupe [min, max]
     requis : il faut au moins un de ces ingrédients (sinon l'objectif n'est pas rempli)
     cuisson : temp 'doux' | 'moyen' | 'fort', duree = zone parfaite [début, fin] sur 0-100 */
  SZ.RECETTES = [
    { id: 'gateau-fruits', nom: 'Gâteau aux fruits', sprite: 'gateau-fruits', desc: 'Prépare un délicieux gâteau avec des fruits frais !',
      cible: { farine: [2, 3], oeufs: [2, 3], liquide: [1, 2], gras: [1, 1], sucre: [0, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['fraise', 'myrtille', 'framboise', 'pomme', 'cerise', 'peche', 'mangue', 'kiwi']], cuisson: { temp: 'moyen', duree: [52, 74] },
      etapes: ['farine', 'fraise', 'gateau-fruits'],
      savoir: 'Les fruits frais apportent de l\'eau, des vitamines et un goût sucré naturel : avec eux, on peut mettre moins de sucre.' },
    { id: 'gateau-yaourt', nom: 'Gâteau au yaourt', sprite: 'part-gateau', desc: 'Le gâteau tout simple qu\'on mesure avec le pot de yaourt.',
      cible: { farine: [2, 3], oeufs: [2, 3], liquide: [1, 2], gras: [1, 1], sucre: [1, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['yaourt']], cuisson: { temp: 'moyen', duree: [50, 72] },
      etapes: ['yaourt', 'oeufs', 'part-gateau'],
      savoir: 'Le yaourt rend la pâte moelleuse : il permet de mettre moins de beurre.' },
    { id: 'muffin', nom: 'Muffins myrtille', sprite: 'muffin', desc: 'Des muffins bien gonflés pleins de myrtilles.',
      cible: { farine: [2, 3], oeufs: [1, 2], liquide: [1, 2], gras: [1, 1], sucre: [0, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['myrtille']], cuisson: { temp: 'moyen', duree: [40, 62] },
      etapes: ['myrtille', 'farine', 'muffin'],
      savoir: 'Les petits gâteaux cuisent plus vite que les gros : la chaleur arrive plus vite au cœur.' },
    { id: 'cookie', nom: 'Cookies aux pépites', sprite: 'cookie', desc: 'Des cookies dorés au bord et moelleux au centre.',
      cible: { farine: [2, 3], oeufs: [1, 1], liquide: [0, 0], gras: [1, 2], sucre: [1, 1], levure: [0, 1], sel: [0, 1] },
      requis: [['chocolat', 'pepites']], cuisson: { temp: 'moyen', duree: [28, 46] },
      etapes: ['beurre', 'chocolat', 'cookie'],
      savoir: 'Une pâte à cookies n\'a presque pas de liquide : elle s\'étale doucement dans le four au lieu de gonfler.' },
    { id: 'brownie', nom: 'Brownie', sprite: 'brownie', desc: 'Un carré fondant au chocolat.',
      cible: { farine: [1, 1], oeufs: [2, 2], liquide: [0, 0], gras: [1, 2], sucre: [1, 1], levure: [0, 0], sel: [0, 1] },
      requis: [['chocolat', 'cacao']], cuisson: { temp: 'moyen', duree: [38, 56] },
      etapes: ['chocolat', 'oeufs', 'brownie'],
      savoir: 'Le brownie n\'a pas de levure : il reste dense et fondant, c\'est voulu !' },
    { id: 'banana-bread', nom: 'Banana bread', sprite: 'banana-bread', desc: 'Un cake sucré… surtout par la banane !',
      cible: { farine: [2, 3], oeufs: [1, 2], liquide: [0, 1], gras: [1, 1], sucre: [0, 0], levure: [1, 1], sel: [0, 1] },
      requis: [['banane']], cuisson: { temp: 'moyen', duree: [60, 82] },
      etapes: ['banane', 'farine', 'banana-bread'],
      savoir: 'Une banane bien mûre (avec des taches noires) a transformé son amidon en sucre : pas besoin d\'ajouter de sucre !' },
    { id: 'madeleines', nom: 'Madeleines au citron', sprite: 'madeleines', desc: 'Des madeleines avec une jolie bosse.',
      cible: { farine: [2, 2], oeufs: [2, 2], liquide: [0, 1], gras: [1, 2], sucre: [1, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['citron']], cuisson: { temp: 'fort', duree: [22, 40] },
      etapes: ['citron', 'beurre', 'madeleines'],
      savoir: 'La bosse des madeleines vient du choc de chaleur : pâte bien froide + four très chaud.' },
    { id: 'tarte-pommes', nom: 'Tarte aux pommes', sprite: 'tarte-pommes', desc: 'Une pâte croustillante et des pommes fondantes.',
      cible: { farine: [2, 3], oeufs: [0, 1], liquide: [1, 1], gras: [1, 2], sucre: [0, 1], levure: [0, 0], sel: [0, 1] },
      requis: [['pomme'], ['cannelle', 'vanille']], cuisson: { temp: 'moyen', duree: [56, 78] },
      etapes: ['pomme', 'cannelle', 'tarte-pommes'],
      savoir: 'La cannelle parfume les pommes : on a l\'impression que c\'est plus sucré sans ajouter de sucre.' },
    { id: 'carrot-cake', nom: 'Carrot cake', sprite: 'part-gateau', desc: 'Un gâteau… à la carotte !',
      cible: { farine: [2, 3], oeufs: [2, 2], liquide: [0, 1], gras: [1, 1], sucre: [0, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['carotte'], ['cannelle']], cuisson: { temp: 'moyen', duree: [56, 78] },
      etapes: ['carotte', 'cannelle', 'part-gateau'],
      savoir: 'La carotte râpée apporte de l\'eau et un goût sucré : le gâteau reste moelleux. Un légume en dessert, c\'est possible !' },
    { id: 'gateau-chocolat', nom: 'Gâteau au chocolat', sprite: 'part-gateau', desc: 'Le classique des anniversaires.',
      cible: { farine: [1, 2], oeufs: [2, 3], liquide: [0, 1], gras: [1, 1], sucre: [1, 1], levure: [1, 1], sel: [0, 1] },
      requis: [['chocolat', 'cacao']], cuisson: { temp: 'moyen', duree: [46, 68] },
      etapes: ['chocolat', 'oeufs', 'part-gateau'],
      savoir: 'Plus le chocolat est noir, moins il contient de sucre : le chocolat noir à 70 % est deux fois moins sucré que le chocolat au lait.' },
    { id: 'clafoutis', nom: 'Clafoutis aux framboises', sprite: 'part-gateau', desc: 'Un flan aux fruits, sans levure.',
      cible: { farine: [1, 1], oeufs: [2, 3], liquide: [2, 3], gras: [0, 1], sucre: [0, 1], levure: [0, 0], sel: [0, 1] },
      requis: [['framboise', 'myrtille', 'cerise']], cuisson: { temp: 'moyen', duree: [50, 72] },
      etapes: ['framboise', 'lait', 'part-gateau'],
      savoir: 'Dans un clafoutis, ce sont les œufs qui font prendre le lait, comme dans un flan.' }
  ];

  /* ---------- explications des ratés (atelier) ---------- */
  SZ.DEFAUTS = {
    liquide: { titre: 'C\'est une soupe !', ico: '🥣', sprite: 'rate-cru', reaction: 'liquide', grave: 3,
      pourquoi: 'Il n\'y a pas de farine : rien ne forme le « squelette » du gâteau. C\'est la farine, avec son gluten, qui fait un filet capable de tenir la pâte.',
      astuce: 'Mets 2 ou 3 doses de farine.' },
    plat: { titre: 'Tout plat !', ico: '🫓', sprite: 'rate-plat', reaction: 'plat', grave: 2,
      pourquoi: 'Sans levure, la pâte ne gonfle pas. Dans le four, la levure libère des milliers de petites bulles de gaz qui soulèvent la pâte comme des ballons.',
      astuce: 'Une seule dose de levure suffit pour un gâteau.' },
    deborde: { titre: 'Ça déborde !', ico: '🌋', sprite: 'rate-deborde', reaction: 'deborde', grave: 2,
      pourquoi: 'Trop de levure = trop de bulles ! La pâte monte trop vite, déborde du moule puis retombe. Et trop de levure donne un goût amer.',
      astuce: 'Une dose de levure, pas plus.' },
    cru: { titre: 'Pas cuit au milieu', ico: '🫠', sprite: 'rate-cru', reaction: 'cru', grave: 2,
      pourquoi: 'La chaleur n\'a pas eu le temps d\'arriver jusqu\'au cœur. Les œufs et la farine ne « prennent » qu\'à partir de 70 à 80 °C. Une pâte crue peut donner mal au ventre !',
      astuce: 'Laisse cuire plus longtemps, ou monte le four.' },
    trop_liquide: { titre: 'Pâte trop liquide', ico: '💧', sprite: 'rate-cru', reaction: 'cru', grave: 2,
      pourquoi: 'Il y a trop de liquide pour la farine : la pâte reste baveuse et le centre ne cuit pas.',
      astuce: 'Moins de lait, ou un peu plus de farine.' },
    brule: { titre: 'Brûlé !', ico: '🔥', sprite: 'rate-brule', reaction: 'brule', grave: 3,
      pourquoi: 'Trop chaud ou trop longtemps : le sucre et la farine brûlent et deviennent du carbone, noir et amer. Les parties brûlées ne sont pas bonnes pour la santé.',
      astuce: 'Surveille le four et sors le gâteau quand il est doré.' },
    sec: { titre: 'Sec comme du sable', ico: '🏜️', sprite: 'rate-sec', reaction: 'sec', grave: 1,
      pourquoi: 'La farine boit le liquide. Avec trop de farine (ou pas assez de lait), la pâte est sèche : le gâteau s\'émiette et « étouffe ».',
      astuce: 'Équilibre farine et liquide.' },
    friable: { titre: 'Ça s\'effrite', ico: '🧱', sprite: 'rate-friable', reaction: 'friable', grave: 1,
      pourquoi: 'Les œufs servent de colle : en cuisant, leurs protéines durcissent et tiennent la pâte. Sans œufs, le gâteau tombe en miettes.',
      astuce: 'Ajoute 1 ou 2 œufs.' },
    omelette: { titre: 'Goût d\'omelette', ico: '🍳', sprite: 'rate-omelette', reaction: 'omelette', grave: 1,
      pourquoi: 'Trop d\'œufs : le gâteau devient caoutchouteux, il rebondit et il a le goût d\'une omelette.',
      astuce: '2 œufs suffisent pour un gâteau de famille.' },
    gras: { titre: 'Trop gras', ico: '🧈', sprite: 'rate-gras', reaction: 'gras', grave: 1,
      pourquoi: 'Le beurre rend moelleux, mais trop de matière grasse rend le gâteau lourd, gras et difficile à digérer.',
      astuce: 'Remplace une partie du beurre par de la compote ou du yaourt.' },
    sucre: { titre: 'Beaucoup trop sucré', ico: '🍬', reaction: 'sucre', grave: 1,
      pourquoi: 'Trop de sucre, c\'est écœurant, ça abîme les dents et ça fait grimper le sucre dans le sang (la glycémie). Manger trop sucré tous les jours peut mener au diabète.',
      astuce: 'Les fruits mûrs (banane, compote) et la vanille sucrent naturellement !' },
    sale: { titre: 'Salé !', ico: '🧂', reaction: 'sale', grave: 2,
      pourquoi: 'Une pincée de sel relève le goût, mais beaucoup de sel dans un gâteau, c\'est immangeable. Le sel et le sucre se ressemblent : il faut lire l\'étiquette !',
      astuce: 'Le sel, c\'est une seule pincée (ou rien).' },
    fade: { titre: 'Fade…', ico: '😴', reaction: 'fade', grave: 1,
      pourquoi: 'Ni sucre, ni fruit, ni arôme : le gâteau n\'a pas de goût.',
      astuce: 'Une banane, de la compote, de la vanille ou de la cannelle donnent du goût sans beaucoup de sucre.' },
    piquant: { titre: 'Ça brûle la langue !', ico: '🌶️', sprite: 'rate-beurk', reaction: 'piquant', grave: 3,
      pourquoi: 'Le piment contient de la capsaïcine : elle fait croire à ta langue qu\'elle brûle ! Le piment, c\'est pour les plats salés comme le chili.',
      astuce: 'Pas de piment dans les desserts.' },
    poivre: { titre: 'Atchoum !', ico: '🤧', sprite: 'rate-beurk', reaction: 'poivre', grave: 2,
      pourquoi: 'Le poivre est une épice des plats salés. Sa poudre fine chatouille le nez.',
      astuce: 'Pour parfumer un gâteau : vanille, cannelle ou citron.' },
    beurk: { titre: 'Beurk !', ico: '🤢', sprite: 'rate-beurk', reaction: 'beurk', grave: 3,
      pourquoi: 'Cornichon et ketchup sont salés et vinaigrés : ils ne vont pas du tout avec le sucre d\'un gâteau.',
      astuce: 'Les aliments vont par familles : sucré avec sucré, salé avec salé.' },
    dur: { titre: 'Pâte trop travaillée', ico: '🧱', sprite: 'rate-omelette', reaction: 'omelette', grave: 1,
      pourquoi: 'En mélangeant beaucoup trop longtemps, la farine forme un filet de gluten très serré : le gâteau devient dur et caoutchouteux.',
      astuce: 'Arrête de mélanger dès que la pâte est lisse.' },
    rien: { titre: 'Le saladier est vide', ico: '🥣', reaction: 'non', grave: 3, pourquoi: 'On ne peut pas cuire un gâteau sans ingrédients !', astuce: 'Ouvre le frigo et le placard.' }
  };

  /* bonnes pratiques remarquées par Chou'zy */
  SZ.BRAVOS = {
    sucreNaturel: { ico: '🍌', titre: 'Sucré naturellement', texte: 'Tu as sucré avec des fruits au lieu du sucre : moins de sucre ajouté, plus de vitamines !' },
    fruits: { ico: '🍓', titre: 'Plein de fruits', texte: 'Les fruits apportent des vitamines, des fibres et de l\'eau.' },
    arome: { ico: '🌼', titre: 'Bien parfumé', texte: 'Vanille, cannelle et citron donnent du goût sans sucre.' },
    complet: { ico: '🌾', titre: 'Céréales complètes', texte: 'La farine complète et l\'avoine apportent des fibres : on reste rassasié plus longtemps.' },
    allege: { ico: '🍏', titre: 'Moins gras', texte: 'Compote ou yaourt à la place d\'une partie du beurre : moelleux et plus léger.' }
  };

  /* ---------- le labo des mélanges ---------- */
  SZ.LABO = [
    { id: 'blancs', titre: 'Les œufs en neige', ingr: ['oeufs'], geste: 'fouetter', duree: 10,
      etats: [['liquide', '#F8E7A8', 'Le blanc d\'œuf est liquide et transparent.'], ['mousseux', '#FFF6D8', 'Des bulles apparaissent : le fouet fait entrer de l\'air.'], ['crémeux', '#FFFFFF', 'Les protéines s\'emmêlent autour des bulles et les retiennent.'], ['ferme', '#FFFFFF', 'Bec d\'oiseau ! Les blancs tiennent tout seuls : c\'est une mousse.']],
      fin: 'Fouetter fait entrer de l\'air. Les protéines du blanc d\'œuf forment de petites « cages » autour des bulles : c\'est ce qui rend la mousse au chocolat et les meringues si légères.' },
    { id: 'chantilly', titre: 'La crème fouettée', ingr: ['creme'], geste: 'fouetter', duree: 9,
      etats: [['liquide', '#FFF8EC', 'La crème est liquide.'], ['mousseux', '#FFFBF4', 'Elle épaissit : de l\'air entre.'], ['crémeux', '#FFFFFF', 'Les gouttes de gras se collent autour des bulles.'], ['ferme', '#FFFFFF', 'Chantilly ! Mais attention : si on fouette trop, elle tourne en beurre.']],
      fin: 'La crème contient de minuscules gouttes de gras. En fouettant, elles se collent autour des bulles d\'air et les emprisonnent. Trop fouettée, la crème se sépare : on obtient du beurre !' },
    { id: 'pate', titre: 'La pâte à crêpes', ingr: ['farine', 'oeufs', 'lait'], geste: 'melanger', duree: 9,
      etats: [['grumeleux', '#F4E3C4', 'Farine + œufs : des grumeaux, c\'est épais.'], ['épais', '#F6E7CB', 'On ajoute le lait petit à petit.'], ['crémeux', '#F8ECD4', 'La pâte devient lisse.'], ['liquide', '#FAF0DD', 'Une pâte fluide qui coule comme un ruban.']],
      fin: 'La farine absorbe le lait. En mélangeant doucement, les grains de farine se mouillent un par un : plus de grumeaux ! Une pâte à crêpes doit être liquide pour s\'étaler finement.' },
    { id: 'chocolat', titre: 'Le chocolat fondu', ingr: ['chocolat'], geste: 'chauffer', duree: 8,
      etats: [['solide', '#5B2C19', 'Le chocolat est dur.'], ['ramolli', '#6A3520', 'Vers 30 °C, le beurre de cacao commence à fondre.'], ['crémeux', '#704022', 'Il devient brillant et lisse.'], ['liquide', '#7A4526', 'Fondu ! Il coule. Mais au-dessus de 50 °C, il brûle.']],
      fin: 'Le chocolat contient du beurre de cacao, qui fond juste en dessous de la température de ta bouche : c\'est pour ça qu\'il fond sur la langue !' },
    { id: 'cuisson', titre: 'Pourquoi la pâte gonfle ?', ingr: ['farine', 'oeufs', 'levure'], geste: 'cuire', duree: 10,
      etats: [['liquide', '#F2DDA9', 'La pâte crue est molle.'], ['bulles', '#EFD39A', 'À 50 °C, la levure libère du gaz : les bulles grossissent.'], ['gonflé', '#E9C27E', 'À 70 °C, les œufs durcissent et figent les bulles.'], ['doré', '#D99A4E', 'À 150 °C, la croûte dore : c\'est la réaction de Maillard !']],
      fin: 'Dans le four : la levure fait des bulles, la chaleur les fait grossir, puis les œufs et la farine durcissent autour et les emprisonnent. La croûte dore grâce à la réaction de Maillard.' },
    { id: 'caramel', titre: 'Le caramel', ingr: ['sucre'], geste: 'chauffer', duree: 8,
      etats: [['solide', '#FFFFFF', 'Des cristaux de sucre blancs.'], ['fondu', '#FFF4D6', 'À 160 °C, le sucre fond : il devient liquide et transparent.'], ['blond', '#E8A847', 'Il prend une couleur dorée : c\'est la caramélisation.'], ['brûlé', '#4A2412', 'Trop chaud ! Au-delà de 190 °C, il devient noir et amer.']],
      fin: 'Le sucre chauffé fond, puis ses molécules se cassent et forment de nouveaux goûts et une couleur brune : la caramélisation. Il faut l\'arrêter au bon moment !', piege: 3 }
  ];

  /* ---------- panique en cuisine ---------- */
  SZ.PANIQUE = [
    { titre: 'Avant de cuisiner', sous: 'Trouve les 4 erreurs avant d\'ouvrir la boîte de farine !',
      erreurs: [
        { sprite: 'mains-sales', x: 640, y: 600, t: 120, nom: 'Mains sales', solution: 'savon', expl: 'On se lave les mains au savon pendant 30 secondes avant de cuisiner : les microbes passent des mains aux aliments.' },
        { sprite: 'chat', x: 1110, y: 420, t: 150, nom: 'Le chat sur le plan de travail', solution: 'main', expl: 'Les animaux ne montent pas sur le plan de travail : leurs poils et leurs pattes apportent des microbes.' },
        { sprite: 'poubelle', x: 260, y: 640, t: 140, nom: 'Poubelle qui déborde', solution: 'main', expl: 'Une cuisine propre, c\'est une poubelle fermée et vidée : sinon elle attire les mouches.' },
        { sprite: 'mouche', x: 860, y: 260, t: 70, nom: 'Une mouche', solution: 'main', expl: 'Les mouches se posent partout : on couvre les aliments.' }
      ],
      pieges: [{ sprite: 'tablier', x: 420, y: 330, t: 120 }, { sprite: 'savon', x: 1290, y: 600, t: 90 }] },
    { titre: 'Attention, danger !', sous: 'Trouve les 5 dangers dans la cuisine.',
      erreurs: [
        { sprite: 'casserole-manche', x: 1060, y: 470, t: 160, nom: 'Le manche dépasse', solution: 'main', expl: 'On tourne toujours le manche des casseroles vers l\'intérieur : sinon on peut l\'accrocher et se brûler.' },
        { sprite: 'couteau-bord', x: 560, y: 560, t: 120, nom: 'Couteau au bord', solution: 'main', expl: 'Un couteau se range loin du bord, lame vers l\'intérieur. On le passe par le manche.' },
        { sprite: 'torchon-feu', x: 860, y: 470, t: 140, nom: 'Torchon près du feu', solution: 'main', expl: 'Pas de tissu ni de papier près des plaques : ça peut prendre feu.' },
        { sprite: 'flaque', x: 380, y: 760, t: 150, nom: 'Flaque d\'eau', solution: 'torchon', expl: 'On essuie tout de suite ce qui tombe par terre pour ne pas glisser.' },
        { sprite: 'cable', x: 1300, y: 560, t: 120, nom: 'Prise près de l\'eau', solution: 'main', expl: 'L\'électricité et l\'eau ne font pas bon ménage : risque d\'électrocution.' }
      ],
      pieges: [{ sprite: 'maniques', x: 240, y: 470, t: 110 }, { sprite: 'trousse', x: 1420, y: 360, t: 100 }] },
    { titre: 'Les bons gestes d\'hygiène', sous: 'Trouve les 4 erreurs d\'hygiène.',
      erreurs: [
        { sprite: 'poulet-cru', x: 700, y: 560, t: 150, nom: 'Poulet cru à côté du gâteau', solution: 'main', expl: 'La viande crue a ses propres microbes : on la garde loin des aliments prêts à manger et on lave la planche.' },
        { sprite: 'oeuf-casse', x: 980, y: 640, t: 120, nom: 'Œuf cassé', solution: 'torchon', expl: 'On nettoie l\'œuf tout de suite et on se lave les mains : la coquille peut porter des microbes.' },
        { sprite: 'frigo-ouvert', x: 240, y: 430, t: 190, nom: 'Frigo resté ouvert', solution: 'main', expl: 'Le frigo garde les aliments à 4 °C : ouvert, il se réchauffe et les microbes se multiplient.' },
        { sprite: 'peau-banane', x: 1200, y: 760, t: 110, nom: 'Peau de banane par terre', solution: 'main', expl: 'Les épluchures vont au compost ou à la poubelle, pas par terre !' }
      ],
      pieges: [{ sprite: 'mains-propres', x: 1350, y: 420, t: 110 }, { sprite: 'plaque-chaude', x: 470, y: 500, t: 120 }] }
  ];
  /* choisir le bon ustensile */
  SZ.USTENSILES_QUIZ = [
    { q: 'Pour monter des blancs en neige, je prends…', bon: 'fouet', faux: ['fourchette', 'rouleau'], expl: 'Le fouet a plein de fils qui font entrer beaucoup d\'air à chaque tour.' },
    { q: 'Pour sortir un plat chaud du four, je prends…', bon: 'maniques', faux: ['torchon', 'fourchette'], expl: 'Les gants de four protègent de la chaleur. Un torchon mouillé conduit la chaleur : on se brûle !' },
    { q: 'Pour peser 200 g de farine, j\'utilise…', bon: 'balance', faux: ['verre', 'cuillere-bois'], expl: 'La balance mesure les grammes. Le verre doseur, lui, mesure les liquides (en millilitres).' },
    { q: 'Pour mesurer 25 cl de lait, j\'utilise…', bon: 'verre', faux: ['balance', 'bol'], expl: 'Le verre doseur a des graduations pour les liquides : 25 cl = 250 ml.' },
    { q: 'Pour étaler la pâte à tarte, je prends…', bon: 'rouleau', faux: ['spatule', 'fouet'], expl: 'Le rouleau aplatit la pâte de façon régulière.' },
    { q: 'Pour racler le saladier sans rien gâcher, je prends…', bon: 'spatule', faux: ['couteau', 'fourchette'], expl: 'La maryse est souple : elle épouse la forme du saladier.' },
    { q: 'Pour enlever les grumeaux de la farine, j\'utilise…', bon: 'tamis', faux: ['poele', 'couteau'], expl: 'Le tamis aère la farine et retient les grumeaux.' },
    { q: 'Pour mélanger une pâte épaisse, je prends…', bon: 'cuillere-bois', faux: ['couteau', 'verre'], expl: 'La cuillère en bois est solide et ne raye pas le saladier.' }
  ];
  /* remettre les étapes dans l'ordre */
  SZ.ORDRES = [
    { nom: 'Gâteau au yaourt', etapes: ['Se laver les mains', 'Préchauffer le four à 180 °C', 'Mélanger yaourt, sucre et œufs', 'Ajouter farine et levure', 'Verser dans le moule beurré', 'Cuire 35 minutes', 'Laisser refroidir avant de démouler'] },
    { nom: 'Crêpes', etapes: ['Se laver les mains', 'Mettre la farine dans le saladier', 'Ajouter les œufs', 'Verser le lait petit à petit en mélangeant', 'Laisser reposer la pâte', 'Cuire dans une poêle chaude'] },
    { nom: 'Salade de fruits', etapes: ['Se laver les mains', 'Laver les fruits', 'Éplucher les fruits', 'Couper en morceaux sur une planche', 'Mélanger avec un filet de citron', 'Mettre au frais'] }
  ];

  /* ---------- sauve ton dessert ---------- */
  SZ.SAUVE = [
    { id: 'gateau-choco', nom: 'Le gâteau « tout chocolat » de Chou\'zy', sprite: 'part-gateau',
      depart: { sucre: 4, beurre: 4, chocolat: 3, farine: 2, oeufs: 2 },
      options: ['sucre', 'beurre', 'chocolat', 'farine', 'oeufs', 'compote', 'banane', 'yaourt', 'framboise', 'farine-complete', 'noisettes', 'vanille'] },
    { id: 'crepes-nutella', nom: 'Les crêpes « méga garnies »', sprite: 'crepes',
      depart: { farine: 2, lait: 2, oeufs: 1, sucre: 2, confiture: 3, caramel: 2, creme: 2 },
      options: ['farine', 'lait', 'oeufs', 'sucre', 'confiture', 'caramel', 'creme', 'fraise', 'banane', 'compote', 'yaourt', 'cannelle'] },
    { id: 'cookie-geant', nom: 'Le cookie géant', sprite: 'cookie',
      depart: { farine: 3, beurre: 3, sucre: 4, chocolat: 3, oeufs: 1 },
      options: ['farine', 'beurre', 'sucre', 'chocolat', 'oeufs', 'avoine', 'banane', 'noisettes', 'compote', 'cannelle', 'farine-complete', 'myrtille'] }
  ];
  /* valeurs par dose pour la balance nutritionnelle (sucre ajouté, gras, fibres, vitamines, gourmandise) */
  SZ.APPORTS = {
    sucre: { su: 3, go: 2.2 }, miel: { su: 2.6, go: 2 }, caramel: { su: 3, go: 2.4 }, confiture: { su: 2.2, go: 1.6, vi: .2 },
    beurre: { gr: 3, go: 1.8 }, huile: { gr: 3, go: 1 }, creme: { gr: 2.2, go: 2 }, chocolat: { su: 1.4, gr: 1.6, go: 2.6 },
    farine: { go: .4 }, 'farine-complete': { fi: 2, go: .3 }, avoine: { fi: 2.2, go: .6 }, oeufs: { pr: 1.5, go: .5 }, lait: { pr: .6, go: .3 },
    yaourt: { pr: 1, gr: .3, go: .8 }, compote: { su: .6, fi: 1, vi: 1, go: 1.2 }, banane: { su: .8, fi: 1, vi: 1.4, go: 1.6 },
    fraise: { fi: 1, vi: 2, go: 1.5 }, framboise: { fi: 1.6, vi: 1.8, go: 1.5 }, myrtille: { fi: 1.2, vi: 2, go: 1.5 }, pomme: { fi: 1.4, vi: 1.4, go: 1.1 },
    noisettes: { gr: 1, fi: 1, pr: .6, go: 1.6 }, vanille: { go: 1.4 }, cannelle: { go: 1.3 }, citron: { vi: 1.2, go: 1 }, lait2: {}
  };

  /* ---------- mémoire gourmande : paires ingrédient ↔ pâtisserie ---------- */
  SZ.PAIRES = [
    { a: 'fraise', b: 'fraisier', texte: 'La fraise est la star du fraisier : sans elle, ce n\'est qu\'une génoise à la crème !', part: 90 },
    { a: 'citron', b: 'tarte-citron', texte: 'Le jus et le zeste de citron font l\'acidité de la tarte : ils équilibrent le sucre de la meringue.', part: 80 },
    { a: 'pomme', b: 'tarte-pommes', texte: 'Les pommes sont presque toute la garniture : elles apportent l\'eau, les fibres et la douceur.', part: 85 },
    { a: 'myrtille', b: 'muffin', texte: 'Les myrtilles éclatent à la cuisson et colorent le muffin. Elles apportent des vitamines.', part: 60 },
    { a: 'chocolat', b: 'brownie', texte: 'Le brownie, c\'est d\'abord du chocolat : il fait le goût ET la texture fondante.', part: 90 },
    { a: 'banane', b: 'banana-bread', texte: 'La banane très mûre sucre le gâteau toute seule et le rend moelleux.', part: 85 },
    { a: 'oeufs', b: 'chou', texte: 'La pâte à choux contient beaucoup d\'œufs : leur vapeur fait gonfler le chou, creux à l\'intérieur.', part: 75 },
    { a: 'framboise', b: 'macaron', texte: 'Dans un macaron framboise, le fruit est dans la ganache : il donne le goût et la couleur rose.', part: 50 },
    { a: 'lait', b: 'crepes', texte: 'Le lait rend la pâte à crêpes liquide : c\'est lui qui permet de faire des crêpes très fines.', part: 70 },
    { a: 'beurre', b: 'madeleines', texte: 'Le beurre noisette (beurre fondu un peu doré) donne aux madeleines leur parfum.', part: 60 },
    { a: 'creme', b: 'cupcake', texte: 'Le tourbillon sur le cupcake, c\'est de la crème fouettée : de l\'air emprisonné dans le gras.', part: 55 },
    { a: 'farine', b: 'part-gateau', texte: 'La farine est le squelette du gâteau : sans elle, rien ne tient !', part: 70 },
    { a: 'miel', b: 'gateau-fruits', texte: 'Un peu de miel dans la pâte remplace le sucre : il sucre plus fort, on en met moins.', part: 25 },
    { a: 'chocolat', b: 'donut-choco', texte: 'Le glaçage du donut est fait de chocolat fondu : il sèche en couche brillante.', part: 40 },
    { a: 'beurre', b: 'cookie', texte: 'Le beurre fait s\'étaler le cookie dans le four et le rend croustillant au bord.', part: 65 }
  ];

  /* ---------- tour gourmande ---------- */
  SZ.TOUR_PIECES = [
    { id: 'donut-choco', l: 170, h: 70 }, { id: 'donut-rose', l: 170, h: 70 }, { id: 'macaron', l: 140, h: 70 },
    { id: 'cookie', l: 160, h: 46 }, { id: 'cupcake', l: 120, h: 110 }, { id: 'chou', l: 130, h: 90 },
    { id: 'part-gateau', l: 150, h: 90 }, { id: 'muffin', l: 130, h: 105 }, { id: 'brownie', l: 130, h: 70 }, { id: 'madeleines', l: 160, h: 60 }
  ];
  SZ.TOUR_RECETTES = [
    { hauteur: 5, id: 'cupcake', nom: 'Cupcakes', etapes: ['Mélange 2 œufs, 100 g de sucre et 100 g de beurre mou', 'Ajoute 150 g de farine, 1 sachet de levure et un peu de lait', 'Remplis des caissettes aux 2/3 et cuis 20 min à 180 °C', 'Décore avec de la crème fouettée et un fruit'], astuce: 'Remplis seulement aux 2/3 : la levure va faire gonfler la pâte !' },
    { hauteur: 8, id: 'fraisier', nom: 'Fraisier', etapes: ['Fais une génoise : 4 œufs et 120 g de sucre fouettés 10 min', 'Ajoute 120 g de farine sans casser les bulles', 'Cuis 25 min à 180 °C puis coupe-la en deux disques', 'Monte avec de la crème et des fraises coupées en deux'], astuce: 'La génoise gonfle sans levure : ce sont les bulles d\'air fouettées dans les œufs !' },
    { hauteur: 12, id: 'macaron', nom: 'Macarons', etapes: ['Mixe 100 g de poudre d\'amande et 100 g de sucre glace', 'Monte 2 blancs en neige avec un peu de sucre', 'Mélange délicatement : c\'est le « macaronage »', 'Fais des petits ronds, laisse croûter 30 min, cuis 12 min à 150 °C'], astuce: 'Le temps de croûtage crée la petite collerette du macaron.' },
    { hauteur: 16, id: 'chou', nom: 'Choux à la crème', etapes: ['Fais bouillir 25 cl d\'eau avec 100 g de beurre', 'Ajoute 150 g de farine d\'un coup et dessèche la pâte', 'Incorpore 4 œufs un par un', 'Poche des boules et cuis 25 min à 180 °C sans ouvrir le four'], astuce: 'N\'ouvre pas le four : la vapeur des œufs fait gonfler le chou, il retomberait !' },
    { hauteur: 20, id: 'donut-rose', nom: 'Donuts au four', etapes: ['Mélange 200 g de farine, 1 levure, 1 œuf, 15 cl de lait', 'Ajoute 30 g de sucre et 30 g de beurre fondu', 'Remplis un moule à donuts et cuis 12 min à 180 °C', 'Trempe dans un glaçage aux framboises écrasées'], astuce: 'Cuits au four plutôt que frits, les donuts sont beaucoup moins gras.' },
    { hauteur: 25, id: 'tarte-citron', nom: 'Tarte au citron', etapes: ['Étale une pâte sablée et cuis-la à blanc 15 min', 'Chauffe le jus de 3 citrons avec 3 œufs et 80 g de sucre', 'Remue jusqu\'à ce que la crème épaississe', 'Verse sur la pâte et laisse prendre au frais'], astuce: 'Ce sont les œufs qui font épaissir la crème au citron en cuisant.' }
  ];

  /* ---------- assiette ---------- */
  SZ.ASSIETTE = ['pomme', 'brocoli', 'tomate', 'salade', 'haricots', 'orange', 'frites', 'pates', 'riz', 'pain', 'steak', 'poulet', 'poisson', 'oeuf-plat', 'fromage', 'cupcake', 'macaron', 'part-gateau', 'soda', 'bonbons'];
  SZ.CUISSONS = {
    viande: { etapes: ['Cru', 'Saignant', 'À point', 'Bien cuit', 'Brûlé'], ok: [1, 3], conseil: 'Le bœuf entier peut se manger saignant ou à point. Brûlé, il devient amer et mauvais pour la santé.' },
    volaille: { etapes: ['Cru', 'Rosé', 'Cuit', 'Bien cuit', 'Brûlé'], ok: [2, 3], conseil: 'Le poulet doit TOUJOURS être bien cuit : cru ou rosé, il peut contenir des microbes (salmonelles) qui rendent très malade.' },
    poisson: { etapes: ['Cru', 'Nacré', 'Cuit', 'Sec', 'Brûlé'], ok: [1, 2], conseil: 'Le poisson cuit vite : trop cuit, il devient sec. Nacré, il est fondant.' }
  };

  /* ---------- crush (adultes) : le saviez-vous ---------- */
  SZ.SAVOIRS_ADULTES = [
    'L\'OMS conseille de limiter les sucres ajoutés à 25 g par jour (environ 6 morceaux), et une canette de soda en contient déjà 35 g.',
    'Le sel « caché » est surtout dans le pain, la charcuterie et les plats préparés : on conseille moins de 5 g de sel par jour.',
    'Une compote sans sucre ajouté peut remplacer la moitié du beurre et du sucre d\'un gâteau sans le rendre sec.',
    'Les fibres (fruits, légumes, céréales complètes) ralentissent l\'absorption du sucre : la glycémie monte moins vite.',
    'Le chocolat noir à 70 % contient environ deux fois moins de sucre que le chocolat au lait.',
    'Une banane très mûre contient jusqu\'à 20 % de sucres : parfaite pour sucrer un cake sans sucre ajouté.',
    'Le sucre de coco, le sirop d\'agave ou le miel restent des sucres : ils comptent dans les 25 g par jour.',
    'Cuire un gâteau à 180 °C plutôt qu\'à 220 °C limite la formation d\'acrylamide, un composé indésirable des aliments trop grillés.',
    'Les épices douces (cannelle, vanille, cardamome) donnent une impression de sucré : on peut baisser le sucre d\'un tiers.',
    'Remplacer un tiers de la farine blanche par de la farine complète double presque les fibres d\'une recette.'
  ];
})(window.SZ);
