/* =========================================================
   CORE.JS — SAUVEGARDE, DÉFI DU JOUR, RANGS, AUDIO, MASCOTTE
   ========================================================= */
(function () {
  "use strict";

  const D = window.RoyaumeData;
  const STORAGE_KEY = "royaume-des-lettres-v2";

  const SOUND_TTS = {
    ON:  "on",
    AN:  "an",
    EN:  "en",
    IN:  "ain",
    OI:  "oie",
    OU:  "où",
    EU:  "eux",
    EAU: "eau",
    GN:  "gneu",
    ILL: "yeu",
    CH:  "cheu",
    AI:  "haie"
  };

  const RANKS = [
    { min: 0,   icon: "🌱", title: "Apprenti Explorateur", next: 25 },
    { min: 25,  icon: "🧭", title: "Voyageur des Lettres", next: 75 },
    { min: 75,  icon: "🛡️", title: "Gardien des Mots",     next: 150 },
    { min: 150, icon: "👑", title: "Champion du Royaume",  next: 300 },
    { min: 300, icon: "🌟", title: "Grand Maître des Lettres", next: null }
  ];

  const DAILY_POOL_FR = ["chateau", "voyelles", "sons", "lettres", "ferme", "village", "melange", "memory", "phrases", "dragcursive", "attachees", "grammaire"];
  const DAILY_POOL_MATH = ["compter", "calculs", "panier", "monnaie"];
  const DAILY_POOL_MORE = ["calendrier", "securite", "heure", "formes", "anglais", "anglaisphrases", "chant"];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function pick(n) {
    return Math.floor(Math.random() * n);
  }
  function buildLettresDeck() {
    const deck = [];
    D.FERME_WORDS.forEach((_, i) => {
      deck.push({ idx: i, caseMode: "upper" });
      deck.push({ idx: i, caseMode: "lower" });
    });
    return shuffle(deck);
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getDailyMissions() {
    const key = getTodayKey();
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    return [
      DAILY_POOL_FR[hash % DAILY_POOL_FR.length],
      DAILY_POOL_MATH[(hash >> 3) % DAILY_POOL_MATH.length],
      DAILY_POOL_MORE[(hash >> 6) % DAILY_POOL_MORE.length]
    ];
  }

  function getRank(stars) {
    let current = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
      if (stars >= RANKS[i].min) current = RANKS[i];
    }
    return current;
  }

  function createFreshState() {
    return {
      stars: 0,
      volume: 1,
      voiceURI: "",
      childName: "",
      lastGame: null,
      fastAnswers: 0,
      daily:          { date: getTodayKey(), done: [], bonusClaimed: false },
      chateau:        { order: shuffle(D.ALPHABET), index: 0, stars: 0 },
      ferme:          { order: shuffle(D.FERME_WORDS.map((_, i) => i)), index: 0, stars: 0 },
      village:        { order: shuffle(D.VILLAGE_WORDS.map((_, i) => i)), index: 0, stars: 0 },
      lettres:        { order: buildLettresDeck(), index: 0, stars: 0 },
      voyelles:       { phase: "vowels", foundVowels: [], foundConsonants: [], stars: 0 },
      melange:        { order: shuffle(D.ALL_WORDS.map((_, i) => i)), index: 0, stars: 0 },
      sons:           { queue: shuffle(D.SOUNDS.map((_, i) => i)), pos: 0, fastSet: [], stars: 0, sessionStart: Date.now() },
      compter:        { stars: 0, expertUnlocked: false },
      calculs:        { stars: 0, roundsThisSession: 0 },
      attachees:      { order: shuffle(D.ATTACHEES_WORDS.map((_, i) => i)), index: 0, stars: 0 },
      dragcursive:    { order: shuffle(D.ATTACHEES_WORDS.map((_, i) => i)), index: 0, stars: 0 },
      phrases:        { order: shuffle(D.PHRASES.map((_, i) => i)), index: 0, stars: 0 },
      heure:          { order: shuffle(Array.from({ length: 12 }, (_, i) => i + 1)), index: 0, stars: 0 },
      formes:         { stars: 0, roundsThisSession: 0 },
      memory:         { stars: 0 },
      chant:          { stars: 0 },
      anglais:        { currentCat: D.ENGLISH_CATEGORIES[0].id, numberRange: 0, stars: 0, discovered: [] },
      anglaisphrases: { stars: 0, discovered: [] },
      panier:         { stars: 0, roundsThisSession: 0 },
      monnaie:        { stars: 0, roundsThisSession: 0 },
      calendrier:     { joursDone: false, joursStars: 0, saisonsOrder: shuffle(D.CAL_SEASONS.map((_, i) => i)), saisonsIndex: 0, saisonsStars: 0 },
      securite:       { index: 0, stars: 0 },
      grammaire:      { stars: 0, roundsThisSession: 0 }
    };
  }

  let state = createFreshState();
  let lastSavedStars = 0;

  function ensureDailyFresh() {
    const today = getTodayKey();
    if (!state.daily || state.daily.date !== today) {
      state.daily = { date: today, done: [], bonusClaimed: false };
    }
  }

  function claimDailyBonus() {
    ensureDailyFresh();
    const missions = getDailyMissions();
    const allDone = missions.every(id => state.daily.done.includes(id));
    if (!allDone || state.daily.bonusClaimed) return false;
    state.daily.bonusClaimed = true;
    state.stars += 10;
    lastSavedStars = state.stars;
    saveProgress();
    return true;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      state.stars = s.stars || 0;
      lastSavedStars = state.stars;
      if (typeof s.volume === "number" && s.volume >= 0 && s.volume <= 1.5) state.volume = s.volume;
      if (typeof s.voiceURI === "string") state.voiceURI = s.voiceURI;
      if (typeof s.childName === "string") state.childName = s.childName.slice(0, 24);
      if (s.lastGame && D.GAMES[s.lastGame]) state.lastGame = s.lastGame;
      state.fastAnswers = s.fastAnswers || 0;

      if (s.daily && s.daily.date === getTodayKey()) {
        state.daily = {
          date: s.daily.date,
          done: Array.isArray(s.daily.done) ? s.daily.done : [],
          bonusClaimed: !!s.daily.bonusClaimed
        };
      } else {
        ensureDailyFresh();
      }

      state.chateau.index = Math.min(s.chateauIndex || 0, D.ALPHABET.length);
      state.chateau.stars = s.chateauStars || 0;
      state.ferme.index = Math.min(s.fermeIndex || 0, D.FERME_WORDS.length);
      state.ferme.stars = s.fermeStars || 0;
      state.village.index = Math.min(s.villageIndex || 0, D.VILLAGE_WORDS.length);
      state.village.stars = s.villageStars || 0;
      state.lettres.index = Math.min(s.lettresIndex || 0, D.LETTRES_TOTAL);
      state.lettres.stars = s.lettresStars || 0;
      state.melange.index = Math.min(s.melangeIndex || 0, D.ALL_WORDS.length);
      state.melange.stars = s.melangeStars || 0;
      state.attachees.index = Math.min(s.attacheesIndex || 0, D.ATTACHEES_WORDS.length);
      state.attachees.stars = s.attacheesStars || 0;
      state.dragcursive.index = Math.min(s.dragcursiveIndex || 0, D.ATTACHEES_WORDS.length);
      state.dragcursive.stars = s.dragcursiveStars || 0;
      state.phrases.index = Math.min(s.phrasesIndex || 0, D.PHRASES.length);
      state.phrases.stars = s.phrasesStars || 0;
      state.heure.index = Math.min(s.heureIndex || 0, 12);
      state.heure.stars = s.heureStars || 0;
      state.securite.index = Math.min(s.securiteIndex || 0, D.SECURITE_QUESTIONS.length);
      state.securite.stars = s.securiteStars || 0;

      if (s.voyelles) {
        state.voyelles.phase = s.voyelles.phase || "vowels";
        state.voyelles.foundVowels = (s.voyelles.foundVowels || []).filter(l => D.VOWELS.includes(l));
        state.voyelles.foundConsonants = (s.voyelles.foundConsonants || []).filter(l => D.CONSONANTS.includes(l));
        state.voyelles.stars = s.voyelles.stars || 0;
      }
      if (s.sons) {
        state.sons.fastSet = (s.sons.fastSet || []).filter(t => D.UNIQUE_SOUNDS.includes(t));
        state.sons.stars = s.sons.stars || 0;
      }
      if (s.compter) {
        state.compter.stars = s.compter.stars || 0;
        state.compter.expertUnlocked = !!s.compter.expertUnlocked;
      }
      if (s.anglais) {
        const validCats = D.ENGLISH_CATEGORIES.map(c => c.id);
        state.anglais.currentCat = validCats.includes(s.anglais.currentCat) ? s.anglais.currentCat : D.ENGLISH_CATEGORIES[0].id;
        state.anglais.stars = s.anglais.stars || 0;
        state.anglais.discovered = Array.isArray(s.anglais.discovered) ? s.anglais.discovered : [];
      }
      if (s.anglaisphrases) {
        state.anglaisphrases.stars = s.anglaisphrases.stars || 0;
        state.anglaisphrases.discovered = Array.isArray(s.anglaisphrases.discovered) ? s.anglaisphrases.discovered : [];
      }
      if (s.calendrier) {
        state.calendrier.joursDone = !!s.calendrier.joursDone;
        state.calendrier.joursStars = s.calendrier.joursStars || 0;
        state.calendrier.saisonsIndex = Math.min(s.calendrier.saisonsIndex || 0, D.CAL_SEASONS.length);
        state.calendrier.saisonsStars = s.calendrier.saisonsStars || 0;
      }
      state.calculs.stars = s.calculsStars || 0;
      state.formes.stars = s.formesStars || 0;
      state.memory.stars = s.memoryStars || 0;
      state.chant.stars = s.chantStars || 0;
      state.panier.stars = s.panierStars || 0;
      state.monnaie.stars = s.monnaieStars || 0;
      state.grammaire.stars = s.grammaireStars || 0;
    } catch (e) {}
  }

  function saveProgress() {
    ensureDailyFresh();
    if (state.stars > lastSavedStars && state.lastGame) {
      const missions = getDailyMissions();
      if (missions.includes(state.lastGame) && !state.daily.done.includes(state.lastGame)) {
        state.daily.done.push(state.lastGame);
      }
    }
    lastSavedStars = state.stars;

    try {
      const payload = {
        stars: state.stars,
        volume: state.volume,
        voiceURI: state.voiceURI,
        childName: state.childName,
        lastGame: state.lastGame,
        fastAnswers: state.fastAnswers,
        daily: state.daily,
        chateauIndex: state.chateau.index, chateauStars: state.chateau.stars,
        fermeIndex: state.ferme.index, fermeStars: state.ferme.stars,
        villageIndex: state.village.index, villageStars: state.village.stars,
        lettresIndex: state.lettres.index, lettresStars: state.lettres.stars,
        melangeIndex: state.melange.index, melangeStars: state.melange.stars,
        attacheesIndex: state.attachees.index, attacheesStars: state.attachees.stars,
        dragcursiveIndex: state.dragcursive.index, dragcursiveStars: state.dragcursive.stars,
        phrasesIndex: state.phrases.index, phrasesStars: state.phrases.stars,
        heureIndex: state.heure.index, heureStars: state.heure.stars,
        securiteIndex: state.securite.index, securiteStars: state.securite.stars,
        voyelles: state.voyelles,
        sons: { fastSet: state.sons.fastSet, stars: state.sons.stars },
        compter: state.compter,
        anglais: { currentCat: state.anglais.currentCat, stars: state.anglais.stars, discovered: state.anglais.discovered },
        anglaisphrases: state.anglaisphrases,
        calendrier: {
          joursDone: state.calendrier.joursDone,
          joursStars: state.calendrier.joursStars,
          saisonsIndex: state.calendrier.saisonsIndex,
          saisonsStars: state.calendrier.saisonsStars
        },
        calculsStars: state.calculs.stars,
        formesStars: state.formes.stars,
        memoryStars: state.memory.stars,
        chantStars: state.chant.stars,
        panierStars: state.panier.stars,
        monnaieStars: state.monnaie.stars,
        grammaireStars: state.grammaire.stars
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function resetGameProgress(gameId) {
    if (gameId === "chateau")     { state.chateau.index = 0; state.chateau.order = shuffle(D.ALPHABET); }
    if (gameId === "ferme")       { state.ferme.index = 0; state.ferme.order = shuffle(D.FERME_WORDS.map((_, i) => i)); }
    if (gameId === "village")     { state.village.index = 0; state.village.order = shuffle(D.VILLAGE_WORDS.map((_, i) => i)); }
    if (gameId === "lettres")     { state.lettres.index = 0; state.lettres.order = buildLettresDeck(); }
    if (gameId === "melange")     { state.melange.index = 0; state.melange.order = shuffle(D.ALL_WORDS.map((_, i) => i)); }
    if (gameId === "voyelles")    { state.voyelles.phase = "vowels"; state.voyelles.foundVowels = []; state.voyelles.foundConsonants = []; }
    if (gameId === "sons")        { state.sons.fastSet = []; state.sons.pos = 0; state.sons.queue = shuffle(D.SOUNDS.map((_, i) => i)); }
    if (gameId === "attachees")   { state.attachees.index = 0; state.attachees.order = shuffle(D.ATTACHEES_WORDS.map((_, i) => i)); }
    if (gameId === "dragcursive") { state.dragcursive.index = 0; state.dragcursive.order = shuffle(D.ATTACHEES_WORDS.map((_, i) => i)); }
    if (gameId === "phrases")     { state.phrases.index = 0; state.phrases.order = shuffle(D.PHRASES.map((_, i) => i)); }
    if (gameId === "heure")       { state.heure.index = 0; state.heure.order = shuffle(Array.from({ length: 12 }, (_, i) => i + 1)); }
    if (gameId === "securite")    { state.securite.index = 0; }
    if (gameId === "calendrier")  { state.calendrier.saisonsIndex = 0; state.calendrier.saisonsOrder = shuffle(D.CAL_SEASONS.map((_, i) => i)); }
    saveProgress();
  }

  function resetAllProgress() {
    const keepVol = state.volume;
    const keepName = state.childName;
    const keepVoice = state.voiceURI;
    state = createFreshState();
    state.volume = keepVol;
    state.childName = keepName;
    state.voiceURI = keepVoice;
    lastSavedStars = 0;
    saveProgress();
  }

  const activeTimeouts = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }
  function stopActivity() {
    activeTimeouts.forEach(id => clearTimeout(id));
    activeTimeouts.clear();
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  let currentUtterance = null;
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function getFrenchVoices() {
    try {
      if (!("speechSynthesis" in window)) return [];
      return window.speechSynthesis.getVoices()
        .filter(v => v.lang && v.lang.toLowerCase().startsWith("fr"));
    } catch (e) {
      return [];
    }
  }

  function pickBestFrenchVoice() {
    const voices = getFrenchVoices();
    if (!voices.length) return null;

    if (state.voiceURI) {
      const chosen = voices.find(v => v.voiceURI === state.voiceURI);
      if (chosen) return chosen;
    }

    function score(v) {
      const n = (v.name || "").toLowerCase();
      let s = 0;
      if (v.lang.toLowerCase() === "fr-fr") s += 15;
      if (/natural|neural|online|google|premium|enhanced|siri/.test(n)) s += 35;
      if (/denise|eloise|vivienne|henri|thomas|amelie|audrey|remy/.test(n)) s += 12;
      if (/espeak|robot|compact/.test(n)) s -= 20;
      return s;
    }

    return voices.slice().sort((a, b) => score(b) - score(a))[0];
  }

  function pickBestEnglishVoice() {
    try {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices()
        .filter(v => v.lang && v.lang.toLowerCase().startsWith("en"));
      if (!voices.length) return null;

      function score(v) {
        const n = (v.name || "").toLowerCase();
        const lang = v.lang.toLowerCase();
        let s = 0;
        if (lang === "en-gb") s += 20;
        else if (lang === "en-us") s += 12;
        if (/natural|neural|online|google|premium|enhanced|siri/.test(n)) s += 35;
        if (/libby|sonia|ryan|hazel|george|samantha|daniel|karen/.test(n)) s += 10;
        if (/espeak|robot|compact/.test(n)) s -= 20;
        return s;
      }

      return voices.slice().sort((a, b) => score(b) - score(a))[0];
    } catch (e) {
      return null;
    }
  }

  function speak(text, rate) {
    try {
      if (!("speechSynthesis" in window) || state.volume === 0) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      u.rate = rate || 0.85;
      u.pitch = 1.0;
      u.volume = Math.min(1, state.volume);
      const fr = pickBestFrenchVoice();
      if (fr) u.voice = fr;
      currentUtterance = u;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function speakCompanion(text) {
    try {
      if (!("speechSynthesis" in window) || state.volume === 0) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      u.rate = 0.96;
      u.pitch = 1.08;
      u.volume = Math.min(1, state.volume);
      const fr = pickBestFrenchVoice();
      if (fr) u.voice = fr;
      currentUtterance = u;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function speakSound(target) {
    const phonetic = SOUND_TTS[target] || target.toLowerCase();
    speak(phonetic, 0.72);
  }

  function speakEnglish(text, rate) {
    try {
      if (!("speechSynthesis" in window) || state.volume === 0) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const enVoice = pickBestEnglishVoice();
      u.lang = enVoice ? enVoice.lang : "en-GB";
      if (enVoice) u.voice = enVoice;
      u.rate = rate || 0.76;
      u.pitch = 1.0;
      u.volume = Math.min(1, state.volume);
      currentUtterance = u;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function speakEnglishTwice(text) {
    try {
      if (!("speechSynthesis" in window) || state.volume === 0) return;
      window.speechSynthesis.cancel();
      const enVoice = pickBestEnglishVoice();
      const make = () => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = enVoice ? enVoice.lang : "en-GB";
        if (enVoice) u.voice = enVoice;
        u.rate = 0.78;
        u.pitch = 1.0;
        u.volume = Math.min(1, state.volume);
        return u;
      };
      const u1 = make();
      const u2 = make();
      currentUtterance = u1;
      u1.onend = () => later(() => {
        try {
          currentUtterance = u2;
          window.speechSynthesis.speak(u2);
        } catch (e) {}
      }, 360);
      window.speechSynthesis.speak(u1);
    } catch (e) {}
  }

  function playChime() {
    try {
      if (state.volume === 0) return;
      const ctx = ensureAudioCtx();
      const notes = [523.25, 659.25, 783.99];
      const vol = Math.min(0.35, 0.22 * state.volume);
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.08;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    } catch (e) {}
  }

  function playOops() {
    try {
      if (state.volume === 0) return;
      const ctx = ensureAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(175, t + 0.14);
      gain.gain.setValueAtTime(Math.min(0.28, 0.18 * state.volume), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    } catch (e) {}
  }

  function playClap(times) {
    try {
      if (state.volume === 0) return;
      const ctx = ensureAudioCtx();
      const n = times || 3;
      const clapGain = Math.min(0.85, 0.4 * state.volume);
      for (let i = 0; i < n; i++) {
        const start = ctx.currentTime + i * 0.11;
        const size = Math.floor(ctx.sampleRate * 0.055);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let j = 0; j < size; j++) data[j] = (Math.random() * 2 - 1) * (1 - j / size);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1800;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(clapGain, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + 0.055);
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        src.start(start);
        src.stop(start + 0.06);
      }
    } catch (e) {}
  }

  const PRAISE = [
    "Bravo !", "Super bien joué !", "Tu as trouvé !",
    "Génial, continue comme ça !", "Trop fort !", "Magnifique !"
  ];
  const ENCOURAGE = [
    "Presque ! On réessaie ensemble.",
    "Pas celle-là, essaie une autre !",
    "Tu y es presque, je te fais confiance !",
    "Petite erreur, ce n'est pas grave !"
  ];

  function companionHTML() {
    return `
      <div class="companion-wrap" aria-hidden="true">
        <div class="companion idle" id="companion">
          <svg viewBox="0 0 120 120" width="90" height="90">
            <path d="M22 46 Q60 4 98 46 Q90 20 60 16 Q30 20 22 46Z" fill="#7D4E2D"/>
            <circle cx="60" cy="14" r="6" fill="#F6D57E"/>
            <circle cx="60" cy="66" r="41" fill="#F5CB8C" stroke="#D9A86C" stroke-width="2"/>
            <circle cx="34" cy="76" r="7" fill="#F09EA0" opacity="0.6"/>
            <circle cx="86" cy="76" r="7" fill="#F09EA0" opacity="0.6"/>
            <g class="companion-eyes">
              <circle cx="45" cy="62" r="5.5" fill="#241C15"/>
              <circle cx="43.5" cy="60.5" r="1.8" fill="#FFFFFF"/>
              <circle cx="75" cy="62" r="5.5" fill="#241C15"/>
              <circle cx="73.5" cy="60.5" r="1.8" fill="#FFFFFF"/>
            </g>
            <path id="companionMouth" d="M44 80 Q60 95 76 80" stroke="#241C15" stroke-width="4" fill="none" stroke-linecap="round"/>
          </svg>
          <div class="companion-hands" id="companionHands">👏</div>
        </div>
      </div>
    `;
  }

  function withChildName(line) {
    if (!state.childName || Math.random() > 0.45) return line;
    return line.replace("!", ", " + state.childName + " !");
  }

  function reactCorrect(customLine, clapTimes) {
    const c = document.getElementById("companion");
    const hands = document.getElementById("companionHands");
    const bubble = document.getElementById("bubble");
    const mouth = document.getElementById("companionMouth");
    if (c) { c.classList.remove("idle", "oops"); c.classList.add("clapping"); }
    if (mouth) mouth.setAttribute("d", "M42 78 Q60 98 78 78");
    if (hands) { hands.classList.add("show"); later(() => hands.classList.remove("show"), 950); }
    playChime();
    if (clapTimes && clapTimes >= 4) playClap(clapTimes);
    const line = customLine || withChildName(PRAISE[pick(PRAISE.length)]);
    if (bubble) bubble.textContent = line;
    speakCompanion(line);
  }

  function reactWrong() {
    const c = document.getElementById("companion");
    const bubble = document.getElementById("bubble");
    const mouth = document.getElementById("companionMouth");
    if (c) {
      c.classList.remove("idle", "clapping");
      c.classList.add("oops");
      later(() => { c.classList.remove("oops"); c.classList.add("idle"); }, 500);
    }
    if (mouth) {
      mouth.setAttribute("d", "M48 84 Q60 79 72 84");
      later(() => mouth.setAttribute("d", "M44 80 Q60 95 76 80"), 900);
    }
    playOops();
    const line = ENCOURAGE[pick(ENCOURAGE.length)];
    if (bubble) bubble.textContent = line;
    speakCompanion(line);
  }

  function burstStars(anchorEl) {
    const stage = document.getElementById("stage");
    if (!stage || !anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const sRect = stage.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      const s = document.createElement("div");
      s.className = "burst";
      s.textContent = "⭐";
      s.style.left = (rect.left - sRect.left + rect.width / 2 + (pick(36) - 18)) + "px";
      s.style.top = (rect.top - sRect.top + (pick(20) - 10)) + "px";
      stage.appendChild(s);
      later(() => s.remove(), 850);
    }
  }

  function launchConfetti() {
    const colors = ["#41549B", "#D45A40", "#2C8E66", "#D99B26", "#287BB8", "#F6D57E"];
    for (let i = 0; i < 32; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = (Math.random() * 100) + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.6) + "s";
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2900);
    }
  }

  function attachDrag(tile, slotSelector, onDropCallback) {
    tile.addEventListener("pointerdown", (e) => {
      if (tile.classList.contains("placed")) return;
      e.preventDefault();
      const rect = tile.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      try { tile.setPointerCapture(e.pointerId); } catch (err) {}

      tile.classList.add("dragging");
      tile.style.width = rect.width + "px";
      tile.style.height = rect.height + "px";
      tile.style.left = rect.left + "px";
      tile.style.top = rect.top + "px";

      function cleanup() {
        tile.removeEventListener("pointermove", onMove);
        tile.removeEventListener("pointerup", onUp);
        tile.removeEventListener("pointercancel", onCancel);
        tile.classList.remove("dragging");
        tile.style.width = "";
        tile.style.height = "";
        tile.style.left = "";
        tile.style.top = "";
      }
      function onMove(ev) {
        tile.style.left = (ev.clientX - offsetX) + "px";
        tile.style.top = (ev.clientY - offsetY) + "px";
      }
      function onCancel() { cleanup(); }
      function onUp(ev) {
        cleanup();
        tile.style.visibility = "hidden";
        const dropEl = document.elementFromPoint(ev.clientX, ev.clientY);
        tile.style.visibility = "";
        const slot = dropEl ? dropEl.closest(slotSelector) : null;
        onDropCallback(tile, slot);
      }

      tile.addEventListener("pointermove", onMove);
      tile.addEventListener("pointerup", onUp);
      tile.addEventListener("pointercancel", onCancel);
    });
  }

  function renderSyllableText(syllString) {
    return syllString.split(" ").map(word => {
      if (!word.includes("|")) return word;
      return word.split("|").map((part, idx) =>
        `<span class="${idx % 2 === 0 ? "syl-a" : "syl-b"}">${part}</span>`
      ).join("");
    }).join(" ");
  }

  function formatTimeFR(hour, minute) {
    if (hour === 12 && minute === 0) return "midi";
    if (hour === 12 && minute === 30) return "midi et demie";
    const h = hour + (hour > 1 ? " heures" : " heure");
    return minute === 30 ? h + " et demie" : h;
  }

  function shapeSVG(shapeName, color) {
    const v = 'viewBox="0 0 100 100" width="128" height="128" role="img" aria-label="Forme à identifier"';
    if (shapeName === "carré")     return `<svg ${v}><rect x="15" y="15" width="70" height="70" rx="10" fill="${color}"/></svg>`;
    if (shapeName === "rectangle") return `<svg ${v}><rect x="6" y="28" width="88" height="44" rx="10" fill="${color}"/></svg>`;
    if (shapeName === "rond")      return `<svg ${v}><circle cx="50" cy="50" r="38" fill="${color}"/></svg>`;
    if (shapeName === "triangle")  return `<svg ${v}><polygon points="50,12 90,85 10,85" fill="${color}"/></svg>`;
    if (shapeName === "étoile")    return `<svg ${v}><polygon points="50,8 61,37 92,37 67,56 76,86 50,68 24,86 33,56 8,37 39,37" fill="${color}"/></svg>`;
    if (shapeName === "cœur")      return `<svg ${v}><path d="M50 85 C20 60 8 40 8 25 C8 10 22 2 35 8 C43 12 48 20 50 27 C52 20 57 12 65 8 C78 2 92 10 92 25 C92 40 80 60 50 85 Z" fill="${color}"/></svg>`;
    return "";
  }

  function renderGameHeader(gameId, pct, stars, backTarget) {
    const game = D.GAMES[gameId];
    const chap = D.CHAPTERS.find(c => c.id === game.chapter);
    const barColor = chap ? chap.color : "var(--ch-lettres-2)";
    const target = backTarget || ("chapter:" + game.chapter);
    const barHTML = typeof pct === "number"
      ? `<div class="progress-track"><div class="progress-fill" id="gameProgress" style="width:${pct}%; background:${barColor};"></div></div>`
      : `<div style="flex:1"></div>`;
    return `
      <div class="game-header">
        <button class="icon-btn" id="backBtn" data-back="${target}" aria-label="Retour">←</button>
        ${barHTML}
        <div class="round-stars" id="roundStars">⭐ ${stars}</div>
      </div>
    `;
  }

  function bindBackButton() {
    const btn = document.getElementById("backBtn");
    if (btn && window.RoyaumeApp) {
      btn.addEventListener("click", () => window.RoyaumeApp.go(btn.getAttribute("data-back")));
    }
  }

  function showComplete(emoji, title, msg, gameId, onReplay) {
    playChime();
    playClap(5);
    launchConfetti();
    const game = D.GAMES[gameId];
    const backTarget = game ? "chapter:" + game.chapter : "map";

    const overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true">
        <div class="big-emoji">${emoji}</div>
        <h2>${title}</h2>
        <p>${msg}</p>
        <div class="overlay-btns">
          <button class="primary-btn" id="ovReplay">🔄 Rejouer</button>
          <button class="secondary-btn" id="ovBack">Retour au chapitre</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    speakCompanion(title + " ! Bravo, je suis super fier de toi !");
    document.getElementById("ovReplay").addEventListener("click", () => {
      overlay.remove();
      resetGameProgress(gameId);
      if (onReplay) onReplay();
      else if (window.RoyaumeApp) window.RoyaumeApp.go(gameId);
    });
    document.getElementById("ovBack").addEventListener("click", () => {
      overlay.remove();
      if (window.RoyaumeApp) window.RoyaumeApp.go(backTarget);
    });
  }

  function showSessionCheckpoint(emoji, title, msg, spokenLine, onContinue, backTarget) {
    playChime();
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true">
        <div class="big-emoji">${emoji}</div>
        <h2>${title}</h2>
        <p>${msg}</p>
        <div class="overlay-btns">
          <button class="primary-btn" id="ckContinue">Encore un peu !</button>
          <button class="secondary-btn" id="ckSwitch">Changer de jeu</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    speakCompanion(spokenLine);
    document.getElementById("ckContinue").addEventListener("click", () => {
      overlay.remove();
      onContinue();
    });
    document.getElementById("ckSwitch").addEventListener("click", () => {
      overlay.remove();
      if (window.RoyaumeApp) window.RoyaumeApp.go(backTarget || "map");
    });
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  window.RoyaumeCore = {
    get state() { return state; },
    shuffle, pick, loadProgress, saveProgress, resetGameProgress, resetAllProgress,
    getDailyMissions, ensureDailyFresh, claimDailyBonus, getRank,
    later, stopActivity,
    getFrenchVoices, speak, speakCompanion, speakSound, speakEnglish, speakEnglishTwice,
    playChime, playOops, playClap,
    companionHTML, reactCorrect, reactWrong, burstStars, launchConfetti,
    attachDrag, renderSyllableText, formatTimeFR, shapeSVG,
    renderGameHeader, bindBackButton, showComplete, showSessionCheckpoint
  };
})();
