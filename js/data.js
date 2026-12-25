/* =========================================================
   DATA.JS — CONTENUS PÉDAGOGIQUES & STRUCTURE DES 6 CHAPITRES
   ========================================================= */
(function () {
  "use strict";

  // 1. Les 6 chapitres de l'accueil (1 couleur dédiée par thème)
  const CHAPTERS = [
    {
      id: "lettres",
      title: "Lettres & Sons",
      subtitle: "Alphabet, voyelles, consonnes et sons",
      icon: "🏰",
      theme: "lettres",
      color: "var(--ch-lettres-2)",
      games: ["chateau", "voyelles", "sons", "lettres"]
    },
    {
      id: "mots",
      title: "Syllabes & Mots",
      subtitle: "Assembler les syllabes et reconnaître les mots",
      icon: "🐄",
      theme: "mots",
      color: "var(--ch-mots-2)",
      games: ["ferme", "village", "melange", "memory"]
    },
    {
      id: "lecture",
      title: "Lecture & Écriture",
      subtitle: "Petites phrases, cursive et grammaire",
      icon: "✍️",
      theme: "lecture",
      color: "var(--ch-lecture-2)",
      games: ["phrases", "dragcursive", "attachees", "grammaire"]
    },
    {
      id: "maths",
      title: "Mathématiques",
      subtitle: "Compter, calculer, fraises et monnaie",
      icon: "🧮",
      theme: "maths",
      color: "var(--ch-maths-2)",
      games: ["compter", "calculs", "panier", "monnaie"]
    },
    {
      id: "monde",
      title: "Découvrir le Monde",
      subtitle: "Calendrier, heure, formes et sécurité",
      icon: "🌍",
      theme: "monde",
      color: "var(--ch-monde-2)",
      games: ["calendrier", "securite", "heure", "formes"]
    },
    {
      id: "anglais",
      title: "Anglais & Chansons",
      subtitle: "Vocabulaire anglais, phrases et comptines",
      icon: "🦜",
      theme: "anglais",
      color: "var(--ch-anglais-2)",
      games: ["anglais", "anglaisphrases", "chant"]
    }
  ];

  // 2. Fiche d'identité de chacun des 23 mini-jeux
  const GAMES = {
    chateau:        { id: "chateau",        chapter: "lettres", emoji: "🏰", title: "Le Château",            desc: "Associer les lettres majuscules et minuscules" },
    voyelles:       { id: "voyelles",       chapter: "lettres", emoji: "🅰️", title: "Voyelles & Consonnes",  desc: "Trouver d'abord les voyelles, puis les consonnes" },
    sons:           { id: "sons",           chapter: "lettres", emoji: "🎧", title: "L'Écho des Sons",       desc: "Écouter un son (on, oi, ch...) et trouver ses lettres" },
    lettres:        { id: "lettres",        chapter: "lettres", emoji: "🧩", title: "L'Enclos des Lettres",  desc: "Épeler le mot entier, lettre par lettre" },

    ferme:          { id: "ferme",          chapter: "mots",    emoji: "🐄", title: "La Ferme",              desc: "Assembler les syllabes des animaux" },
    village:        { id: "village",        chapter: "mots",    emoji: "🏘️", title: "Le Village",            desc: "Construire des mots du quotidien" },
    melange:        { id: "melange",        chapter: "mots",    emoji: "🎪", title: "Le Grand Mélange",      desc: "Animaux et mots de la maison avec pièges doux" },
    memory:         { id: "memory",         chapter: "mots",    emoji: "🧠", title: "Mémory des Mots",       desc: "Relier chaque mot à la bonne image" },

    phrases:        { id: "phrases",        chapter: "lecture", emoji: "📖", title: "Petites Phrases",       desc: "Lire une phrase en syllabes et trouver l'image" },
    dragcursive:    { id: "dragcursive",    chapter: "lecture", emoji: "👆", title: "Lettres Attachées",     desc: "Glisser les lettres cursives dans le bon ordre" },
    attachees:      { id: "attachees",      chapter: "lecture", emoji: "✍️", title: "Écriture Cursive",      desc: "Tracer les mots au doigt sur les lignes du cahier" },
    grammaire:      { id: "grammaire",      chapter: "lecture", emoji: "✏️", title: "Le/La, Un/Une",         desc: "Masculin, féminin, singulier et pluriel" },

    compter:        { id: "compter",        chapter: "maths",   emoji: "🔢", title: "Compte Bon",            desc: "Ranger les chiffres dans l'ordre jusqu'à 20 ou 50" },
    calculs:        { id: "calculs",        chapter: "maths",   emoji: "🍬", title: "Bonbons & Calculs",     desc: "Additions et soustractions avec des fraises Tagada" },
    panier:         { id: "panier",         chapter: "maths",   emoji: "🧺", title: "Le Panier de Fraises",  desc: "Distribuer les fraises pour découvrir le total" },
    monnaie:        { id: "monnaie",        chapter: "maths",   emoji: "💰", title: "La Monnaie",            desc: "Composer une somme avec des pièces et des billets" },

    calendrier:     { id: "calendrier",     chapter: "monde",   emoji: "📅", title: "Le Calendrier",         desc: "Les 7 jours de la semaine et les 4 saisons" },
    securite:       { id: "securite",       chapter: "monde",   emoji: "🚦", title: "Permis Piéton",         desc: "Les bons réflexes pour traverser en sécurité" },
    heure:          { id: "heure",          chapter: "monde",   emoji: "🕐", title: "L'Heure",               desc: "Lire les heures piles et les demi-heures" },
    formes:         { id: "formes",         chapter: "monde",   emoji: "🔷", title: "Formes & Couleurs",     desc: "Reconnaître les formes géométriques et couleurs" },

    anglais:        { id: "anglais",        chapter: "anglais", emoji: "🦜", title: "L'Île des Mots Anglais", desc: "Vocabulaire illustré et nombres jusqu'à 500" },
    anglaisphrases: { id: "anglaisphrases", chapter: "anglais", emoji: "💬", title: "Mini-Conversations",     desc: "Petites phrases simples pour parler anglais" },
    chant:          { id: "chant",          chapter: "anglais", emoji: "🎵", title: "Apprends en Chantant",   desc: "L'alphabet et les chiffres en rythme avec la voix" }
  };

  // 3. Alphabet & Syllabes
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const VOWELS = ["A", "E", "I", "O", "U", "Y"];
  const CONSONANTS = ALPHABET.filter(l => !VOWELS.includes(l));

  const FERME_WORDS = [
    { word: "poulet", syll: ["POU", "LET"], emoji: "🐔" },
    { word: "canard", syll: ["CA", "NARD"], emoji: "🦆" },
    { word: "cochon", syll: ["CO", "CHON"], emoji: "🐷" },
    { word: "mouton", syll: ["MOU", "TON"], emoji: "🐑" },
    { word: "lapin", syll: ["LA", "PIN"], emoji: "🐰" },
    { word: "cheval", syll: ["CHE", "VAL"], emoji: "🐴" },
    { word: "vache", syll: ["VA", "CHE"], emoji: "🐄" },
    { word: "chèvre", syll: ["CHÈ", "VRE"], emoji: "🐐" },
    { word: "taureau", syll: ["TAU", "REAU"], emoji: "🐂" },
    { word: "poney", syll: ["PO", "NEY"], emoji: "🐴" },
    { word: "dindon", syll: ["DIN", "DON"], emoji: "🦃" },
    { word: "fermier", syll: ["FER", "MIER"], emoji: "👨‍🌾" },
    { word: "brebis", syll: ["BRE", "BIS"], emoji: "🐑" },
    { word: "tracteur", syll: ["TRAC", "TEUR"], emoji: "🚜" },
    { word: "panier", syll: ["PA", "NIER"], emoji: "🧺" },
    { word: "renard", syll: ["RE", "NARD"], emoji: "🦊" }
  ];

  const VILLAGE_WORDS = [
    { word: "maison", syll: ["MAI", "SON"], emoji: "🏠" },
    { word: "soleil", syll: ["SO", "LEIL"], emoji: "☀️" },
    { word: "bateau", syll: ["BA", "TEAU"], emoji: "⛵" },
    { word: "livre", syll: ["LI", "VRE"], emoji: "📖" },
    { word: "gâteau", syll: ["GÂ", "TEAU"], emoji: "🎂" },
    { word: "voiture", syll: ["VOI", "TURE"], emoji: "🚗" },
    { word: "chapeau", syll: ["CHA", "PEAU"], emoji: "👒" },
    { word: "école", syll: ["É", "CO", "LE"], emoji: "🏫" },
    { word: "pomme", syll: ["POM", "ME"], emoji: "🍎" },
    { word: "tomate", syll: ["TO", "MA", "TE"], emoji: "🍅" },
    { word: "jardin", syll: ["JAR", "DIN"], emoji: "🌻" },
    { word: "cuisine", syll: ["CUI", "SINE"], emoji: "🍳" },
    { word: "fenêtre", syll: ["FE", "NÊTRE"], emoji: "🪟" },
    { word: "musique", syll: ["MU", "SIQUE"], emoji: "🎵" },
    { word: "montagne", syll: ["MON", "TAGNE"], emoji: "⛰️" },
    { word: "carotte", syll: ["CA", "ROTTE"], emoji: "🥕" },
    { word: "salade", syll: ["SA", "LADE"], emoji: "🥗" },
    { word: "biscuit", syll: ["BIS", "CUIT"], emoji: "🍪" },
    { word: "dessert", syll: ["DES", "SERT"], emoji: "🍰" },
    { word: "valise", syll: ["VA", "LISE"], emoji: "🧳" },
    { word: "cartable", syll: ["CAR", "TABLE"], emoji: "🎒" },
    { word: "classeur", syll: ["CLAS", "SEUR"], emoji: "📁" },
    { word: "piscine", syll: ["PIS", "CINE"], emoji: "🏊" },
    { word: "village", syll: ["VIL", "LAGE"], emoji: "🏘️" },
    { word: "copine", syll: ["CO", "PINE"], emoji: "🧑‍🤝‍🧑" },
    { word: "voisin", syll: ["VOI", "SIN"], emoji: "🏠" },
    { word: "rivière", syll: ["RI", "VIÈRE"], emoji: "🌊" },
    { word: "oreiller", syll: ["O", "REIL", "LER"], emoji: "🛏️" },
    { word: "pyjama", syll: ["PY", "JA", "MA"], emoji: "🌙" },
    { word: "cousin", syll: ["COU", "SIN"], emoji: "👦" },
    { word: "chameau", syll: ["CHA", "MEAU"], emoji: "🐫" },
    { word: "zèbre", syll: ["ZÈ", "BRE"], emoji: "🦓" },
    { word: "girafe", syll: ["GI", "RAFE"], emoji: "🦒" },
    { word: "crocodile", syll: ["CRO", "CO", "DILE"], emoji: "🐊" },
    { word: "serpent", syll: ["SER", "PENT"], emoji: "🐍" },
    { word: "requin", syll: ["RE", "QUIN"], emoji: "🦈" },
    { word: "dauphin", syll: ["DAU", "PHIN"], emoji: "🐬" },
    { word: "baleine", syll: ["BA", "LEINE"], emoji: "🐋" },
    { word: "pingouin", syll: ["PIN", "GOUIN"], emoji: "🐧" },
    { word: "kangourou", syll: ["KAN", "GOU", "ROU"], emoji: "🦘" },
    { word: "panda", syll: ["PAN", "DA"], emoji: "🐼" },
    { word: "koala", syll: ["KO", "A", "LA"], emoji: "🐨" },
    { word: "perroquet", syll: ["PER", "RO", "QUET"], emoji: "🦜" },
    { word: "hérisson", syll: ["HÉ", "RIS", "SON"], emoji: "🦔" },
    { word: "écureuil", syll: ["É", "CU", "REUIL"], emoji: "🐿️" },
    { word: "hippopotame", syll: ["HIP", "PO", "PO", "TAME"], emoji: "🦛" },
    { word: "méduse", syll: ["MÉ", "DUSE"], emoji: "🎐" },
    { word: "pieuvre", syll: ["PIEU", "VRE"], emoji: "🐙" },
    { word: "homard", syll: ["HO", "MARD"], emoji: "🦞" },
    { word: "moustique", syll: ["MOUS", "TIQUE"], emoji: "🦟" },
    { word: "libellule", syll: ["LI", "BEL", "LULE"], emoji: "🦟" },
    { word: "coccinelle", syll: ["COC", "CI", "NELLE"], emoji: "🐞" },
    { word: "escargot", syll: ["ES", "CAR", "GOT"], emoji: "🐌" },
    { word: "scorpion", syll: ["SCOR", "PI", "ON"], emoji: "🦂" },
    { word: "croissant", syll: ["CROIS", "SANT"], emoji: "🥐" },
    { word: "baguette", syll: ["BA", "GUETTE"], emoji: "🥖" },
    { word: "poivre", syll: ["POI", "VRE"], emoji: "🧂" },
    { word: "épinard", syll: ["É", "PI", "NARD"], emoji: "🥬" },
    { word: "brocoli", syll: ["BRO", "CO", "LI"], emoji: "🥦" },
    { word: "citrouille", syll: ["CI", "TROUILLE"], emoji: "🎃" },
    { word: "melon", syll: ["ME", "LON"], emoji: "🍈" },
    { word: "abricot", syll: ["A", "BRI", "COT"], emoji: "🍑" },
    { word: "noisette", syll: ["NOI", "SETTE"], emoji: "🌰" },
    { word: "amande", syll: ["A", "MANDE"], emoji: "🌰" },
    { word: "sandwich", syll: ["SAND", "WICH"], emoji: "🥪" },
    { word: "omelette", syll: ["O", "ME", "LETTE"], emoji: "🍳" },
    { word: "spaghetti", syll: ["SPA", "GHET", "TI"], emoji: "🍝" },
    { word: "céréales", syll: ["CÉ", "RÉ", "ALES"], emoji: "🥣" },
    { word: "caramel", syll: ["CA", "RA", "MEL"], emoji: "🍬" },
    { word: "guimauve", syll: ["GUI", "MAUVE"], emoji: "🍡" },
    { word: "sorbet", syll: ["SOR", "BET"], emoji: "🍧" },
    { word: "escalier", syll: ["ES", "CA", "LIER"], emoji: "🪜" },
    { word: "balcon", syll: ["BAL", "CON"], emoji: "🏠" },
    { word: "grenier", syll: ["GRE", "NIER"], emoji: "🏚️" },
    { word: "salon", syll: ["SA", "LON"], emoji: "🛋️" },
    { word: "couloir", syll: ["COU", "LOIR"], emoji: "🚪" },
    { word: "toilette", syll: ["TOI", "LETTE"], emoji: "🚽" },
    { word: "miroir", syll: ["MI", "ROIR"], emoji: "🪞" },
    { word: "armoire", syll: ["AR", "MOIRE"], emoji: "🚪" },
    { word: "tiroir", syll: ["TI", "ROIR"], emoji: "🗄️" },
    { word: "rideau", syll: ["RI", "DEAU"], emoji: "🪟" },
    { word: "poubelle", syll: ["POU", "BELLE"], emoji: "🗑️" },
    { word: "radio", syll: ["RA", "DIO"], emoji: "📻" },
    { word: "cascade", syll: ["CAS", "CADE"], emoji: "🌊" },
    { word: "volcan", syll: ["VOL", "CAN"], emoji: "🌋" },
    { word: "désert", syll: ["DÉ", "SERT"], emoji: "🏜️" },
    { word: "océan", syll: ["O", "CÉ", "AN"], emoji: "🌊" },
    { word: "prairie", syll: ["PRAI", "RIE"], emoji: "🌾" },
    { word: "forêt", syll: ["FO", "RÊT"], emoji: "🌲" },
    { word: "vallée", syll: ["VAL", "LÉE"], emoji: "⛰️" },
    { word: "colline", syll: ["COL", "LINE"], emoji: "⛰️" },
    { word: "caillou", syll: ["CAIL", "LOU"], emoji: "🪨" },
    { word: "coquillage", syll: ["CO", "QUIL", "LAGE"], emoji: "🐚" },
    { word: "corail", syll: ["CO", "RAIL"], emoji: "🪸" },
    { word: "tempête", syll: ["TEM", "PÊTE"], emoji: "⛈️" },
    { word: "tonnerre", syll: ["TON", "NERRE"], emoji: "⛈️" },
    { word: "orage", syll: ["O", "RAGE"], emoji: "⛈️" },
    { word: "brouillard", syll: ["BROUIL", "LARD"], emoji: "🌫️" },
    { word: "tornade", syll: ["TOR", "NADE"], emoji: "🌪️" },
    { word: "maîtresse", syll: ["MAÎ", "TRESSE"], emoji: "👩‍🏫" },
    { word: "camarade", syll: ["CA", "MA", "RADE"], emoji: "🧑‍🤝‍🧑" },
    { word: "cantine", syll: ["CAN", "TINE"], emoji: "🍽️" },
    { word: "genou", syll: ["GE", "NOU"], emoji: "🦵" },
    { word: "docteur", syll: ["DOC", "TEUR"], emoji: "👨‍⚕️" },
    { word: "hôpital", syll: ["HÔ", "PI", "TAL"], emoji: "🏥" },
    { word: "pharmacie", syll: ["PHAR", "MA", "CIE"], emoji: "💊" },
    { word: "camion", syll: ["CA", "MION"], emoji: "🚚" },
    { word: "moto", syll: ["MO", "TO"], emoji: "🏍️" },
    { word: "métro", syll: ["MÉ", "TRO"], emoji: "🚇" },
    { word: "autobus", syll: ["AU", "TO", "BUS"], emoji: "🚌" },
    { word: "écharpe", syll: ["É", "CHARPE"], emoji: "🧣" },
    { word: "collier", syll: ["COL", "LIER"], emoji: "📿" },
    { word: "bottes", syll: ["BOT", "TES"], emoji: "👢" },
    { word: "gilet", syll: ["GI", "LET"], emoji: "🦺" },
    { word: "foulard", syll: ["FOU", "LARD"], emoji: "🧣" },
    { word: "pompier", syll: ["POM", "PIER"], emoji: "👨‍🚒" },
    { word: "policier", syll: ["PO", "LI", "CIER"], emoji: "👮" },
    { word: "cuisinier", syll: ["CUI", "SI", "NIER"], emoji: "👨‍🍳" },
    { word: "boulanger", syll: ["BOU", "LAN", "GER"], emoji: "👨‍🍳" },
    { word: "musicien", syll: ["MU", "SI", "CIEN"], emoji: "🎵" },
    { word: "artiste", syll: ["AR", "TISTE"], emoji: "🎨" },
    { word: "chanteur", syll: ["CHAN", "TEUR"], emoji: "🎤" },
    { word: "danseur", syll: ["DAN", "SEUR"], emoji: "💃" },
    { word: "astronaute", syll: ["AS", "TRO", "NAUTE"], emoji: "🧑‍🚀" },
    { word: "pirate", syll: ["PI", "RATE"], emoji: "🏴‍☠️" },
    { word: "chevalier", syll: ["CHE", "VA", "LIER"], emoji: "🛡️" },
    { word: "sorcière", syll: ["SOR", "CIÈRE"], emoji: "🧙‍♀️" },
    { word: "magicien", syll: ["MA", "GI", "CIEN"], emoji: "🪄" },
    { word: "sirène", syll: ["SI", "RÈNE"], emoji: "🧜‍♀️" },
    { word: "licorne", syll: ["LI", "CORNE"], emoji: "🦄" },
    { word: "vampire", syll: ["VAM", "PIRE"], emoji: "🧛" },
    { word: "squelette", syll: ["SQUE", "LETTE"], emoji: "💀" },
    { word: "guitare", syll: ["GUI", "TARE"], emoji: "🎸" },
    { word: "piano", syll: ["PIA", "NO"], emoji: "🎹" },
    { word: "violon", syll: ["VIO", "LON"], emoji: "🎻" },
    { word: "tambour", syll: ["TAM", "BOUR"], emoji: "🥁" },
    { word: "trompette", syll: ["TROM", "PETTE"], emoji: "🎺" },
    { word: "batterie", syll: ["BAT", "TE", "RIE"], emoji: "🥁" },
    { word: "micro", syll: ["MI", "CRO"], emoji: "🎤" },
    { word: "tennis", syll: ["TEN", "NIS"], emoji: "🎾" },
    { word: "basket", syll: ["BAS", "KET"], emoji: "🏀" },
    { word: "natation", syll: ["NA", "TA", "TION"], emoji: "🏊" },
    { word: "judo", syll: ["JU", "DO"], emoji: "🥋" },
    { word: "karaté", syll: ["KA", "RA", "TÉ"], emoji: "🥋" },
    { word: "patin", syll: ["PA", "TIN"], emoji: "⛸️" },
    { word: "trottinette", syll: ["TROT", "TI", "NETTE"], emoji: "🛴" },
    { word: "dragon", syll: ["DRA", "GON"], emoji: "🐉" },
    { word: "poupée", syll: ["POU", "PÉE"], emoji: "🧸" },
    { word: "marionnette", syll: ["MA", "RION", "NETTE"], emoji: "🎭" },
    { word: "toupie", syll: ["TOU", "PIE"], emoji: "🪀" },
    { word: "matin", syll: ["MA", "TIN"], emoji: "🌅" },
    { word: "midi", syll: ["MI", "DI"], emoji: "☀️" },
    { word: "année", syll: ["AN", "NÉE"], emoji: "📅" },
    { word: "printemps", syll: ["PRIN", "TEMPS"], emoji: "🌸" },
    { word: "été", syll: ["É", "TÉ"], emoji: "☀️" },
    { word: "automne", syll: ["AU", "TOMNE"], emoji: "🍂" },
    { word: "hiver", syll: ["HI", "VER"], emoji: "❄️" },
    { word: "gentil", syll: ["GEN", "TIL"], emoji: "😊" },
    { word: "timide", syll: ["TI", "MIDE"], emoji: "😳" },
    { word: "curieux", syll: ["CU", "RIEUX"], emoji: "🧐" },
    { word: "courage", syll: ["COU", "RAGE"], emoji: "💪" },
    { word: "sourire", syll: ["SOU", "RIRE"], emoji: "😄" },
    { word: "surprise", syll: ["SUR", "PRISE"], emoji: "😮" },
    { word: "cuillère", syll: ["CUIL", "LÈRE"], emoji: "🥄" },
    { word: "fourchette", syll: ["FOUR", "CHETTE"], emoji: "🍴" },
    { word: "assiette", syll: ["AS", "SIETTE"], emoji: "🍽️" },
    { word: "serviette", syll: ["SER", "VIETTE"], emoji: "🧻" },
    { word: "casserole", syll: ["CAS", "SE", "ROLE"], emoji: "🍲" },
    { word: "poêle", syll: ["PO", "ÊLE"], emoji: "🍳" },
    { word: "bouilloire", syll: ["BOUIL", "LOIRE"], emoji: "🫖" },
    { word: "beurrier", syll: ["BEUR", "RIER"], emoji: "🧈" },
    { word: "saladier", syll: ["SA", "LA", "DIER"], emoji: "🥗" },
    { word: "tartine", syll: ["TAR", "TINE"], emoji: "🍞" },
    { word: "goûter", syll: ["GOÛ", "TER"], emoji: "🍪" },
    { word: "cabane", syll: ["CA", "BANE"], emoji: "🏚️" },
    { word: "balançoire", syll: ["BA", "LAN", "ÇOIRE"], emoji: "🎪" },
    { word: "toboggan", syll: ["TO", "BOG", "GAN"], emoji: "🛝" },
    { word: "barbecue", syll: ["BAR", "BE", "CUE"], emoji: "🍖" },
    { word: "tondeuse", syll: ["TON", "DEUSE"], emoji: "🌱" },
    { word: "brouette", syll: ["BROU", "ETTE"], emoji: "🛒" },
    { word: "arrosoir", syll: ["AR", "RO", "SOIR"], emoji: "🪣" },
    { word: "mouette", syll: ["MOU", "ETTE"], emoji: "🐦" },
    { word: "cygne", syll: ["CY", "GNE"], emoji: "🦢" },
    { word: "faisan", syll: ["FAI", "SAN"], emoji: "🦃" },
    { word: "phoque", syll: ["PHO", "QUE"], emoji: "🦭" },
    { word: "otarie", syll: ["O", "TA", "RIE"], emoji: "🦭" },
    { word: "iguane", syll: ["I", "GUANE"], emoji: "🦎" },
    { word: "caméléon", syll: ["CA", "MÉ", "LÉ", "ON"], emoji: "🦎" },
    { word: "bison", syll: ["BI", "SON"], emoji: "🦬" },
    { word: "chacal", syll: ["CHA", "CAL"], emoji: "🐺" },
    { word: "gorille", syll: ["GO", "RILLE"], emoji: "🦍" },
    { word: "paresseux", syll: ["PA", "RES", "SEUX"], emoji: "🦥" },
    { word: "chenille", syll: ["CHE", "NILLE"], emoji: "🐛" },
    { word: "fourmi", syll: ["FOUR", "MI"], emoji: "🐜" },
    { word: "sauterelle", syll: ["SAU", "TE", "RELLE"], emoji: "🦗" },
    { word: "limace", syll: ["LI", "MACE"], emoji: "🐌" },
    { word: "têtard", syll: ["TÊ", "TARD"], emoji: "🐸" },
    { word: "flamant", syll: ["FLA", "MANT"], emoji: "🦩" },
    { word: "perruche", syll: ["PER", "RUCHE"], emoji: "🦜" },
    { word: "lézard", syll: ["LÉ", "ZARD"], emoji: "🦎" },
    { word: "hamster", syll: ["HAMS", "TER"], emoji: "🐹" },
    { word: "poussin", syll: ["POUS", "SIN"], emoji: "🐥" },
    { word: "canari", syll: ["CA", "NA", "RI"], emoji: "🐦" },
    { word: "grand-père", syll: ["GRAND", "PÈRE"], emoji: "👴" },
    { word: "grand-mère", syll: ["GRAND", "MÈRE"], emoji: "👵" },
    { word: "tonton", syll: ["TON", "TON"], emoji: "👨" },
    { word: "tata", syll: ["TA", "TA"], emoji: "👩" },
    { word: "neveu", syll: ["NE", "VEU"], emoji: "🧒" },
    { word: "nièce", syll: ["NIÈ", "CE"], emoji: "👧" },
    { word: "jumeaux", syll: ["JU", "MEAUX"], emoji: "👯" },
    { word: "continent", syll: ["CON", "TI", "NENT"], emoji: "🌍" },
    { word: "capitale", syll: ["CA", "PI", "TALE"], emoji: "🏛️" },
    { word: "frontière", syll: ["FRON", "TIÈRE"], emoji: "🗺️" },
    { word: "désertique", syll: ["DÉ", "SER", "TIQUE"], emoji: "🏜️" },
    { word: "péninsule", syll: ["PÉ", "NIN", "SULE"], emoji: "🗺️" },
    { word: "agenda", syll: ["A", "GEN", "DA"], emoji: "📔" },
    { word: "calculatrice", syll: ["CAL", "CU", "LA", "TRICE"], emoji: "🧮" },
    { word: "dictionnaire", syll: ["DIC", "TION", "NAIRE"], emoji: "📕" },
    { word: "récréation", syll: ["RÉ", "CRÉ", "A", "TION"], emoji: "🎡" },
    { word: "uniforme", syll: ["U", "NI", "FORME"], emoji: "👕" },
    { word: "bicyclette", syll: ["BI", "CY", "CLETTE"], emoji: "🚲" },
    { word: "scooter", syll: ["SCOO", "TER"], emoji: "🛵" },
    { word: "caravane", syll: ["CA", "RA", "VANE"], emoji: "🚐" },
    { word: "ambulance", syll: ["AM", "BU", "LANCE"], emoji: "🚑" },
    { word: "téléphérique", syll: ["TÉ", "LÉ", "PHÉ", "RIQUE"], emoji: "🚡" },
    { word: "montgolfière", syll: ["MONT", "GOL", "FIÈRE"], emoji: "🎈" },
    { word: "pantoufle", syll: ["PAN", "TOU", "FLE"], emoji: "🥿" },
    { word: "cravate", syll: ["CRA", "VATE"], emoji: "👔" },
    { word: "chemise", syll: ["CHE", "MISE"], emoji: "👔" },
    { word: "bonnet", syll: ["BON", "NET"], emoji: "🧢" },
    { word: "cerceau", syll: ["CER", "CEAU"], emoji: "🎯" },
    { word: "jumelles", syll: ["JU", "MELLES"], emoji: "🔭" },
    { word: "boussole", syll: ["BOUS", "SOLE"], emoji: "🧭" },
    { word: "lanterne", syll: ["LAN", "TERNE"], emoji: "🏮" },
    { word: "promenade", syll: ["PRO", "ME", "NADE"], emoji: "🚶" },
    { word: "baignade", syll: ["BAI", "GNADE"], emoji: "🏊" },
    { word: "escalade", syll: ["ES", "CA", "LADE"], emoji: "🧗" },
    { word: "randonnée", syll: ["RAN", "DON", "NÉE"], emoji: "🥾" },
    { word: "voyage", syll: ["VOY", "AGE"], emoji: "🧳" },
    { word: "aventure", syll: ["A", "VEN", "TURE"], emoji: "🗺️" },
    { word: "découverte", syll: ["DÉ", "COU", "VERTE"], emoji: "🔍" },
    { word: "anniversaire", syll: ["AN", "NI", "VER", "SAIRE"], emoji: "🎂" }
  ];

  const ALL_WORDS = FERME_WORDS.concat(VILLAGE_WORDS);
  const ALL_SYLLABLES = Array.from(new Set(ALL_WORDS.flatMap(w => w.syll)));
  const LETTRES_TOTAL = FERME_WORDS.length * 2;

  // 4. Sons complexes (12 sons uniques répartis sur 56 mots)
  const SOUNDS = [
    { word: "mouton", prefix: "mout", target: "ON", suffix: "", emoji: "🐑" },
    { word: "bonbon", prefix: "b", target: "ON", suffix: "bon", emoji: "🍬" },
    { word: "ballon", prefix: "ball", target: "ON", suffix: "", emoji: "⚽" },
    { word: "savon", prefix: "sav", target: "ON", suffix: "", emoji: "🧼" },
    { word: "citron", prefix: "citr", target: "ON", suffix: "", emoji: "🍋" },
    { word: "maman", prefix: "mam", target: "AN", suffix: "", emoji: "👩" },
    { word: "enfant", prefix: "enf", target: "AN", suffix: "t", emoji: "🧒" },
    { word: "éléphant", prefix: "éléph", target: "AN", suffix: "t", emoji: "🐘" },
    { word: "grand", prefix: "gr", target: "AN", suffix: "d", emoji: "📏" },
    { word: "gant", prefix: "g", target: "AN", suffix: "t", emoji: "🧤" },
    { word: "dent", prefix: "d", target: "EN", suffix: "t", emoji: "🦷" },
    { word: "vent", prefix: "v", target: "EN", suffix: "t", emoji: "🌬️" },
    { word: "argent", prefix: "arg", target: "EN", suffix: "t", emoji: "💰" },
    { word: "parent", prefix: "par", target: "EN", suffix: "t", emoji: "👪" },
    { word: "lapin", prefix: "lap", target: "IN", suffix: "", emoji: "🐰" },
    { word: "copain", prefix: "copa", target: "IN", suffix: "", emoji: "🧑‍🤝‍🧑" },
    { word: "pain", prefix: "pa", target: "IN", suffix: "", emoji: "🥖" },
    { word: "main", prefix: "ma", target: "IN", suffix: "", emoji: "✋" },
    { word: "jardin", prefix: "jard", target: "IN", suffix: "", emoji: "🌳" },
    { word: "sapin", prefix: "sap", target: "IN", suffix: "", emoji: "🌲" },
    { word: "voiture", prefix: "v", target: "OI", suffix: "ture", emoji: "🚗" },
    { word: "toit", prefix: "t", target: "OI", suffix: "t", emoji: "🏠" },
    { word: "roi", prefix: "r", target: "OI", suffix: "", emoji: "👑" },
    { word: "poisson", prefix: "p", target: "OI", suffix: "sson", emoji: "🐟" },
    { word: "framboise", prefix: "framb", target: "OI", suffix: "se", emoji: "🍇" },
    { word: "hibou", prefix: "hib", target: "OU", suffix: "", emoji: "🦉" },
    { word: "loup", prefix: "l", target: "OU", suffix: "p", emoji: "🐺" },
    { word: "bijou", prefix: "bij", target: "OU", suffix: "", emoji: "💍" },
    { word: "doudou", prefix: "d", target: "OU", suffix: "dou", emoji: "🧸" },
    { word: "trousse", prefix: "tr", target: "OU", suffix: "sse", emoji: "🖊️" },
    { word: "fleur", prefix: "fl", target: "EU", suffix: "r", emoji: "🌸" },
    { word: "feu", prefix: "f", target: "EU", suffix: "", emoji: "🔥" },
    { word: "jeu", prefix: "j", target: "EU", suffix: "", emoji: "🎲" },
    { word: "neuf", prefix: "n", target: "EU", suffix: "f", emoji: "9️⃣" },
    { word: "cheveux", prefix: "chev", target: "EU", suffix: "x", emoji: "💇" },
    { word: "bateau", prefix: "bat", target: "EAU", suffix: "", emoji: "⛵" },
    { word: "gâteau", prefix: "gât", target: "EAU", suffix: "", emoji: "🎂" },
    { word: "chapeau", prefix: "chap", target: "EAU", suffix: "", emoji: "👒" },
    { word: "oiseau", prefix: "ois", target: "EAU", suffix: "", emoji: "🐦" },
    { word: "cadeau", prefix: "cad", target: "EAU", suffix: "", emoji: "🎁" },
    { word: "champignon", prefix: "champi", target: "GN", suffix: "on", emoji: "🍄" },
    { word: "montagne", prefix: "monta", target: "GN", suffix: "e", emoji: "⛰️" },
    { word: "araignée", prefix: "arai", target: "GN", suffix: "ée", emoji: "🕷️" },
    { word: "agneau", prefix: "a", target: "GN", suffix: "eau", emoji: "🐑" },
    { word: "papillon", prefix: "pap", target: "ILL", suffix: "on", emoji: "🦋" },
    { word: "famille", prefix: "fam", target: "ILL", suffix: "e", emoji: "👨‍👩‍👧‍👦" },
    { word: "grenouille", prefix: "grenou", target: "ILL", suffix: "e", emoji: "🐸" },
    { word: "oreille", prefix: "ore", target: "ILL", suffix: "e", emoji: "👂" },
    { word: "cheval", prefix: "", target: "CH", suffix: "eval", emoji: "🐴" },
    { word: "chat", prefix: "", target: "CH", suffix: "at", emoji: "🐱" },
    { word: "chien", prefix: "", target: "CH", suffix: "ien", emoji: "🐶" },
    { word: "chaise", prefix: "", target: "CH", suffix: "aise", emoji: "🪑" },
    { word: "maison", prefix: "m", target: "AI", suffix: "son", emoji: "🏠" },
    { word: "lait", prefix: "l", target: "AI", suffix: "t", emoji: "🥛" },
    { word: "fraise", prefix: "fr", target: "AI", suffix: "se", emoji: "🍓" },
    { word: "semaine", prefix: "sem", target: "AI", suffix: "ne", emoji: "📅" }
  ];
  const UNIQUE_SOUNDS = Array.from(new Set(SOUNDS.map(s => s.target)));

  // 5. Écriture cursive & Petites phrases (avec découpage syllabique | pour la lecture dys)
  const ATTACHEES_WORDS = [
    { word: "maison", emoji: "🏠" }, { word: "jouet", emoji: "🪀" },
    { word: "lapin", emoji: "🐰" }, { word: "nounours", emoji: "🧸" },
    { word: "chat", emoji: "🐱" }, { word: "vélo", emoji: "🚲" },
    { word: "ballon", emoji: "⚽" }, { word: "gâteau", emoji: "🎂" },
    { word: "soleil", emoji: "☀️" }, { word: "poisson", emoji: "🐟" },
    { word: "fleur", emoji: "🌸" }, { word: "robot", emoji: "🤖" },
    { word: "cadeau", emoji: "🎁" }, { word: "papillon", emoji: "🦋" },
    { word: "dinosaure", emoji: "🦖" }, { word: "fusée", emoji: "🚀" },
    { word: "tortue", emoji: "🐢" }, { word: "canard", emoji: "🦆" },
    { word: "cheval", emoji: "🐴" }, { word: "pomme", emoji: "🍎" },
    { word: "orange", emoji: "🍊" }, { word: "banane", emoji: "🍌" },
    { word: "fraise", emoji: "🍓" }, { word: "arbre", emoji: "🌳" },
    { word: "cœur", emoji: "❤️" }, { word: "étoile", emoji: "⭐" },
    { word: "bébé", emoji: "👶" }, { word: "chien", emoji: "🐶" }
  ];

  const PHRASES = [
    { text: "Le chat dort sur le lit.", syll: "Le chat dort sur le lit.", correct: "🐱", distractors: ["🐶", "🐰", "🐭"] },
    { text: "Le soleil brille dans le ciel.", syll: "Le so|leil brille dans le ciel.", correct: "☀️", distractors: ["🌧️", "⛅", "🌙"] },
    { text: "Papa lit un livre.", syll: "Pa|pa lit un li|vre.", correct: "📖", distractors: ["📺", "🎮", "⚽"] },
    { text: "La fille mange une pomme.", syll: "La fille mange une pom|me.", correct: "🍎", distractors: ["🍌", "🍇", "🍓"] },
    { text: "Le chien court dans le jardin.", syll: "Le chien court dans le jar|din.", correct: "🐶", distractors: ["🐱", "🐦", "🐴"] },
    { text: "Il pleut aujourd'hui.", syll: "Il pleut au|jour|d'hui.", correct: "🌧️", distractors: ["☀️", "❄️", "🌈"] },
    { text: "Le bébé dort dans son lit.", syll: "Le bé|bé dort dans son lit.", correct: "👶", distractors: ["🧒", "👴", "👵"] },
    { text: "Nous mangeons des pâtes.", syll: "Nous man|geons des pâ|tes.", correct: "🍝", distractors: ["🍕", "🍔", "🥗"] },
    { text: "L'oiseau vole dans le ciel.", syll: "L'oi|seau vole dans le ciel.", correct: "🐦", distractors: ["🐟", "🐴", "🐰"] },
    { text: "Le garçon joue au ballon.", syll: "Le gar|çon joue au bal|lon.", correct: "⚽", distractors: ["🎲", "🎨", "📚"] },
    { text: "Maman prépare le repas.", syll: "Ma|man pré|pare le re|pas.", correct: "🍽️", distractors: ["📚", "⚽", "🎨"] },
    { text: "Le poisson nage dans l'eau.", syll: "Le pois|son nage dans l'eau.", correct: "🐟", distractors: ["🐦", "🐰", "🐴"] },
    { text: "Les enfants jouent dans le jardin.", syll: "Les en|fants jouent dans le jar|din.", correct: "🌻", distractors: ["🏠", "🚗", "📖"] },
    { text: "Le lapin mange une carotte.", syll: "Le la|pin mange une ca|rotte.", correct: "🥕", distractors: ["🍎", "🍕", "🍬"] },
    { text: "La lune brille la nuit.", syll: "La lune brille la nuit.", correct: "🌙", distractors: ["☀️", "⭐", "☁️"] },
    { text: "Le vélo roule vite.", syll: "Le vé|lo roule vite.", correct: "🚲", distractors: ["🚗", "✈️", "⛵"] },
    { text: "La fleur pousse dans le jardin.", syll: "La fleur pousse dans le jar|din.", correct: "🌸", distractors: ["🌳", "🍃", "🌈"] },
    { text: "Le bébé sourit à sa maman.", syll: "Le bé|bé sou|rit à sa ma|man.", correct: "👶", distractors: ["👴", "🧒", "👧"] },
    { text: "Nous chantons une chanson.", syll: "Nous chan|tons une chan|son.", correct: "🎵", distractors: ["📖", "🎨", "⚽"] },
    { text: "Le chat attrape la souris.", syll: "Le chat at|trape la sou|ris.", correct: "🐭", distractors: ["🐶", "🐦", "🐰"] }
  ];

  // 6. Maths, Formes, Calendrier, Sécurité, Grammaire, Mémory
  const MATH_NAMES = ["Pierre", "Jacques", "Léo", "Emma", "Chloé", "Hugo", "Camille", "Nathan", "Léa", "Tom", "Manon", "Louis", "Sarah", "Adam"];
  const CANDY_EMOJI = "🍓";

  const MONNAIE_PIECES = [
    { value: 1, label: "1 €", type: "coin" },
    { value: 2, label: "2 €", type: "coin" },
    { value: 5, label: "5 €", type: "note" },
    { value: 10, label: "10 €", type: "note" }
  ];

  // Chaque forme porte son article ("un" / "une") pour une voix française exacte
  const SHAPES = [
    { name: "carré", art: "un" },
    { name: "rond", art: "un" },
    { name: "triangle", art: "un" },
    { name: "rectangle", art: "un" },
    { name: "étoile", art: "une" },
    { name: "cœur", art: "un" }
  ];

  const COLOR_MAP = {
    rouge: "#D93838", bleu: "#2A72B8", jaune: "#E8B923", vert: "#2E8B57",
    orange: "#D9741A", violet: "#704B9E", rose: "#D96688", marron: "#7D4E2D"
  };
  const COLOR_NAMES = Object.keys(COLOR_MAP);

  const CAL_DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const CAL_SEASONS = [
    { emoji: "☀️🏖️", correct: "Été", distractors: ["Hiver", "Automne"] },
    { emoji: "⛄❄️", correct: "Hiver", distractors: ["Été", "Printemps"] },
    { emoji: "🍂🍁", correct: "Automne", distractors: ["Printemps", "Été"] },
    { emoji: "🌸🐣", correct: "Printemps", distractors: ["Automne", "Hiver"] },
    { emoji: "🎃🦇", correct: "Automne", distractors: ["Hiver", "Été"] },
    { emoji: "🌻🍉", correct: "Été", distractors: ["Automne", "Hiver"] },
    { emoji: "☃️🧣", correct: "Hiver", distractors: ["Été", "Automne"] },
    { emoji: "🌷🐝", correct: "Printemps", distractors: ["Hiver", "Été"] }
  ];

  const SECURITE_QUESTIONS = [
    { q: "Le feu piéton est rouge. Que dois-tu faire ?", emoji: "🚦", correct: "J'attends", choices: ["Je traverse vite", "Je cours", "J'attends"] },
    { q: "Le feu piéton est vert. Que peux-tu faire ?", emoji: "🚦", correct: "Je traverse en regardant", choices: ["Je ferme les yeux", "Je traverse en regardant", "Je reste immobile"] },
    { q: "Avant de traverser, je dois toujours…", emoji: "👀", correct: "Regarder à gauche et à droite", choices: ["Courir", "Regarder à gauche et à droite", "Fermer les yeux"] },
    { q: "Où dois-tu traverser la rue ?", emoji: "🚸", correct: "Sur le passage piéton", choices: ["N'importe où", "Entre deux voitures", "Sur le passage piéton"] },
    { q: "À vélo, que dois-tu porter sur la tête ?", emoji: "🚴", correct: "Un casque", choices: ["Un chapeau", "Rien", "Un casque"] },
    { q: "Le panneau STOP signifie…", emoji: "🛑", correct: "Je m'arrête complètement", choices: ["Je ralentis un peu", "Je m'arrête complètement", "J'accélère"] },
    { q: "Pour être bien vu la nuit, je porte…", emoji: "🦺", correct: "Des vêtements avec des bandes réfléchissantes", choices: ["Des vêtements noirs", "Des vêtements avec des bandes réfléchissantes", "Rien de spécial"] },
    { q: "Dans la voiture, je dois toujours…", emoji: "🚗", correct: "Attacher ma ceinture", choices: ["Me lever", "Attacher ma ceinture", "Ouvrir la fenêtre"] },
    { q: "Un panneau triangulaire avec un point d'exclamation signifie…", emoji: "⚠️", correct: "Attention, danger", choices: ["Attention, danger", "Interdiction de passer", "Autoroute"] },
    { q: "Un panneau rond bordé de rouge signifie…", emoji: "🚫", correct: "C'est une interdiction", choices: ["C'est un parking", "C'est une autoroute", "C'est une interdiction"] },
    { q: "Sur le trottoir, je marche…", emoji: "🚶", correct: "Loin de la route", choices: ["Au milieu de la route", "Loin de la route", "En courant les yeux fermés"] },
    { q: "Avant de traverser derrière un bus arrêté, je dois…", emoji: "🚌", correct: "Être très prudent", choices: ["Traverser vite", "Être très prudent", "Ne rien faire de spécial"] }
  ];

  const GRAMMAR_WORDS = [
    { word: "chat", gender: "m", plural: "chats", emoji: "🐱" },
    { word: "chien", gender: "m", plural: "chiens", emoji: "🐶" },
    { word: "maison", gender: "f", plural: "maisons", emoji: "🏠" },
    { word: "fraise", gender: "f", plural: "fraises", emoji: "🍓" },
    { word: "ballon", gender: "m", plural: "ballons", emoji: "⚽" },
    { word: "fleur", gender: "f", plural: "fleurs", emoji: "🌸" },
    { word: "gâteau", gender: "m", plural: "gâteaux", emoji: "🎂" },
    { word: "pomme", gender: "f", plural: "pommes", emoji: "🍎" },
    { word: "vélo", gender: "m", plural: "vélos", emoji: "🚲" },
    { word: "voiture", gender: "f", plural: "voitures", emoji: "🚗" },
    { word: "soleil", gender: "m", plural: "soleils", emoji: "☀️" },
    { word: "étoile", gender: "f", plural: "étoiles", emoji: "⭐" },
    { word: "livre", gender: "m", plural: "livres", emoji: "📖" },
    { word: "école", gender: "f", plural: "écoles", emoji: "🏫" },
    { word: "chapeau", gender: "m", plural: "chapeaux", emoji: "👒" },
    { word: "tomate", gender: "f", plural: "tomates", emoji: "🍅" },
    { word: "jardin", gender: "m", plural: "jardins", emoji: "🌻" },
    { word: "lune", gender: "f", plural: "lunes", emoji: "🌙" },
    { word: "robot", gender: "m", plural: "robots", emoji: "🤖" },
    { word: "main", gender: "f", plural: "mains", emoji: "✋" },
    { word: "cheval", gender: "m", plural: "chevaux", emoji: "🐴" },
    { word: "tortue", gender: "f", plural: "tortues", emoji: "🐢" },
    { word: "canard", gender: "m", plural: "canards", emoji: "🦆" },
    { word: "souris", gender: "f", plural: "souris", emoji: "🐭" },
    { word: "mouton", gender: "m", plural: "moutons", emoji: "🐑" },
    { word: "vache", gender: "f", plural: "vaches", emoji: "🐄" },
    { word: "poisson", gender: "m", plural: "poissons", emoji: "🐟" },
    { word: "famille", gender: "f", plural: "familles", emoji: "👨‍👩‍👧‍👦" },
    { word: "arbre", gender: "m", plural: "arbres", emoji: "🌳" },
    { word: "chèvre", gender: "f", plural: "chèvres", emoji: "🐐" }
  ];

  const MEMORY_POOL = [
    { word: "chat", emoji: "🐱" }, { word: "chien", emoji: "🐶" }, { word: "lapin", emoji: "🐰" },
    { word: "cheval", emoji: "🐴" }, { word: "vache", emoji: "🐄" }, { word: "mouton", emoji: "🐑" },
    { word: "cochon", emoji: "🐷" }, { word: "poulet", emoji: "🐔" }, { word: "canard", emoji: "🦆" },
    { word: "chèvre", emoji: "🐐" }, { word: "hibou", emoji: "🦉" }, { word: "loup", emoji: "🐺" },
    { word: "ours", emoji: "🐻" }, { word: "lion", emoji: "🦁" }, { word: "tigre", emoji: "🐯" },
    { word: "éléphant", emoji: "🐘" }, { word: "singe", emoji: "🐵" }, { word: "souris", emoji: "🐭" },
    { word: "poisson", emoji: "🐟" }, { word: "papillon", emoji: "🦋" }, { word: "grenouille", emoji: "🐸" },
    { word: "tortue", emoji: "🐢" }, { word: "abeille", emoji: "🐝" }, { word: "araignée", emoji: "🕷️" },
    { word: "oiseau", emoji: "🐦" }, { word: "pomme", emoji: "🍎" }, { word: "banane", emoji: "🍌" },
    { word: "fraise", emoji: "🍓" }, { word: "raisin", emoji: "🍇" }, { word: "orange", emoji: "🍊" },
    { word: "citron", emoji: "🍋" }, { word: "pastèque", emoji: "🍉" }, { word: "cerise", emoji: "🍒" },
    { word: "ananas", emoji: "🍍" }, { word: "pêche", emoji: "🍑" }, { word: "poire", emoji: "🍐" },
    { word: "carotte", emoji: "🥕" }, { word: "tomate", emoji: "🍅" }, { word: "pain", emoji: "🥖" },
    { word: "fromage", emoji: "🧀" }, { word: "gâteau", emoji: "🎂" }, { word: "glace", emoji: "🍦" },
    { word: "bonbon", emoji: "🍬" }, { word: "chocolat", emoji: "🍫" }, { word: "pizza", emoji: "🍕" },
    { word: "lait", emoji: "🥛" }, { word: "œuf", emoji: "🥚" }, { word: "miel", emoji: "🍯" },
    { word: "maison", emoji: "🏠" }, { word: "lit", emoji: "🛏️" }, { word: "chaise", emoji: "🪑" },
    { word: "livre", emoji: "📖" }, { word: "ballon", emoji: "⚽" }, { word: "vélo", emoji: "🚲" },
    { word: "voiture", emoji: "🚗" }, { word: "bateau", emoji: "⛵" }, { word: "avion", emoji: "✈️" },
    { word: "train", emoji: "🚂" }, { word: "clé", emoji: "🔑" }, { word: "porte", emoji: "🚪" },
    { word: "horloge", emoji: "🕐" }, { word: "téléphone", emoji: "📱" }, { word: "lampe", emoji: "💡" },
    { word: "parapluie", emoji: "☂️" }, { word: "cadeau", emoji: "🎁" }, { word: "soleil", emoji: "☀️" },
    { word: "lune", emoji: "🌙" }, { word: "étoile", emoji: "⭐" }, { word: "nuage", emoji: "☁️" },
    { word: "pluie", emoji: "🌧️" }, { word: "neige", emoji: "❄️" }, { word: "arc-en-ciel", emoji: "🌈" },
    { word: "fleur", emoji: "🌸" }, { word: "arbre", emoji: "🌳" }, { word: "feuille", emoji: "🍃" },
    { word: "montagne", emoji: "⛰️" }, { word: "mer", emoji: "🌊" }, { word: "main", emoji: "✋" },
    { word: "œil", emoji: "👁️" }, { word: "oreille", emoji: "👂" }, { word: "pied", emoji: "🦶" },
    { word: "bouche", emoji: "👄" }, { word: "cœur", emoji: "❤️" }, { word: "dent", emoji: "🦷" },
    { word: "maman", emoji: "👩" }, { word: "papa", emoji: "👨" }, { word: "bébé", emoji: "👶" },
    { word: "fille", emoji: "👧" }, { word: "garçon", emoji: "🧒" }, { word: "roi", emoji: "🤴" },
    { word: "reine", emoji: "👸" }, { word: "famille", emoji: "👨‍👩‍👧‍👦" }, { word: "chapeau", emoji: "👒" },
    { word: "chaussure", emoji: "👟" }, { word: "chaussette", emoji: "🧦" }, { word: "manteau", emoji: "🧥" },
    { word: "gant", emoji: "🧤" }, { word: "robe", emoji: "👗" }, { word: "lunettes", emoji: "👓" },
    { word: "école", emoji: "🏫" }, { word: "cahier", emoji: "📓" }, { word: "crayon", emoji: "✏️" },
    { word: "clown", emoji: "🤡" }, { word: "fantôme", emoji: "👻" }, { word: "robot", emoji: "🤖" },
    { word: "fusée", emoji: "🚀" }, { word: "dinosaure", emoji: "🦖" }
  ];

  // 7. Générateur propre des nombres 1 à 500 (remplace 500 lignes manuelles)
  const FR_U = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  const FR_T = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];
  const EN_U = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const EN_T = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const NUM_ICONS = ["", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

  function frUnder100(n) {
    if (n < 20) return FR_U[n];
    if (n < 70) {
      const t = Math.floor(n / 10), u = n % 10;
      if (u === 0) return FR_T[t];
      if (u === 1) return FR_T[t] + "-et-un";
      return FR_T[t] + "-" + FR_U[u];
    }
    if (n < 80) return n === 71 ? "soixante-et-onze" : "soixante-" + FR_U[n - 60];
    if (n === 80) return "quatre-vingts";
    return "quatre-vingt-" + FR_U[n - 80];
  }
  function numToFR(n) {
    if (n < 100) return frUnder100(n);
    const h = Math.floor(n / 100), r = n % 100;
    if (h === 1) return r === 0 ? "cent" : "cent-" + frUnder100(r);
    return r === 0 ? FR_U[h] + "-cents" : FR_U[h] + "-cent-" + frUnder100(r);
  }
  function enUnder100(n) {
    if (n < 20) return EN_U[n];
    const t = Math.floor(n / 10), u = n % 10;
    return u === 0 ? EN_T[t] : EN_T[t] + "-" + EN_U[u];
  }
  function numToEN(n) {
    if (n < 100) return enUnder100(n);
    const h = Math.floor(n / 100), r = n % 100;
    return r === 0 ? EN_U[h] + " hundred" : EN_U[h] + " hundred and " + enUnder100(r);
  }
  function generateEnglishNumbers(max) {
    const out = [];
    for (let i = 1; i <= max; i++) {
      out.push({ fr: numToFR(i), en: numToEN(i), icon: i <= 10 ? NUM_ICONS[i] : String(i), num: i });
    }
    return out;
  }

  const ENGLISH_CATEGORIES = [
    { id: "famille", name: "La Famille", icon: "👨‍👩‍👧", words: [
      { fr: "papa", en: "dad", icon: "👨" }, { fr: "maman", en: "mom", icon: "👩" },
      { fr: "bébé", en: "baby", icon: "👶" }, { fr: "frère", en: "brother", icon: "👦" },
      { fr: "sœur", en: "sister", icon: "👧" }, { fr: "papy", en: "grandpa", icon: "👴" },
      { fr: "mamie", en: "grandma", icon: "👵" }, { fr: "ami", en: "friend", icon: "🧑‍🤝‍🧑" }
    ]},
    { id: "maison", name: "La Maison", icon: "🏠", words: [
      { fr: "maison", en: "house", icon: "🏠" }, { fr: "porte", en: "door", icon: "🚪" },
      { fr: "fenêtre", en: "window", icon: "🪟" }, { fr: "lit", en: "bed", icon: "🛏️" },
      { fr: "chaise", en: "chair", icon: "🪑" }, { fr: "table", en: "table", icon: "🍽️" },
      { fr: "chambre", en: "bedroom", icon: "🛌" }, { fr: "bain", en: "bath", icon: "🛁" },
      { fr: "jardin", en: "garden", icon: "🪴" }, { fr: "clé", en: "key", icon: "🔑" }
    ]},
    { id: "nature", name: "La Nature", icon: "🌳", words: [
      { fr: "soleil", en: "sun", icon: "☀️" }, { fr: "lune", en: "moon", icon: "🌙" },
      { fr: "étoile", en: "star", icon: "⭐" }, { fr: "ciel", en: "sky", icon: "🌤️" },
      { fr: "nuage", en: "cloud", icon: "☁️" }, { fr: "pluie", en: "rain", icon: "🌧️" },
      { fr: "fleur", en: "flower", icon: "🌸" }, { fr: "arbre", en: "tree", icon: "🌳" },
      { fr: "herbe", en: "grass", icon: "🌱" }, { fr: "eau", en: "water", icon: "💧" }
    ]},
    { id: "ferme", name: "La Ferme", icon: "🐄", words: [
      { fr: "vache", en: "cow", icon: "🐄" }, { fr: "cheval", en: "horse", icon: "🐴" },
      { fr: "cochon", en: "pig", icon: "🐷" }, { fr: "mouton", en: "sheep", icon: "🐑" },
      { fr: "poule", en: "hen", icon: "🐔" }, { fr: "coq", en: "rooster", icon: "🐓" },
      { fr: "canard", en: "duck", icon: "🦆" }, { fr: "chèvre", en: "goat", icon: "🐐" },
      { fr: "âne", en: "donkey", icon: "🐴" }, { fr: "lapin", en: "rabbit", icon: "🐰" }
    ]},
    { id: "animaux", name: "Petites Bêtes", icon: "🐶", words: [
      { fr: "chien", en: "dog", icon: "🐶" }, { fr: "chat", en: "cat", icon: "🐱" },
      { fr: "oiseau", en: "bird", icon: "🐦" }, { fr: "poisson", en: "fish", icon: "🐟" },
      { fr: "papillon", en: "butterfly", icon: "🦋" }, { fr: "abeille", en: "bee", icon: "🐝" }
    ]},
    { id: "cuisine", name: "La Cuisine", icon: "🍳", words: [
      { fr: "cuillère", en: "spoon", icon: "🥄" }, { fr: "fourchette", en: "fork", icon: "🍴" },
      { fr: "couteau", en: "knife", icon: "🔪" }, { fr: "assiette", en: "plate", icon: "🍽️" },
      { fr: "verre", en: "glass", icon: "🥛" }, { fr: "tasse", en: "cup", icon: "☕" },
      { fr: "casserole", en: "pot", icon: "🍲" }, { fr: "poêle", en: "pan", icon: "🍳" },
      { fr: "bol", en: "bowl", icon: "🥣" }, { fr: "théière", en: "teapot", icon: "🫖" }
    ]},
    { id: "nourriture", name: "Nourriture", icon: "🍎", words: [
      { fr: "pain", en: "bread", icon: "🍞" }, { fr: "lait", en: "milk", icon: "🥛" },
      { fr: "pomme", en: "apple", icon: "🍎" }, { fr: "banane", en: "banana", icon: "🍌" },
      { fr: "fromage", en: "cheese", icon: "🧀" }, { fr: "œuf", en: "egg", icon: "🥚" },
      { fr: "gâteau", en: "cake", icon: "🎂" }, { fr: "jus", en: "juice", icon: "🧃" },
      { fr: "miel", en: "honey", icon: "🍯" }, { fr: "biscuit", en: "cookie", icon: "🍪" }
    ]},
    { id: "corps", name: "Mon Corps", icon: "🙂", words: [
      { fr: "tête", en: "head", icon: "🙂" }, { fr: "main", en: "hand", icon: "✋" },
      { fr: "pied", en: "foot", icon: "🦶" }, { fr: "œil", en: "eye", icon: "👁️" },
      { fr: "nez", en: "nose", icon: "👃" }, { fr: "bouche", en: "mouth", icon: "👄" },
      { fr: "oreille", en: "ear", icon: "👂" }, { fr: "jambe", en: "leg", icon: "🦵" }
    ]},
    { id: "couleurs", name: "Couleurs", icon: "🎨", words: [
      { fr: "rouge", en: "red", icon: "🔴" }, { fr: "bleu", en: "blue", icon: "🔵" },
      { fr: "vert", en: "green", icon: "🟢" }, { fr: "jaune", en: "yellow", icon: "🟡" },
      { fr: "noir", en: "black", icon: "⚫" }, { fr: "blanc", en: "white", icon: "⚪" },
      { fr: "rose", en: "pink", icon: "🩷" }, { fr: "orange", en: "orange", icon: "🟠" }
    ]},
    { id: "nombres", name: "Nombres", icon: "🔢", isNumbers: true, words: generateEnglishNumbers(500) },
    { id: "vetements", name: "Vêtements", icon: "👕", words: [
      { fr: "chaussures", en: "shoes", icon: "👟" }, { fr: "chapeau", en: "hat", icon: "🧢" },
      { fr: "robe", en: "dress", icon: "👗" }, { fr: "pantalon", en: "pants", icon: "👖" },
      { fr: "chaussettes", en: "socks", icon: "🧦" }
    ]},
    { id: "jouets", name: "Les Jouets", icon: "🧸", words: [
      { fr: "jouet", en: "toy", icon: "🧸" }, { fr: "livre", en: "book", icon: "📖" },
      { fr: "ballon", en: "ball", icon: "⚽" }, { fr: "voiture", en: "car", icon: "🚗" },
      { fr: "vélo", en: "bike", icon: "🚲" }
    ]},
    { id: "politesse", name: "Politesse", icon: "👋", words: [
      { fr: "bonjour", en: "hello", icon: "👋" }, { fr: "merci", en: "thank you", icon: "🙏" },
      { fr: "au revoir", en: "bye", icon: "👋" }, { fr: "s'il te plaît", en: "please", icon: "🙏" },
      { fr: "oui", en: "yes", icon: "✅" }, { fr: "non", en: "no", icon: "❌" }
    ]}
  ];

  const ENGLISH_SENTENCES = [
    { fr: "Ton chien est très gentil.", en: "Your dog is very nice." },
    { fr: "J'adore les tartes aux fraises.", en: "I love strawberry pies." },
    { fr: "Mon chat dort sur le lit.", en: "My cat sleeps on the bed." },
    { fr: "J'aime jouer avec mes amis.", en: "I like playing with my friends." },
    { fr: "Le soleil brille aujourd'hui.", en: "The sun is shining today." },
    { fr: "Ma maman prépare le dîner.", en: "My mom is making dinner." },
    { fr: "Nous mangeons une pizza.", en: "We are eating a pizza." },
    { fr: "Mon papa lit un livre.", en: "My dad reads a book." },
    { fr: "J'ai un joli ballon rouge.", en: "I have a nice red ball." },
    { fr: "Le petit oiseau chante.", en: "The little bird sings." },
    { fr: "Tu es mon meilleur ami.", en: "You are my best friend." },
    { fr: "Elle aime les fleurs roses.", en: "She likes pink flowers." },
    { fr: "Il joue au football.", en: "He plays football." },
    { fr: "Nous sommes très heureux.", en: "We are very happy." },
    { fr: "J'ai froid ce matin.", en: "I am cold this morning." },
    { fr: "Le gâteau est délicieux.", en: "The cake is delicious." },
    { fr: "Mon frère aime les dinosaures.", en: "My brother likes dinosaurs." },
    { fr: "Ma sœur chante une chanson.", en: "My sister sings a song." },
    { fr: "Les enfants jouent dehors.", en: "The children play outside." },
    { fr: "J'aime beaucoup les vacances.", en: "I really like the holidays." },
    { fr: "Le chien court vite.", en: "The dog runs fast." },
    { fr: "Ma maison est très grande.", en: "My house is very big." },
    { fr: "J'ai un nouveau vélo.", en: "I have a new bike." },
    { fr: "Il fait beau aujourd'hui.", en: "The weather is nice today." },
    { fr: "Bonjour, comment vas-tu ?", en: "Hello, how are you?" },
    { fr: "Merci beaucoup pour le cadeau.", en: "Thank you very much for the gift." },
    { fr: "Je m'appelle Léa.", en: "My name is Léa." },
    { fr: "J'ai sept ans.", en: "I am seven years old." },
    { fr: "Où est mon livre ?", en: "Where is my book?" },
    { fr: "Je ne comprends pas.", en: "I don't understand." },
    { fr: "Peux-tu m'aider, s'il te plaît ?", en: "Can you help me, please?" },
    { fr: "C'est mon anniversaire aujourd'hui.", en: "It's my birthday today." },
    { fr: "Mon école est très jolie.", en: "My school is very nice." },
    { fr: "J'aime dessiner des animaux.", en: "I like drawing animals." },
    { fr: "Ma copine habite près de chez moi.", en: "My friend lives near my house." },
    { fr: "Nous allons à la piscine.", en: "We are going to the pool." },
    { fr: "Le poisson nage dans l'eau bleue.", en: "The fish swims in the blue water." },
    { fr: "J'ai perdu mon chapeau.", en: "I lost my hat." },
    { fr: "Elle porte une robe rouge.", en: "She is wearing a red dress." },
    { fr: "Nous regardons un dessin animé.", en: "We are watching a cartoon." },
    { fr: "Mon papa conduit une voiture bleue.", en: "My dad drives a blue car." },
    { fr: "J'aime beaucoup le chocolat chaud.", en: "I really like hot chocolate." },
    { fr: "Le chat noir dort sous la table.", en: "The black cat sleeps under the table." },
    { fr: "Nous jouons dans le jardin.", en: "We are playing in the garden." },
    { fr: "Mon petit frère aime les trains.", en: "My little brother likes trains." },
    { fr: "Il neige beaucoup en hiver.", en: "It snows a lot in winter." },
    { fr: "Ma grand-mère fait des gâteaux.", en: "My grandmother makes cakes." },
    { fr: "Je bois du lait chaque matin.", en: "I drink milk every morning." },
    { fr: "Le petit garçon aime les fusées.", en: "The little boy likes rockets." },
    { fr: "J'aime lire des histoires le soir.", en: "I like reading stories at night." }
  ];

  // On expose toutes les données proprement sous un seul objet global
  window.RoyaumeData = {
    CHAPTERS, GAMES, ALPHABET, VOWELS, CONSONANTS,
    FERME_WORDS, VILLAGE_WORDS, ALL_WORDS, ALL_SYLLABLES, LETTRES_TOTAL,
    SOUNDS, UNIQUE_SOUNDS, MATH_NAMES, CANDY_EMOJI, ATTACHEES_WORDS,
    PHRASES, SHAPES, COLOR_MAP, COLOR_NAMES, ENGLISH_CATEGORIES,
    ENGLISH_SENTENCES, MEMORY_POOL, MONNAIE_PIECES, CAL_DAYS,
    CAL_SEASONS, SECURITE_QUESTIONS, GRAMMAR_WORDS
  };
})();
