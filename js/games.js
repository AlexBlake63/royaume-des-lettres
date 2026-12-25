/* =========================================================
   GAMES.JS — LES 23 MINI-JEUX (CORRIGÉS & ADAPTÉS DYS)
   ========================================================= */
(function () {
  "use strict";

  const D = window.RoyaumeData;
  const C = window.RoyaumeCore;
  const app = document.getElementById("app");

  /* ---------- Outil : construire la coque standard d'un jeu ---------- */
  function mountStage(gameId, pct, stars, innerHTML, opts) {
    opts = opts || {};
    const game = D.GAMES[gameId];
    const chap = D.CHAPTERS.find(c => c.id === game.chapter);
    const stageClass = `stage stage-${chap.theme}${opts.block ? " stage-block" : ""}`;

    app.innerHTML = `
      <div class="game-shell">
        ${C.renderGameHeader(gameId, pct, stars, opts.backTarget)}
        <div class="${stageClass}" id="stage">
          ${innerHTML}
        </div>
      </div>
    `;
    C.bindBackButton();
  }

  function updateHeaderHUD(pct, stars) {
    const bar = document.getElementById("gameProgress");
    const st = document.getElementById("roundStars");
    if (bar && typeof pct === "number") bar.style.width = Math.min(100, pct) + "%";
    if (st) st.textContent = "⭐ " + stars;
  }

  /* =========================================================
     ÉTAPE DE RÉPÉTITION ORALE — OPTION C (1 BOUTON 1/2 → 2/2)
     ========================================================= */
  function startRepeatStep(displayWord, spokenWord, gameId) {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const bank = document.getElementById("bank");
    if (bank) bank.remove();
    const traceCtrls = stage.querySelector(".trace-controls");
    if (traceCtrls) traceCtrls.remove();
    const oldPanel = stage.querySelector(".repeat-panel");
    if (oldPanel) oldPanel.remove();

    const bubble = document.getElementById("bubble");
    const panel = document.createElement("div");
    panel.className = "repeat-panel";
    panel.innerHTML = `
      <div class="repeat-word">${displayWord}</div>
      <div class="repeat-btns">
        <button class="secondary-btn" id="repListen">🔊 Réécouter</button>
        <button class="primary-btn" id="repAction">🗣️ Je l'ai dit ! (1 / 2)</button>
      </div>
    `;
    stage.appendChild(panel);

    if (bubble) bubble.textContent = "Lis le mot à voix haute deux fois !";
    C.speak(spokenWord, 0.8);
    C.later(() => C.speakCompanion("Répète après moi : " + spokenWord + " !"), 850);

    let step = 0;
    let advanced = false;
    const advance = () => {
      if (advanced) return;
      advanced = true;
      start(gameId);
    };

    const fallback = C.later(advance, 25000);
    const listenBtn = document.getElementById("repListen");
    const actionBtn = document.getElementById("repAction");

    listenBtn.addEventListener("click", () => C.speak(spokenWord, 0.78));

    actionBtn.addEventListener("click", () => {
      if (step === 0) {
        step = 1;
        C.playChime();
        actionBtn.textContent = "🗣️ Encore une fois ! (2 / 2)";
        if (bubble) bubble.textContent = "Super ! Dis-le encore une fois.";
        C.speakCompanion("Super ! Encore une fois : " + spokenWord);
      } else if (step === 1) {
        step = 2;
        actionBtn.disabled = true;
        actionBtn.style.background = "var(--ok)";
        actionBtn.textContent = "✅ Bravo !";
        C.playChime();
        if (bubble) bubble.textContent = "Parfait, tu le dis super bien !";
        C.speakCompanion("Parfait ! Tu le dis super bien !");
        clearTimeout(fallback);
        C.later(advance, 1250);
      }
    });
  }

  /* =========================================================
     1. LE CHÂTEAU (MAJUSCULES / MINUSCULES)
     ========================================================= */
  function renderChateau() {
    const st = C.state.chateau;
    if (st.index >= D.ALPHABET.length) {
      C.showComplete("🏰", "Le Château est terminé !", `Tu connais tout l'alphabet, ${st.stars} étoiles gagnées !`, "chateau");
      return;
    }
    const letter = st.order[st.index];
    const promptUpper = Math.random() < 0.5;
    const promptChar = promptUpper ? letter : letter.toLowerCase();
    const correctAnswer = promptUpper ? letter.toLowerCase() : letter;
    const others = C.shuffle(D.ALPHABET.filter(l => l !== letter))
      .slice(0, 3)
      .map(l => (promptUpper ? l.toLowerCase() : l));
    const choices = C.shuffle([correctAnswer, ...others]);
    const pct = Math.round((st.index / D.ALPHABET.length) * 100);

    mountStage("chateau", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Quelle lettre va avec celle-ci ?</div>
      <div class="prompt-card">${promptChar}</div>
      <button class="sound-btn" id="speakBtn" aria-label="Écouter la lettre">
        🔊 <span class="sound-btn-label">Écouter</span>
      </button>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.getElementById("speakBtn").addEventListener("click", () => C.speak("La lettre " + letter));
    document.querySelectorAll("#choices .choice-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === correctAnswer) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          st.stars += 1;
          C.state.stars += 1;
          st.index += 1;
          document.querySelectorAll("#choices .choice-btn").forEach(b => (b.disabled = true));
          updateHeaderHUD(Math.round((st.index / D.ALPHABET.length) * 100), st.stars);
          C.saveProgress();
          C.later(renderChateau, 1100);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak("Trouve la lettre " + letter);
  }

  /* =========================================================
     2. VOYELLES & CONSONNES
     ========================================================= */
  function renderVoyelles() {
    const st = C.state.voyelles;
    if (st.phase === "done") {
      C.showComplete("🅰️", "Voyelles et consonnes maîtrisées !", `Tu as reconnu les 26 lettres, ${st.stars} étoiles gagnées !`, "voyelles");
      return;
    }
    const isVowelPhase = st.phase === "vowels";
    const targetTotal = isVowelPhase ? D.VOWELS.length : D.CONSONANTS.length;
    const foundCount = isVowelPhase ? st.foundVowels.length : st.foundConsonants.length;
    const globalPct = Math.round(((st.foundVowels.length + st.foundConsonants.length) / 26) * 100);

    const badgeHTML = isVowelPhase
      ? `<div class="pill-badge pill-vowel">🔎 Trouve les VOYELLES</div>`
      : `<div class="pill-badge pill-consonant">🔎 Trouve les CONSONNES</div>`;

    const tilesHTML = D.ALPHABET.map(letter => {
      let cls = "alpha-tile";
      if (st.foundVowels.includes(letter)) cls += " found-vowel locked";
      else if (st.foundConsonants.includes(letter)) cls += " found-consonant locked";
      return `<button class="${cls}" data-letter="${letter}">${letter}</button>`;
    }).join("");

    mountStage("voyelles", globalPct, st.stars, `
      ${C.companionHTML()}
      ${badgeHTML}
      <div class="voy-subtitle" id="voySubtitle">${foundCount} / ${targetTotal} trouvées</div>
      <div class="speech-bubble" id="bubble">${isVowelPhase ? "Touche toutes les voyelles !" : "Touche toutes les consonnes !"}</div>
      <div class="alpha-grid" id="alphaGrid">${tilesHTML}</div>
    `);

    document.querySelectorAll("#alphaGrid .alpha-tile:not(.locked)").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.classList.contains("locked")) return;
        const letter = btn.getAttribute("data-letter");
        const isVowel = D.VOWELS.includes(letter);
        const ok = isVowelPhase ? isVowel : !isVowel;

        if (ok) {
          btn.classList.add(isVowelPhase ? "found-vowel" : "found-consonant", "locked");
          C.burstStars(btn);
          C.reactCorrect();
          if (isVowelPhase) st.foundVowels.push(letter);
          else st.foundConsonants.push(letter);
          st.stars += 1;
          C.state.stars += 1;
          C.saveProgress();

          const newFound = isVowelPhase ? st.foundVowels.length : st.foundConsonants.length;
          const sub = document.getElementById("voySubtitle");
          if (sub) sub.textContent = `${newFound} / ${targetTotal} trouvées`;
          updateHeaderHUD(Math.round(((st.foundVowels.length + st.foundConsonants.length) / 26) * 100), st.stars);

          if (isVowelPhase && st.foundVowels.length === D.VOWELS.length) {
            const b = document.getElementById("bubble");
            if (b) b.textContent = "Toutes les voyelles sont trouvées ! Place aux consonnes.";
            C.speakCompanion("Bravo, toutes les voyelles sont trouvées ! Maintenant, les consonnes !");
            C.later(() => { st.phase = "consonants"; C.saveProgress(); renderVoyelles(); }, 1600);
          } else if (!isVowelPhase && st.foundConsonants.length === D.CONSONANTS.length) {
            C.later(() => { st.phase = "done"; C.saveProgress(); renderVoyelles(); }, 1200);
          }
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(isVowelPhase ? "Trouve toutes les voyelles" : "Trouve toutes les consonnes");
  }

  /* =========================================================
     3. L'ÉCHO DES SONS (PRONONCIATION CALIBRÉE + ZÉRO PIÈGE AN/EN)
     ========================================================= */
  const SOUND_FAST = 5;
  const SOUND_OK = 10;
  const SESSION_MS = 5 * 60 * 1000;

  function enterSons() {
    C.state.sons.sessionStart = Date.now();
    renderSons();
  }

  function renderSons() {
    const st = C.state.sons;
    if (st.fastSet.length >= D.UNIQUE_SOUNDS.length) {
      C.showComplete("🎧", "L'Écho des Sons est terminé !", `Tu reconnais les ${D.UNIQUE_SOUNDS.length} sons complexes, ${st.stars} étoiles gagnées !`, "sons");
      return;
    }
    if (st.sessionStart && Date.now() - st.sessionStart >= SESSION_MS) {
      C.showSessionCheckpoint(
        "⏱️", "Belle séance !",
        "Tu t'entraînes depuis un bon moment. Tu veux continuer ou changer de jeu ?",
        "Bravo pour cette belle séance ! Tu veux continuer ou changer de jeu ?",
        () => { st.sessionStart = Date.now(); renderSons(); },
        "chapter:lettres"
      );
      return;
    }

    while (st.pos < st.queue.length && st.fastSet.includes(D.SOUNDS[st.queue[st.pos]].target)) {
      st.pos += 1;
    }
    if (st.pos >= st.queue.length) {
      const remaining = D.SOUNDS.map((_, i) => i).filter(i => !st.fastSet.includes(D.SOUNDS[i].target));
      st.queue = C.shuffle(remaining);
      st.pos = 0;
    }

    const item = D.SOUNDS[st.queue[st.pos]];
    const pct = Math.round((st.fastSet.length / D.UNIQUE_SOUNDS.length) * 100);

    const HOMOPHONES = { AN: ["EN"], EN: ["AN"] };
    const excluded = new Set([item.target, ...(HOMOPHONES[item.target] || [])]);
    const distractors = C.shuffle(D.UNIQUE_SOUNDS.filter(t => !excluded.has(t))).slice(0, 3);
    const choices = C.shuffle([item.target, ...distractors]);

    mountStage("sons", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Écoute bien le son et trouve ses lettres !</div>
      <div class="mystery-card" id="mysteryCard">❓</div>
      <button class="sound-btn" id="soundReplay" aria-label="Réécouter le son">
        🔊 <span class="sound-btn-label">Réécouter</span>
      </button>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn sound-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
      <div id="nextSlot"></div>
    `);

    const startTime = Date.now();
    document.getElementById("soundReplay").addEventListener("click", () => C.speakSound(item.target));

    document.querySelectorAll("#choices .choice-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === item.target) {
          const elapsed = (Date.now() - startTime) / 1000;
          const currentIdx = st.queue[st.pos];
          st.pos += 1;

          let line, claps, bonus;
          if (elapsed < 2.5) {
            line = "Waouh, ultra rapide ! Tu maîtrises ce son !";
            claps = 5; bonus = 2;
          } else if (elapsed < SOUND_FAST) {
            line = "Parfait, tu l'as trouvé très vite !";
            claps = 4; bonus = 2;
          } else if (elapsed < SOUND_OK) {
            line = "Bien joué, tu as pris le temps de réfléchir !";
            claps = 3; bonus = 1;
          } else {
            line = "Bravo ! On le reverra un peu plus tard pour s'entraîner.";
            claps = 3; bonus = 1;
          }

          if (elapsed < SOUND_OK) {
            if (!st.fastSet.includes(item.target)) st.fastSet.push(item.target);
            if (elapsed < SOUND_FAST) C.state.fastAnswers += 1;
          } else {
            const insertAt = Math.min(st.pos + 2, st.queue.length);
            st.queue.splice(insertAt, 0, currentIdx);
          }

          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect(line, claps);
          document.querySelectorAll("#choices .choice-btn").forEach(b => (b.disabled = true));

          const card = document.getElementById("mysteryCard");
          if (card) {
            card.classList.add("revealed");
            card.innerHTML = `
              <div class="reveal-emoji">${item.emoji}</div>
              <div class="reveal-word">${item.prefix}<span class="reveal-target">${item.target.toLowerCase()}</span>${item.suffix}</div>
            `;
          }

          st.stars += bonus;
          C.state.stars += bonus;
          updateHeaderHUD(Math.round((st.fastSet.length / D.UNIQUE_SOUNDS.length) * 100), st.stars);
          C.saveProgress();
          C.later(() => C.speak(item.word), 650);

          const nextSlot = document.getElementById("nextSlot");
          if (nextSlot) {
            nextSlot.innerHTML = `<button class="primary-btn next-step-btn" id="sonsNextBtn">Mot suivant →</button>`;
            document.getElementById("sonsNextBtn").addEventListener("click", renderSons);
          }
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speakSound(item.target);
  }

  /* =========================================================
     4. L'ENCLOS DES LETTRES (ÉPELER LETTRE PAR LETTRE)
     ========================================================= */
  function renderLettres() {
    const st = C.state.lettres;
    if (st.index >= D.LETTRES_TOTAL) {
      C.showComplete("🧩", "L'Enclos des Lettres est terminé !", `Tu as épelé tous les animaux, ${st.stars} étoiles gagnées !`, "lettres");
      return;
    }
    const entry = st.order[st.index];
    const item = D.FERME_WORDS[entry.idx];
    const isUpper = entry.caseMode === "upper";
    const pct = Math.round((st.index / D.LETTRES_TOTAL) * 100);
    const wordChars = item.word.split("").map(ch => (isUpper ? ch.toUpperCase() : ch.toLowerCase()));

    const usedSet = new Set(item.word.toLowerCase().split(""));
    const distractorCount = 3 + C.pick(3);
    const distractors = C.shuffle(D.ALPHABET.filter(l => !usedSet.has(l.toLowerCase())))
      .slice(0, distractorCount)
      .map(ch => (isUpper ? ch.toUpperCase() : ch.toLowerCase()));
    const bank = C.shuffle(
      wordChars.map((ch, i) => ({ ch, key: "n" + i }))
        .concat(distractors.map((ch, i) => ({ ch, key: "d" + i })))
    );

    const badge = isUpper
      ? `<div class="pill-badge pill-upper">🔠 MAJUSCULE</div>`
      : `<div class="pill-badge pill-lower">🔡 minuscule</div>`;

    mountStage("lettres", pct, st.stars, `
      ${C.companionHTML()}
      ${badge}
      <div class="speech-bubble" id="bubble">Épelle le mot avec les bonnes lettres !</div>
      <div class="big-emoji-display">${item.emoji}</div>
      <button class="sound-btn" id="speakWordBtn" aria-label="Écouter le mot">
        🔊 <span class="sound-btn-label">Écouter</span>
      </button>
      <div class="slots" id="slots">
        ${wordChars.map((_, i) => `<div class="slot slot-letter" id="slot-${i}"></div>`).join("")}
      </div>
      <div class="tile-bank" id="bank">
        ${bank.map(t => `<button class="letter-btn" data-ch="${t.ch}">${t.ch}</button>`).join("")}
      </div>
    `);

    let filledCount = 0;
    document.getElementById("speakWordBtn").addEventListener("click", () => C.speak(item.word));

    document.querySelectorAll("#bank .letter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-ch");
        const expected = wordChars[filledCount];
        if (val.toLowerCase() === expected.toLowerCase()) {
          btn.classList.add("used");
          const slot = document.getElementById("slot-" + filledCount);
          slot.textContent = val;
          slot.classList.add("filled");
          filledCount += 1;
          C.burstStars(slot);
          if (filledCount === wordChars.length) {
            C.reactCorrect();
            st.stars += 1;
            C.state.stars += 1;
            st.index += 1;
            updateHeaderHUD(Math.round((st.index / D.LETTRES_TOTAL) * 100), st.stars);
            C.saveProgress();
            C.later(() => startRepeatStep(wordChars.join(""), item.word, "lettres"), 1000);
          } else {
            C.playChime();
          }
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak("Épelle le mot " + item.word);
  }

  /* =========================================================
     5, 6, 7. SYLLABES : LA FERME, LE VILLAGE, LE GRAND MÉLANGE
     ========================================================= */
  function renderSyllableGame(gameId, wordsList, opts) {
    opts = opts || {};
    const st = C.state[gameId];
    if (st.index >= wordsList.length) {
      const g = D.GAMES[gameId];
      C.showComplete(g.emoji, `${g.title} terminé !`, `Tu as reconstitué tous les mots, ${st.stars} étoiles gagnées !`, gameId);
      return;
    }

    const item = wordsList[st.order[st.index]];
    const pct = Math.round((st.index / wordsList.length) * 100);
    let tiles = item.syll.map((s, i) => ({ syll: s, key: "k" + i, isKey: true }));
    if (opts.distractors) {
      const pool = D.ALL_SYLLABLES.filter(s => !item.syll.includes(s));
      const decoys = C.shuffle(pool).slice(0, 2 + C.pick(3));
      tiles = tiles.concat(decoys.map((s, i) => ({ syll: s, key: "d" + i, isKey: false })));
    }
    const bank = C.shuffle(tiles);

    mountStage(gameId, pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Assemble les syllabes dans le bon ordre !</div>
      <div class="big-emoji-display">${item.emoji}</div>
      <button class="sound-btn" id="speakWordBtn" aria-label="Écouter le mot">
        🔊 <span class="sound-btn-label">Écouter</span>
      </button>
      <div class="slots" id="slots">
        ${item.syll.map((_, i) => `<div class="slot" id="slot-${i}"></div>`).join("")}
      </div>
      <div class="tile-bank" id="bank">
        ${bank.map(t => `<button class="syll-btn ${opts.highlightKey && t.isKey ? "key-syll" : ""}" data-syll="${t.syll}">${t.syll}</button>`).join("")}
      </div>
    `);

    let filledCount = 0;
    document.getElementById("speakWordBtn").addEventListener("click", () => C.speak(item.word));

    document.querySelectorAll("#bank .syll-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-syll");
        if (val === item.syll[filledCount]) {
          btn.classList.add("used");
          const slot = document.getElementById("slot-" + filledCount);
          slot.textContent = val;
          slot.classList.add("filled");
          filledCount += 1;
          C.burstStars(slot);
          if (filledCount === item.syll.length) {
            C.reactCorrect();
            st.stars += 1;
            C.state.stars += 1;
            st.index += 1;
            updateHeaderHUD(Math.round((st.index / wordsList.length) * 100), st.stars);
            C.saveProgress();
            C.later(() => startRepeatStep(item.word, item.word, gameId), 1000);
          } else {
            C.playChime();
          }
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak("Trouve le mot " + item.word);
  }

  /* =========================================================
     8. MÉMORY DES MOTS (BIENVEILLANT : ZÉRO RESET PUNITIF)
     ========================================================= */
  const MEMORY_SIZE = 6;
  let memoryState = null;

  function enterMemory() {
    const chosen = C.shuffle(D.MEMORY_POOL).slice(0, MEMORY_SIZE);
    const cards = [];
    chosen.forEach((item, id) => {
      cards.push({ id, type: "word", display: item.word, matched: false });
      cards.push({ id, type: "emoji", display: item.emoji, matched: false });
    });
    memoryState = { cards: C.shuffle(cards), selectedIdx: null, matchedCount: 0, locked: false };
    renderMemoryBoard();
  }

  function renderMemoryBoard() {
    const st = C.state.memory;
    const pct = Math.round((memoryState.matchedCount / MEMORY_SIZE) * 100);

    mountStage("memory", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Touche un mot, puis l'image qui va avec !</div>
      <div class="memory-grid" id="memoryGrid">
        ${memoryState.cards.map((c, i) => `
          <button class="memory-card ${c.type === "word" ? "word-card" : "emoji-card"} ${c.matched ? "matched" : ""}"
                  id="memcard-${i}" data-idx="${i}">
            ${c.display}
          </button>
        `).join("")}
      </div>
    `);

    document.querySelectorAll("#memoryGrid .memory-card").forEach(btn => {
      btn.addEventListener("click", () => onMemoryTap(parseInt(btn.getAttribute("data-idx"), 10)));
    });
  }

  function onMemoryTap(idx) {
    if (memoryState.locked) return;
    const card = memoryState.cards[idx];
    if (card.matched) return;

    const el = document.getElementById("memcard-" + idx);
    if (card.type === "word") C.speak(card.display);

    if (memoryState.selectedIdx === null) {
      memoryState.selectedIdx = idx;
      if (el) el.classList.add("selected");
      return;
    }
    if (memoryState.selectedIdx === idx) {
      memoryState.selectedIdx = null;
      if (el) el.classList.remove("selected");
      return;
    }

    const firstIdx = memoryState.selectedIdx;
    const first = memoryState.cards[firstIdx];
    const elFirst = document.getElementById("memcard-" + firstIdx);

    if (first.id === card.id && first.type !== card.type) {
      first.matched = true;
      card.matched = true;
      memoryState.selectedIdx = null;
      memoryState.matchedCount += 1;
      if (elFirst) { elFirst.classList.remove("selected"); elFirst.classList.add("matched"); }
      if (el) el.classList.add("matched");
      C.burstStars(el);
      C.reactCorrect();
      C.state.memory.stars += 2;
      C.state.stars += 2;
      C.saveProgress();
      updateHeaderHUD(Math.round((memoryState.matchedCount / MEMORY_SIZE) * 100), C.state.memory.stars);

      if (memoryState.matchedCount === MEMORY_SIZE) {
        C.later(() => {
          C.launchConfetti();
          C.showSessionCheckpoint(
            "🧠", "Toutes les paires trouvées !",
            `Bravo, tu as relié les ${MEMORY_SIZE} mots ! Tu veux une nouvelle grille ?`,
            "Bravo ! Tu veux découvrir de nouveaux mots ou changer de jeu ?",
            enterMemory,
            "chapter:mots"
          );
        }, 700);
      }
    } else {
      memoryState.locked = true;
      if (elFirst) elFirst.classList.add("mem-wrong");
      if (el) el.classList.add("mem-wrong");
      C.reactWrong();
      C.later(() => {
        if (elFirst) elFirst.classList.remove("selected", "mem-wrong");
        if (el) el.classList.remove("mem-wrong");
        memoryState.selectedIdx = null;
        memoryState.locked = false;
      }, 650);
    }
  }

  /* =========================================================
     9. PETITES PHRASES (COLORATION SYLLABIQUE ORTHOPHONIE)
     ========================================================= */
  function renderPhrases() {
    const st = C.state.phrases;
    if (st.index >= D.PHRASES.length) {
      C.showComplete("📖", "Petites Phrases terminé !", `Tu as lu toutes les phrases, ${st.stars} étoiles gagnées !`, "phrases");
      return;
    }
    const item = D.PHRASES[st.order[st.index]];
    const pct = Math.round((st.index / D.PHRASES.length) * 100);
    const choices = C.shuffle([item.correct, ...item.distractors]);

    mountStage("phrases", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Lis la phrase, puis trouve la bonne image !</div>
      <div class="phrase-card">${C.renderSyllableText(item.syll)}</div>
      <button class="sound-btn" id="phraseReplay" aria-label="Écouter la phrase">
        🔊 <span class="sound-btn-label">Écouter la phrase</span>
      </button>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn phrase-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.getElementById("phraseReplay").addEventListener("click", () => C.speak(item.text, 0.72));
    document.querySelectorAll("#choices .phrase-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === item.correct) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .phrase-choice").forEach(b => (b.disabled = true));
          st.stars += 1;
          C.state.stars += 1;
          st.index += 1;
          updateHeaderHUD(Math.round((st.index / D.PHRASES.length) * 100), st.stars);
          C.saveProgress();
          C.later(renderPhrases, 1300);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(item.text, 0.72);
  }

  /* =========================================================
     10. LETTRES ATTACHÉES (CURSIVE DRAG & DROP)
     ========================================================= */
  function renderDragCursive() {
    const st = C.state.dragcursive;
    if (st.index >= D.ATTACHEES_WORDS.length) {
      C.showComplete("👆", "Lettres Attachées terminé !", `Tu as assemblé tous les mots en cursive, ${st.stars} étoiles gagnées !`, "dragcursive");
      return;
    }
    const item = D.ATTACHEES_WORDS[st.order[st.index]];
    const pct = Math.round((st.index / D.ATTACHEES_WORDS.length) * 100);
    const letters = item.word.split("");
    const bank = C.shuffle(letters.map((ch, i) => ({ ch, key: "a" + i })));
    let placedCount = 0;

    mountStage("dragcursive", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Glisse chaque lettre attachée dans la bonne case !</div>
      <div class="cursive-model">
        <div class="cursive-model-upper">${item.word.toUpperCase()}</div>
        <div class="cursive-model-lower">${item.word}</div>
      </div>
      <div class="big-emoji-display" style="font-size:62px;">${item.emoji}</div>
      <button class="sound-btn" id="speakWordBtn" aria-label="Écouter le mot">
        🔊 <span class="sound-btn-label">Écouter</span>
      </button>
      <div class="slots" id="slots">
        ${letters.map((_, i) => `<div class="cursive-slot" data-pos="${i}"></div>`).join("")}
      </div>
      <div class="tile-bank" id="bank">
        ${bank.map(t => `<div class="cursive-tile" data-char="${t.ch}">${t.ch}</div>`).join("")}
      </div>
    `);

    document.getElementById("speakWordBtn").addEventListener("click", () => C.speak(item.word));

    document.querySelectorAll("#bank .cursive-tile").forEach(tile => {
      C.attachDrag(tile, ".cursive-slot", (dragTile, slot) => {
        if (!slot || slot.classList.contains("filled")) return;
        const pos = parseInt(slot.getAttribute("data-pos"), 10);
        const ch = dragTile.getAttribute("data-char");
        if (ch === letters[pos]) {
          slot.textContent = ch;
          slot.classList.add("filled");
          dragTile.classList.add("placed");
          C.burstStars(slot);
          placedCount += 1;
          if (placedCount === letters.length) {
            C.reactCorrect();
            st.stars += 3;
            C.state.stars += 3;
            st.index += 1;
            updateHeaderHUD(Math.round((st.index / D.ATTACHEES_WORDS.length) * 100), st.stars);
            C.saveProgress();
            C.later(() => startRepeatStep(item.word, item.word, "dragcursive"), 1000);
          } else {
            C.playChime();
          }
        } else {
          dragTile.classList.add("tile-wrong");
          slot.classList.add("flash-wrong");
          C.reactWrong();
          C.later(() => {
            dragTile.classList.remove("tile-wrong");
            slot.classList.remove("flash-wrong");
          }, 450);
        }
      });
    });

    C.speak("Compose le mot " + item.word);
  }

  /* =========================================================
     11. ÉCRITURE CURSIVE (BUG ÉTOILES INFINIES CORRIGÉ)
     ========================================================= */
  function renderAttachees() {
    const st = C.state.attachees;
    if (st.index >= D.ATTACHEES_WORDS.length) {
      C.showComplete("✍️", "Atelier d'écriture terminé !", `Tu as tracé tous les mots, ${st.stars} étoiles gagnées !`, "attachees");
      return;
    }
    const item = D.ATTACHEES_WORDS[st.order[st.index]];
    const pct = Math.round((st.index / D.ATTACHEES_WORDS.length) * 100);

    mountStage("attachees", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Trace le mot avec ton doigt ou la souris !</div>
      <div class="trace-hand" aria-hidden="true">✍️</div>
      <div class="big-emoji-display" style="font-size:60px; margin:0 0 6px;">${item.emoji}</div>
      <button class="sound-btn" id="speakWordBtn" aria-label="Écouter le mot">
        🔊 <span class="sound-btn-label">Écouter</span>
      </button>
      <div class="trace-area">
        <div class="trace-lines" aria-hidden="true"></div>
        <div class="trace-model">${item.word}</div>
        <canvas class="trace-canvas" id="traceCanvas"></canvas>
      </div>
      <div class="trace-controls" id="traceControls">
        <button class="secondary-btn" id="traceClear">🔄 Effacer</button>
        <button class="primary-btn" id="traceDone">✅ J'ai terminé !</button>
      </div>
    `);

    document.getElementById("speakWordBtn").addEventListener("click", () => C.speak(item.word));
    const canvasCtrl = setupTraceCanvas();

    let validated = false;
    const doneBtn = document.getElementById("traceDone");
    const clearBtn = document.getElementById("traceClear");

    doneBtn.addEventListener("click", () => {
      if (validated) return;
      if (!canvasCtrl.hasDrawn()) {
        const b = document.getElementById("bubble");
        if (b) b.textContent = "Trace d'abord le mot sur les lignes avant de valider !";
        C.playOops();
        C.speakCompanion("Trace d'abord le mot sur les lignes !");
        return;
      }

      validated = true;
      doneBtn.disabled = true;
      clearBtn.disabled = true;
      const ctrls = document.getElementById("traceControls");
      if (ctrls) ctrls.remove();

      C.reactCorrect();
      st.stars += 3;
      C.state.stars += 3;
      st.index += 1;
      updateHeaderHUD(Math.round((st.index / D.ATTACHEES_WORDS.length) * 100), st.stars);
      C.saveProgress();
      C.later(() => startRepeatStep(item.word, item.word, "attachees"), 900);
    });

    C.speak("Trace le mot " + item.word);
  }

  function setupTraceCanvas() {
    const canvas = document.getElementById("traceCanvas");
    if (!canvas) return { hasDrawn: () => false };

    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width || 320;
    const h = rect.height || 170;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = "#663E22";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    let drawing = false;
    let drawn = false;

    function pos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    canvas.addEventListener("pointerdown", e => {
      drawing = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
    canvas.addEventListener("pointermove", e => {
      if (!drawing) return;
      drawn = true;
      const p = pos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    canvas.addEventListener("pointerup", () => (drawing = false));
    canvas.addEventListener("pointercancel", () => (drawing = false));

    document.getElementById("traceClear").addEventListener("click", () => {
      ctx.clearRect(0, 0, w, h);
      drawn = false;
    });

    return { hasDrawn: () => drawn };
  }

  /* =========================================================
     12. GRAMMAIRE (LE/LA, UN/UNE, PLURIEL)
     ========================================================= */
  const GRAMMAR_TARGET = 10;

  function enterGrammaire() {
    C.state.grammaire.roundsThisSession = 0;
    renderGrammaire();
  }

  function renderGrammaire() {
    const st = C.state.grammaire;
    if (st.roundsThisSession >= GRAMMAR_TARGET) {
      C.showSessionCheckpoint(
        "✏️", `${GRAMMAR_TARGET} questions réussies !`,
        "Bravo pour la grammaire ! Tu veux continuer encore un peu ?",
        "Bravo ! Tu veux continuer encore un peu ou changer de jeu ?",
        enterGrammaire,
        "chapter:lecture"
      );
      return;
    }

    const item = D.GRAMMAR_WORDS[C.pick(D.GRAMMAR_WORDS.length)];
    const elides = /^[aeiouyàâäéèêëîïôöùûüh]/i.test(item.word);
    const allowed = elides ? [1, 2] : [0, 1, 2];
    const qtype = allowed[C.pick(allowed.length)];

    let question, choices, correct;
    if (qtype === 0) {
      question = "LE ou LA ?";
      correct = item.gender === "m" ? "LE" : "LA";
      choices = C.shuffle(["LE", "LA"]);
    } else if (qtype === 1) {
      question = "UN ou UNE ?";
      correct = item.gender === "m" ? "UN" : "UNE";
      choices = C.shuffle(["UN", "UNE"]);
    } else {
      question = "Quel est le pluriel ?";
      correct = item.plural;
      const decoys = C.shuffle(D.GRAMMAR_WORDS.filter(w => w.word !== item.word).map(w => w.plural)).slice(0, 3);
      choices = C.shuffle([correct, ...decoys]);
    }

    const pct = Math.round((st.roundsThisSession / GRAMMAR_TARGET) * 100);
    mountStage("grammaire", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">${question}</div>
      <div class="gram-display">
        <div class="gram-emoji">${item.emoji}</div>
        <div class="gram-word">${item.word}</div>
      </div>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn gram-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.querySelectorAll("#choices .gram-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === correct) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .gram-choice").forEach(b => (b.disabled = true));
          st.stars += 1;
          C.state.stars += 1;
          st.roundsThisSession += 1;
          updateHeaderHUD(Math.round((st.roundsThisSession / GRAMMAR_TARGET) * 100), st.stars);
          C.saveProgress();
          C.later(renderGrammaire, 1300);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(question + " " + item.word, 0.78);
  }

  /* =========================================================
     13. COMPTE BON (1 À 20 PUIS MODE EXPERT 1 À 50 ACCESSIBLE)
     ========================================================= */
  function enterCompter(tier) {
    startCompterTier(tier || 1);
  }

  function startCompterTier(tier) {
    const st = C.state.compter;
    const size = tier === 2 ? 50 : 20;
    const numbers = C.shuffle(Array.from({ length: size }, (_, i) => i + 1));
    let placedCount = 0;

    const slotsHTML = Array.from({ length: size }, (_, i) =>
      `<div class="number-slot" data-pos="${i + 1}"></div>`
    ).join("");
    const tilesHTML = numbers.map(n =>
      `<div class="number-tile" data-value="${n}">${n}</div>`
    ).join("");

    mountStage("compter", 0, st.stars, `
      ${C.companionHTML()}
      <div class="tier-switch">
        <button class="tier-btn ${tier === 1 ? "active" : ""}" id="tier1Btn">1 à 20</button>
        <button class="tier-btn ${tier === 2 ? "active" : ""}" id="tier2Btn">
          ${st.expertUnlocked ? "🎓" : "🔒"} Expert : 1 à 50
        </button>
      </div>
      <div class="speech-bubble" id="bubble">
        ${tier === 1 ? "Glisse chaque chiffre dans sa case, de 1 à 20 !" : "Mode Expert : range les chiffres de 1 à 50 !"}
      </div>
      <div class="number-grid">${slotsHTML}</div>
      <div class="number-bank" id="numberBank">${tilesHTML}</div>
    `);

    document.getElementById("tier1Btn").addEventListener("click", () => {
      if (tier !== 1) startCompterTier(1);
    });
    document.getElementById("tier2Btn").addEventListener("click", () => {
      if (st.expertUnlocked) {
        if (tier !== 2) startCompterTier(2);
      } else {
        const b = document.getElementById("bubble");
        if (b) b.textContent = "Termine d'abord de 1 à 20 pour débloquer le Mode Expert !";
        C.speakCompanion("Termine d'abord jusqu'à 20 pour débloquer le mode expert !");
      }
    });

    document.querySelectorAll("#numberBank .number-tile").forEach(tile => {
      C.attachDrag(tile, ".number-slot", (dragTile, slot) => {
        if (!slot || slot.classList.contains("filled")) return;
        const val = parseInt(dragTile.getAttribute("data-value"), 10);
        const pos = parseInt(slot.getAttribute("data-pos"), 10);
        if (pos === val) {
          slot.textContent = val;
          slot.classList.add("filled");
          dragTile.classList.add("placed");
          C.burstStars(slot);
          placedCount += 1;
          updateHeaderHUD(Math.round((placedCount / size) * 100), st.stars);

          if (placedCount % 5 === 0 || placedCount === size) C.reactCorrect();
          else C.playChime();

          if (placedCount === size) {
            const reward = tier === 1 ? 5 : 10;
            st.stars += reward;
            C.state.stars += reward;
            if (tier === 1) st.expertUnlocked = true;
            C.saveProgress();

            C.later(() => {
              if (tier === 1) {
                C.launchConfetti();
                C.showSessionCheckpoint(
                  "🥳", "Bravo, jusqu'à 20 !",
                  "Tu as débloqué le Mode Expert (1 à 50). Tu veux l'essayer maintenant ?",
                  "Bravo, tu as réussi jusqu'à 20 ! Tu veux essayer le mode expert jusqu'à 50 ?",
                  () => startCompterTier(2),
                  "chapter:maths"
                );
              } else {
                C.showComplete("🏆", "Mode Expert réussi !", `Tu as rangé les 50 chiffres dans l'ordre, ${st.stars} étoiles gagnées !`, "compter", () => startCompterTier(2));
              }
            }, 850);
          }
        } else {
          slot.classList.add("flash-wrong");
          dragTile.classList.add("tile-wrong");
          C.reactWrong();
          C.later(() => {
            slot.classList.remove("flash-wrong");
            dragTile.classList.remove("tile-wrong");
          }, 450);
        }
      });
    });

    C.speak(tier === 1 ? "Range les chiffres de 1 à 20 dans l'ordre." : "Mode expert : range les chiffres de 1 à 50.");
  }

  /* =========================================================
     14. BONBONS & CALCULS (BOUTON RÉÉCOUTER, ZÉRO BOUCLE INTRUSIVE)
     ========================================================= */
  const MATH_TARGET = 10;

  function enterCalculs() {
    C.state.calculs.roundsThisSession = 0;
    renderCalculs();
  }

  function fraiseLabel(n) {
    return n === 1 ? "une fraise Tagada" : `${n} fraises Tagada`;
  }

  function buildNumberChoices(correct) {
    const set = new Set([correct]);
    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard++;
      const cand = correct + (C.pick(7) - 3);
      if (cand >= 0 && cand !== correct) set.add(cand);
    }
    return C.shuffle(Array.from(set));
  }

  function generateMathProblem() {
    const [nameA, nameB, nameC] = C.shuffle(D.MATH_NAMES).slice(0, 3);
    if (Math.random() < 0.5) {
      const a = 1 + C.pick(7);
      const b = 1 + C.pick(9 - a);
      return { type: "add", nameA, nameB, a, b, correct: a + b };
    } else {
      const total = 4 + C.pick(6);
      const a = 1 + C.pick(total - 1);
      const b = total - a;
      const eaten = Math.min(2 + C.pick(2), total);
      return { type: "sub", nameA, nameB, nameC, a, b, total, eaten, correct: Math.max(total - eaten, 0) };
    }
  }

  function renderCalculs() {
    const st = C.state.calculs;
    if (st.roundsThisSession >= MATH_TARGET) {
      C.showSessionCheckpoint(
        "🍬", `${MATH_TARGET} calculs résolus !`,
        "Bravo pour tous ces calculs ! Tu veux continuer ou changer de jeu ?",
        "Bravo pour tous ces calculs ! Tu veux en refaire ou changer de jeu ?",
        enterCalculs,
        "chapter:maths"
      );
      return;
    }

    const p = generateMathProblem();
    const choices = buildNumberChoices(p.correct);
    const e = D.CANDY_EMOJI;
    let sceneHTML = "", qText = "", spoken = "";

    if (p.type === "add") {
      sceneHTML = `
        <div class="math-person"><span>🧒 ${p.nameA}</span><span class="mp-count">${p.a} ${e}</span></div>
        <div class="math-person"><span>🧒 ${p.nameB}</span><span class="mp-count">${p.b} ${e}</span></div>
      `;
      qText = "Combien ont-ils de fraises en tout ?";
      spoken = `${p.nameA} a ${fraiseLabel(p.a)}. ${p.nameB} a ${fraiseLabel(p.b)}. Combien en ont-ils en tout ?`;
    } else {
      sceneHTML = `
        <div class="math-person"><span>🧒 ${p.nameA}</span><span class="mp-count">${p.a} ${e}</span></div>
        <div class="math-person"><span>🧒 ${p.nameB}</span><span class="mp-count">${p.b} ${e}</span></div>
        <div class="math-total">Total : ${p.total} ${e}</div>
        <div class="math-eat">😋 ${p.nameC} en mange ${p.eaten} !</div>
      `;
      qText = "Combien en reste-t-il ?";
      spoken = `${p.nameA} a ${fraiseLabel(p.a)}. ${p.nameB} a ${fraiseLabel(p.b)}. ${p.nameC} en mange ${p.eaten}. Combien en reste-t-il ?`;
    }

    const pct = Math.round((st.roundsThisSession / MATH_TARGET) * 100);
    mountStage("calculs", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">${p.type === "add" ? "Fais l'addition à ton rythme !" : "Fais la soustraction à ton rythme !"}</div>
      <div class="math-scene">${sceneHTML}</div>
      <div class="math-question">${qText}</div>
      <button class="sound-btn" id="replayMathBtn" aria-label="Réécouter la question">
        🔊 <span class="sound-btn-label">Réécouter la question</span>
      </button>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    const startTime = Date.now();
    document.getElementById("replayMathBtn").addEventListener("click", () => C.speak(spoken, 0.72));

    document.querySelectorAll("#choices .choice-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (parseInt(btn.getAttribute("data-val"), 10) === p.correct) {
          const elapsed = (Date.now() - startTime) / 1000;
          let line, claps, bonus;
          if (elapsed < 5) { line = "Waouh, calculé à la vitesse de l'éclair !"; claps = 5; bonus = 3; C.state.fastAnswers += 1; }
          else if (elapsed < 10) { line = "Bravo, calculé très vite !"; claps = 4; bonus = 2; }
          else { line = "Bravo, tu as trouvé !"; claps = 3; bonus = 1; }

          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect(line, claps);
          document.querySelectorAll("#choices .choice-btn").forEach(b => (b.disabled = true));
          C.later(() => C.speakCompanion("J'adore les fraises Tagada !"), 1100);

          st.stars += bonus;
          C.state.stars += bonus;
          st.roundsThisSession += 1;
          updateHeaderHUD(Math.round((st.roundsThisSession / MATH_TARGET) * 100), st.stars);
          C.saveProgress();
          C.later(renderCalculs, 2300);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(spoken, 0.72);
  }

  /* =========================================================
     15. LE PANIER DE FRAISES (DÉNOMBREMENT DRAG & DROP)
     ========================================================= */
  const PANIER_TARGET = 8;

  function enterPanier() {
    C.state.panier.roundsThisSession = 0;
    renderPanier();
  }

  function renderPanier() {
    const st = C.state.panier;
    if (st.roundsThisSession >= PANIER_TARGET) {
      C.showSessionCheckpoint(
        "🧺", `${PANIER_TARGET} paniers remplis !`,
        "Bravo pour tout ce comptage ! Tu veux continuer ou changer de jeu ?",
        "Bravo pour tout ce comptage ! Tu veux continuer ou changer de jeu ?",
        enterPanier,
        "chapter:maths"
      );
      return;
    }

    const [nameA, nameB] = C.shuffle(D.MATH_NAMES).slice(0, 2);
    const targetA = 2 + C.pick(5);
    const targetB = 2 + C.pick(5);
    let countA = 0, countB = 0;
    const instruction = `Donne ${targetA} fraises à ${nameA}, puis ${targetB} fraises à ${nameB}.`;
    const pct = Math.round((st.roundsThisSession / PANIER_TARGET) * 100);

    mountStage("panier", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Fais glisser les fraises vers les enfants !</div>
      <div class="panier-instruction">${instruction}</div>
      <div class="panier-scene">
        <div class="panier-basket">
          🧺
          <div class="panier-berry" id="panierBerry">🍓</div>
          <div class="panier-berry-hint">👆 Glisse la fraise vers un enfant</div>
        </div>
        <div class="panier-targets">
          <div class="panier-person" id="personA" data-person="A">
            <div class="panier-avatar">🧒</div>
            <div class="panier-name">${nameA}</div>
            <div class="panier-count" id="countA">0</div>
            <div class="panier-goal">sur ${targetA}</div>
            <div class="panier-berries-row" id="rowA"></div>
          </div>
          <div class="panier-person" id="personB" data-person="B">
            <div class="panier-avatar">🧒</div>
            <div class="panier-name">${nameB}</div>
            <div class="panier-count" id="countB">0</div>
            <div class="panier-goal">sur ${targetB}</div>
            <div class="panier-berries-row" id="rowB"></div>
          </div>
        </div>
      </div>
      <div id="panierTotalSlot"></div>
    `, { block: true });

    const berry = document.getElementById("panierBerry");
    C.attachDrag(berry, ".panier-person", (_, slot) => {
      if (!slot) return;
      const who = slot.getAttribute("data-person");
      if (who === "A" && countA < targetA) {
        countA += 1;
        document.getElementById("countA").textContent = countA;
        document.getElementById("rowA").textContent = "🍓".repeat(countA);
        if (countA === targetA) document.getElementById("personA").classList.add("done");
      } else if (who === "B" && countB < targetB) {
        countB += 1;
        document.getElementById("countB").textContent = countB;
        document.getElementById("rowB").textContent = "🍓".repeat(countB);
        if (countB === targetB) document.getElementById("personB").classList.add("done");
      } else {
        return;
      }

      C.playChime();
      C.burstStars(slot);

      if (countA === targetA && countB === targetB) {
        const total = targetA + targetB;
        berry.style.visibility = "hidden";
        C.reactCorrect("Bravo, toutes les fraises sont distribuées !", 4);
        const bubble = document.getElementById("bubble");
        if (bubble) bubble.textContent = "Combien de fraises cela fait en tout ? Regarde le nombre…";

        document.getElementById("panierTotalSlot").innerHTML = `
          <div class="panier-total">
            <div class="panier-total-label">Total des fraises</div>
            <div class="panier-total-num">${total}</div>
          </div>
        `;

        st.stars += 2;
        C.state.stars += 2;
        st.roundsThisSession += 1;
        updateHeaderHUD(Math.round((st.roundsThisSession / PANIER_TARGET) * 100), st.stars);
        C.saveProgress();

        C.later(() => {
          C.speak(`${nameA} et ${nameB} ont ${total} fraises en tout.`, 0.72);
          if (bubble) bubble.textContent = `Ça fait ${total} fraises en tout !`;
          C.later(renderPanier, 3200);
        }, 4500);
      }
    });

    C.speak(instruction, 0.72);
  }

  /* =========================================================
     16. LA MONNAIE (PIÈCES ET BILLETS EN EUROS)
     ========================================================= */
  const MONNAIE_TARGET = 8;

  function enterMonnaie() {
    C.state.monnaie.roundsThisSession = 0;
    renderMonnaie();
  }

  function renderMonnaie() {
    const st = C.state.monnaie;
    if (st.roundsThisSession >= MONNAIE_TARGET) {
      C.showSessionCheckpoint(
        "💰", `${MONNAIE_TARGET} sommes composées !`,
        "Bravo, tu sais bien compter la monnaie ! Tu veux continuer ?",
        "Bravo pour toute cette monnaie comptée ! Tu veux continuer ou changer de jeu ?",
        enterMonnaie,
        "chapter:maths"
      );
      return;
    }

    const target = 3 + C.pick(18);
    let total = 0;
    const pct = Math.round((st.roundsThisSession / MONNAIE_TARGET) * 100);

    mountStage("monnaie", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Glisse les pièces et billets dans ta bourse !</div>
      <div class="monnaie-target">
        <div class="monnaie-target-label">Somme à composer</div>
        <div class="monnaie-target-num">${target} €</div>
      </div>
      <div class="monnaie-purse" id="moneyPurse">
        <div class="monnaie-purse-label">Ta bourse</div>
        <div class="monnaie-purse-total" id="purseTotal">0 €</div>
        <div class="monnaie-purse-row" id="purseRow"></div>
      </div>
      <div class="monnaie-bank" id="moneyBank">
        ${D.MONNAIE_PIECES.map(p => `<div class="${p.type === "coin" ? "monnaie-coin" : "monnaie-note"}" data-value="${p.value}">${p.label}</div>`).join("")}
      </div>
    `, { block: true });

    document.querySelectorAll("#moneyBank > div").forEach(el => {
      C.attachDrag(el, ".monnaie-purse", (dragTile, slot) => {
        if (!slot) return;
        const val = parseInt(dragTile.getAttribute("data-value"), 10);
        total += val;
        const totalEl = document.getElementById("purseTotal");
        const rowEl = document.getElementById("purseRow");
        const purse = document.getElementById("moneyPurse");
        totalEl.textContent = total + " €";
        rowEl.textContent = (rowEl.textContent ? rowEl.textContent + " + " : "") + val + " €";

        if (total === target) {
          C.burstStars(slot);
          C.reactCorrect("Bravo, la somme est exacte !", 4);
          document.querySelectorAll("#moneyBank > div").forEach(x => (x.style.pointerEvents = "none"));
          st.stars += 3;
          C.state.stars += 3;
          st.roundsThisSession += 1;
          updateHeaderHUD(Math.round((st.roundsThisSession / MONNAIE_TARGET) * 100), st.stars);
          C.saveProgress();
          C.later(renderMonnaie, 1700);
        } else if (total > target) {
          purse.classList.add("overshoot");
          C.reactWrong();
          C.later(() => {
            total = 0;
            totalEl.textContent = "0 €";
            rowEl.textContent = "";
            purse.classList.remove("overshoot");
          }, 950);
        } else {
          C.playChime();
          C.burstStars(slot);
        }
      });
    });

    C.speak(`Compose une somme de ${target} euros.`, 0.74);
  }

  /* =========================================================
     17. LE CALENDRIER (JOURS DE LA SEMAINE & SAISONS)
     ========================================================= */
  function renderCalendrierMenu() {
    const st = C.state.calendrier;
    mountStage("calendrier", null, st.joursStars + st.saisonsStars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Choisis une activité sur le calendrier !</div>
      <div class="submenu-grid">
        <button class="submenu-btn" id="calJoursBtn">
          <div class="submenu-emoji">📆</div>
          <div class="submenu-title">Les jours de la semaine</div>
        </button>
        <button class="submenu-btn" id="calSaisonsBtn">
          <div class="submenu-emoji">🍂</div>
          <div class="submenu-title">Les 4 saisons</div>
        </button>
      </div>
    `);
    document.getElementById("calJoursBtn").addEventListener("click", renderCalJours);
    document.getElementById("calSaisonsBtn").addEventListener("click", renderCalSaisons);
  }

  function renderCalJours() {
    const st = C.state.calendrier;
    const order = C.shuffle(D.CAL_DAYS.map((_, i) => i));
    let placedCount = 0;

    mountStage("calendrier", 0, st.joursStars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Range les 7 jours de la semaine, de Lundi à Dimanche !</div>
      <div class="slots">
        ${D.CAL_DAYS.map((_, i) => `<div class="cal-day-slot" data-pos="${i}"></div>`).join("")}
      </div>
      <div class="tile-bank" id="bank">
        ${order.map(i => `<div class="cal-day-tile" data-day="${i}">${D.CAL_DAYS[i]}</div>`).join("")}
      </div>
    `, { backTarget: "calendrier" });

    document.querySelectorAll("#bank .cal-day-tile").forEach(tile => {
      C.attachDrag(tile, ".cal-day-slot", (dragTile, slot) => {
        if (!slot || slot.classList.contains("filled")) return;
        const pos = parseInt(slot.getAttribute("data-pos"), 10);
        const day = parseInt(dragTile.getAttribute("data-day"), 10);
        if (pos === day) {
          slot.textContent = D.CAL_DAYS[day];
          slot.classList.add("filled");
          dragTile.classList.add("placed");
          C.burstStars(slot);
          placedCount += 1;
          updateHeaderHUD(Math.round((placedCount / 7) * 100), st.joursStars);
          if (placedCount % 3 === 0 || placedCount === 7) C.reactCorrect();
          else C.playChime();

          if (placedCount === 7) {
            st.joursStars += 5;
            C.state.stars += 5;
            st.joursDone = true;
            C.saveProgress();
            C.later(() => {
              C.showComplete("📆", "La semaine est en ordre !", `Tu connais les 7 jours de la semaine, ${st.joursStars} étoiles gagnées !`, "calendrier", renderCalJours);
            }, 900);
          }
        } else {
          dragTile.classList.add("tile-wrong");
          slot.classList.add("flash-wrong");
          C.reactWrong();
          C.later(() => {
            dragTile.classList.remove("tile-wrong");
            slot.classList.remove("flash-wrong");
          }, 450);
        }
      });
    });

    C.speak("Range les jours de la semaine dans l'ordre, en commençant par lundi.", 0.74);
  }

  function renderCalSaisons() {
    const st = C.state.calendrier;
    if (st.saisonsIndex >= D.CAL_SEASONS.length) {
      C.showComplete("🍂", "Bravo pour les saisons !", `Tu as reconnu toutes les saisons, ${st.saisonsStars} étoiles gagnées !`, "calendrier", renderCalSaisons);
      return;
    }
    const item = D.CAL_SEASONS[st.saisonsOrder[st.saisonsIndex]];
    const choices = C.shuffle([item.correct, ...item.distractors]);
    const pct = Math.round((st.saisonsIndex / D.CAL_SEASONS.length) * 100);

    mountStage("calendrier", pct, st.saisonsStars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Quelle saison est-ce ?</div>
      <div class="cal-season-display">${item.emoji}</div>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn formes-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `, { backTarget: "calendrier" });

    document.querySelectorAll("#choices .formes-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === item.correct) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .formes-choice").forEach(b => (b.disabled = true));
          C.later(() => C.speak(item.correct), 500);
          st.saisonsStars += 1;
          C.state.stars += 1;
          st.saisonsIndex += 1;
          updateHeaderHUD(Math.round((st.saisonsIndex / D.CAL_SEASONS.length) * 100), st.saisonsStars);
          C.saveProgress();
          C.later(renderCalSaisons, 1400);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak("Quelle saison est-ce ?");
  }

  /* =========================================================
     18. SÉCURITÉ & PERMIS PIÉTON
     ========================================================= */
  function renderSecurite() {
    const st = C.state.securite;
    if (st.index >= D.SECURITE_QUESTIONS.length) {
      C.showComplete("🚦", "Permis Piéton validé !", `Tu connais tous les bons réflexes, ${st.stars} étoiles gagnées !`, "securite");
      return;
    }
    const item = D.SECURITE_QUESTIONS[st.index];
    const choices = C.shuffle(item.choices);
    const pct = Math.round((st.index / D.SECURITE_QUESTIONS.length) * 100);

    mountStage("securite", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Réfléchis bien avant de répondre !</div>
      <div class="securite-scene">${item.emoji}</div>
      <div class="securite-question">${item.q}</div>
      <button class="sound-btn" id="replaySecBtn" aria-label="Réécouter la question">
        🔊 <span class="sound-btn-label">Réécouter</span>
      </button>
      <div class="securite-choices" id="choices">
        ${choices.map(c => `<button class="securite-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.getElementById("replaySecBtn").addEventListener("click", () => C.speak(item.q, 0.76));
    document.querySelectorAll("#choices .securite-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === item.correct) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .securite-choice").forEach(b => (b.disabled = true));
          st.stars += 1;
          C.state.stars += 1;
          st.index += 1;
          updateHeaderHUD(Math.round((st.index / D.SECURITE_QUESTIONS.length) * 100), st.stars);
          C.saveProgress();
          C.later(renderSecurite, 1500);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(item.q, 0.76);
  }

  /* =========================================================
     19. L'HEURE (HORLOGE ANALOGIQUE)
     ========================================================= */
  function renderHeure() {
    const st = C.state.heure;
    if (st.index >= 12) {
      C.showComplete("🕐", "L'Heure, c'est acquis !", `Tu sais lire l'horloge, ${st.stars} étoiles gagnées !`, "heure");
      return;
    }
    const hour = st.order[st.index];
    const minute = Math.random() < 0.5 ? 0 : 30;
    const pct = Math.round((st.index / 12) * 100);
    const correctLabel = C.formatTimeFR(hour, minute);

    const set = new Set([correctLabel]);
    let guard = 0;
    while (set.size < 4 && guard < 30) {
      guard++;
      set.add(C.formatTimeFR(1 + C.pick(12), Math.random() < 0.5 ? 0 : 30));
    }
    const choices = C.shuffle(Array.from(set));

    const angleMin = minute * 6;
    const angleHour = (hour % 12) * 30 + minute * 0.5;
    const clockSVG = `
      <svg viewBox="0 0 200 200" width="184" height="184" role="img" aria-label="Horloge">
        <circle cx="100" cy="100" r="92" fill="#FFFDF7" stroke="#9A580B" stroke-width="6"/>
        ${Array.from({ length: 12 }, (_, i) => {
          const num = i === 0 ? 12 : i;
          const a = (i * 30 * Math.PI) / 180;
          const x1 = 100 + Math.sin(a) * 84, y1 = 100 - Math.cos(a) * 84;
          const x2 = 100 + Math.sin(a) * 76, y2 = 100 - Math.cos(a) * 76;
          const tx = 100 + Math.sin(a) * 63, ty = 100 - Math.cos(a) * 63 + 5;
          return `
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9A580B" stroke-width="3"/>
            <text x="${tx}" y="${ty}" text-anchor="middle" font-size="13" font-weight="700" fill="#5C4E3E">${num}</text>
          `;
        }).join("")}
        <line x1="100" y1="100" x2="${100 + Math.sin((angleHour * Math.PI) / 180) * 42}" y2="${100 - Math.cos((angleHour * Math.PI) / 180) * 42}" stroke="#241C15" stroke-width="7" stroke-linecap="round"/>
        <line x1="100" y1="100" x2="${100 + Math.sin((angleMin * Math.PI) / 180) * 64}" y2="${100 - Math.cos((angleMin * Math.PI) / 180) * 64}" stroke="#C77A1B" stroke-width="5" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="6" fill="#241C15"/>
      </svg>
    `;

    mountStage("heure", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Quelle heure est-il ?</div>
      <div class="clock-face">${clockSVG}</div>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn heure-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.querySelectorAll("#choices .heure-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === correctLabel) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .heure-choice").forEach(b => (b.disabled = true));
          C.later(() => C.speak("Il est " + correctLabel), 550);
          st.stars += 1;
          C.state.stars += 1;
          st.index += 1;
          updateHeaderHUD(Math.round((st.index / 12) * 100), st.stars);
          C.saveProgress();
          C.later(renderHeure, 1600);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak("Quelle heure est-il ?");
  }

  /* =========================================================
     20. FORMES & COULEURS (ACCORD GENRE CORRIGÉ : UNE ÉTOILE)
     ========================================================= */
  const FORMES_TARGET = 10;

  function enterFormes() {
    C.state.formes.roundsThisSession = 0;
    renderFormes();
  }

  function renderFormes() {
    const st = C.state.formes;
    if (st.roundsThisSession >= FORMES_TARGET) {
      C.showSessionCheckpoint(
        "🔷", `${FORMES_TARGET} formes et couleurs reconnues !`,
        "Bravo ! Tu veux continuer encore un peu ?",
        "Bravo ! Tu veux continuer encore un peu ou changer de jeu ?",
        enterFormes,
        "chapter:monde"
      );
      return;
    }

    const shape = D.SHAPES[C.pick(D.SHAPES.length)];
    const colorName = D.COLOR_NAMES[C.pick(D.COLOR_NAMES.length)];
    const askShape = Math.random() < 0.5;
    const correct = askShape ? shape.name : colorName;
    const pool = askShape ? D.SHAPES.map(s => s.name) : D.COLOR_NAMES;
    const distractors = C.shuffle(pool.filter(x => x !== correct)).slice(0, 3);
    const choices = C.shuffle([correct, ...distractors]);
    const pct = Math.round((st.roundsThisSession / FORMES_TARGET) * 100);

    mountStage("formes", pct, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Observe bien !</div>
      <div class="shape-display">${C.shapeSVG(shape.name, D.COLOR_MAP[colorName])}</div>
      <div class="formes-question">${askShape ? "Quelle est cette forme ?" : "De quelle couleur est-elle ?"}</div>
      <div class="choices-grid" id="choices">
        ${choices.map(c => `<button class="choice-btn formes-choice" data-val="${c}">${c}</button>`).join("")}
      </div>
    `);

    document.querySelectorAll("#choices .formes-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-val") === correct) {
          btn.classList.add("correct");
          C.burstStars(btn);
          C.reactCorrect();
          document.querySelectorAll("#choices .formes-choice").forEach(b => (b.disabled = true));
          C.later(() => C.speak(askShape ? `C'est ${shape.art} ${shape.name}` : `C'est ${colorName}`), 550);
          st.stars += 1;
          C.state.stars += 1;
          st.roundsThisSession += 1;
          updateHeaderHUD(Math.round((st.roundsThisSession / FORMES_TARGET) * 100), st.stars);
          C.saveProgress();
          C.later(renderFormes, 1500);
        } else {
          btn.classList.add("wrong");
          C.reactWrong();
          C.later(() => btn.classList.remove("wrong"), 420);
        }
      });
    });

    C.speak(askShape ? "Quelle est cette forme ?" : "De quelle couleur est-elle ?");
  }

  /* =========================================================
     21. L'ÎLE DES MOTS ANGLAIS (NOMBRES 1-500 PAR TRANCHES FLUIDES)
     ========================================================= */
  const NUMBER_RANGES = [
    { label: "1 à 20", min: 1, max: 20 },
    { label: "21 à 50", min: 21, max: 50 },
    { label: "51 à 100", min: 51, max: 100 },
    { label: "101 à 200", min: 101, max: 200 },
    { label: "201 à 300", min: 201, max: 300 },
    { label: "301 à 400", min: 301, max: 400 },
    { label: "401 à 500", min: 401, max: 500 }
  ];

  function renderAnglais() {
    const st = C.state.anglais;
    const cat = D.ENGLISH_CATEGORIES.find(c => c.id === st.currentCat) || D.ENGLISH_CATEGORIES[0];

    let wordsToShow = cat.words;
    let rangesHTML = "";
    if (cat.isNumbers) {
      const rIdx = st.numberRange || 0;
      const range = NUMBER_RANGES[rIdx] || NUMBER_RANGES[0];
      wordsToShow = cat.words.filter(w => w.num >= range.min && w.num <= range.max);
      rangesHTML = `
        <div class="isl-ranges" id="islRanges">
          ${NUMBER_RANGES.map((r, i) => `
            <button class="isl-range-btn ${i === rIdx ? "active" : ""}" data-range="${i}">${r.label}</button>
          `).join("")}
        </div>
      `;
    }

    mountStage("anglais", null, st.stars, `
      <div class="isl-header">
        <div class="isl-parrot" id="islParrot" aria-hidden="true">🦜</div>
        <div>
          <div class="isl-title">L'Île des Mots Anglais</div>
          <div class="isl-sub">Touche une carte, écoute le mot et répète-le deux fois !</div>
        </div>
      </div>
      <div class="isl-hint">🔊 Touche une carte pour la retourner et entendre l'anglais.</div>
      <div class="isl-cats" id="islCats">
        ${D.ENGLISH_CATEGORIES.map(c => `
          <button class="isl-cat-btn ${c.id === cat.id ? "active" : ""}" data-cat="${c.id}">
            <span class="isl-cat-ic" aria-hidden="true">${c.icon}</span>
            <span>${c.name}</span>
          </button>
        `).join("")}
      </div>
      <h3 class="isl-board-title">${cat.icon} ${cat.name}</h3>
      ${rangesHTML}
      <div class="isl-grid" id="islGrid">
        ${wordsToShow.map(w => `
          <div class="isl-card" role="button" tabindex="0" data-fr="${w.fr}" data-en="${w.en}" data-cat="${cat.id}">
            <div class="isl-card-inner">
              <div class="isl-face isl-front">
                <div class="isl-ic">${w.icon}</div>
                <div class="isl-fr">${w.fr}</div>
              </div>
              <div class="isl-face isl-back">
                <div class="isl-ic">${w.icon}</div>
                <div class="isl-en">${w.en}</div>
                <button class="isl-replay" aria-label="Réécouter ${w.en}">🔊</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `, { block: true });

    document.querySelectorAll("#islCats .isl-cat-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        st.currentCat = btn.getAttribute("data-cat");
        C.saveProgress();
        renderAnglais();
      });
    });

    document.querySelectorAll("#islRanges .isl-range-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        st.numberRange = parseInt(btn.getAttribute("data-range"), 10);
        renderAnglais();
      });
    });

    function triggerSpeak(card) {
      const en = card.getAttribute("data-en");
      const fr = card.getAttribute("data-fr");
      const cid = card.getAttribute("data-cat");
      const parrot = document.getElementById("islParrot");
      if (parrot) {
        parrot.classList.remove("isl-talk");
        void parrot.offsetWidth;
        parrot.classList.add("isl-talk");
      }
      C.speakEnglishTwice(en);
      const key = cid + ":" + fr;
      if (!st.discovered.includes(key)) {
        st.discovered.push(key);
        st.stars += 1;
        C.state.stars += 1;
        C.saveProgress();
        updateHeaderHUD(null, st.stars);
      }
    }

    document.querySelectorAll("#islGrid .isl-card").forEach(card => {
      const toggle = () => {
        const wasFlipped = card.classList.contains("flipped");
        document.querySelectorAll("#islGrid .isl-card").forEach(c => c.classList.remove("flipped"));
        if (!wasFlipped) {
          card.classList.add("flipped");
          triggerSpeak(card);
        }
      };
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
      const replay = card.querySelector(".isl-replay");
      if (replay) {
        replay.addEventListener("click", e => { e.stopPropagation(); triggerSpeak(card); });
      }
    });
  }

  /* =========================================================
     22. MINI-CONVERSATIONS (PHRASES ANGLAISES)
     ========================================================= */
  function renderAnglaisPhrases() {
    const st = C.state.anglaisphrases;

    mountStage("anglaisphrases", null, st.stars, `
      <div class="isl-header">
        <div class="isl-parrot" id="islParrot" aria-hidden="true">🦜</div>
        <div>
          <div class="isl-title">Mini-Conversations</div>
          <div class="isl-sub">Touche une phrase pour découvrir et écouter l'anglais deux fois !</div>
        </div>
      </div>
      <div class="isl-phrase-list" id="phraseList">
        ${D.ENGLISH_SENTENCES.map((s, i) => `
          <button class="isl-phrase-card ${st.discovered.includes(i) ? "revealed" : ""}" data-idx="${i}">
            <div class="isl-phrase-fr">${s.fr}</div>
            <div class="isl-phrase-hint">👆 Touche pour découvrir en anglais</div>
            <div class="isl-phrase-en">🇬🇧 ${s.en}</div>
          </button>
        `).join("")}
      </div>
    `, { block: true });

    document.querySelectorAll("#phraseList .isl-phrase-card").forEach(card => {
      card.addEventListener("click", () => {
        const idx = parseInt(card.getAttribute("data-idx"), 10);
        const s = D.ENGLISH_SENTENCES[idx];
        card.classList.add("revealed");
        const parrot = document.getElementById("islParrot");
        if (parrot) {
          parrot.classList.remove("isl-talk");
          void parrot.offsetWidth;
          parrot.classList.add("isl-talk");
        }
        C.speakEnglishTwice(s.en);
        if (!st.discovered.includes(idx)) {
          st.discovered.push(idx);
          st.stars += 1;
          C.state.stars += 1;
          C.saveProgress();
          updateHeaderHUD(null, st.stars);
        }
      });
    });
  }

  /* =========================================================
     23. APPRENDS EN CHANTANT — ACCENT ANGLAIS (ALPHABET & 1-50)
     ========================================================= */
  const CHANT_STEP_MS = 2800;
  let chantState = null;

  function renderChantMenu() {
    const st = C.state.chant;
    mountStage("chant", null, st.stars, `
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Choisis ta chanson en anglais pour répéter avec la voix !</div>
      <div class="submenu-grid">
        <button class="submenu-btn" id="chantAlpha">
          <div class="submenu-emoji">🔤</div>
          <div class="submenu-title">L'alphabet en anglais</div>
        </button>
        <button class="submenu-btn" id="chantNum">
          <div class="submenu-emoji">🔢</div>
          <div class="submenu-title">Les chiffres en anglais (1 à 50)</div>
        </button>
      </div>
    `);
    document.getElementById("chantAlpha").addEventListener("click", () => startChant("alphabet"));
    document.getElementById("chantNum").addEventListener("click", () => startChant("numbers"));
  }

  function startChant(kind) {
    C.stopActivity();
    let items;
    if (kind === "alphabet") {
      items = D.ALPHABET.map(l => ({ display: l, sub: "", spoken: l }));
    } else {
      const numCat = D.ENGLISH_CATEGORIES.find(c => c.id === "nombres");
      if (numCat && numCat.words.length >= 50) {
        items = numCat.words.slice(0, 50).map(w => ({ display: String(w.num), sub: w.en, spoken: w.en }));
      } else {
        items = Array.from({ length: 50 }, (_, i) => ({ display: String(i + 1), sub: "", spoken: String(i + 1) }));
      }
    }
    chantState = { kind, items, idx: 0, paused: false };
    renderChantStep();
  }

  function renderChantStep() {
    const cs = chantState;
    const st = C.state.chant;
    if (cs.idx >= cs.items.length) {
      st.stars += 5;
      C.state.stars += 5;
      C.saveProgress();
      C.showComplete(
        "🎵", "La chanson est terminée !",
        cs.kind === "alphabet" ? "Tu connais toute la chanson de l'alphabet en anglais !" : "Tu connais les chiffres en anglais jusqu'à 50 !",
        "chant",
        () => startChant(cs.kind)
      );
      return;
    }

    const item = cs.items[cs.idx];
    const pct = Math.round((cs.idx / cs.items.length) * 100);
    const subHTML = item.sub
      ? `<div style="font-size:21px; font-weight:700; color:var(--ch-anglais-2); margin:-10px 0 14px;">🇬🇧 ${item.sub}</div>`
      : "";

    mountStage("chant", pct, st.stars, `
      <div class="chant-note" aria-hidden="true">🎵</div>
      ${C.companionHTML()}
      <div class="speech-bubble" id="bubble">Écoute et répète en anglais !</div>
      <button class="chant-display" id="chantCardBtn" aria-label="Réécouter ${item.spoken}">${item.display}</button>
      ${subHTML}
      <div class="chant-controls">
        <button class="secondary-btn" id="chantPause">${cs.paused ? "▶️ Reprendre" : "⏸️ Pause"}</button>
        <button class="primary-btn" id="chantNext">⏭️ Suivant</button>
      </div>
    `, { backTarget: "chant" });

    const comp = document.getElementById("companion");
    if (comp) { comp.classList.remove("idle"); comp.classList.add("singing"); }

    document.getElementById("chantCardBtn").addEventListener("click", () => {
      C.speakEnglish(item.spoken, 0.72);
    });

    document.getElementById("chantPause").addEventListener("click", () => {
      cs.paused = !cs.paused;
      C.stopActivity();
      document.getElementById("chantPause").textContent = cs.paused ? "▶️ Reprendre" : "⏸️ Pause";
      if (!cs.paused) scheduleChantNext();
    });
    document.getElementById("chantNext").addEventListener("click", () => {
      C.stopActivity();
      cs.idx += 1;
      renderChantStep();
    });

    C.speakEnglish(item.spoken, 0.72);
    scheduleChantNext();
  }

  function scheduleChantNext() {
    if (chantState.paused) return;
    C.later(() => {
      chantState.idx += 1;
      renderChantStep();
    }, CHANT_STEP_MS);
  }

  /* =========================================================
     POINT D'ENTRÉE UNIQUE APPELÉ PAR APP.JS
     ========================================================= */
  function start(gameId) {
    switch (gameId) {
      case "chateau":        renderChateau(); break;
      case "voyelles":       renderVoyelles(); break;
      case "sons":           enterSons(); break;
      case "lettres":        renderLettres(); break;
      case "ferme":          renderSyllableGame("ferme", D.FERME_WORDS); break;
      case "village":        renderSyllableGame("village", D.VILLAGE_WORDS); break;
      case "melange":        renderSyllableGame("melange", D.ALL_WORDS, { distractors: true, highlightKey: true }); break;
      case "memory":         enterMemory(); break;
      case "phrases":        renderPhrases(); break;
      case "dragcursive":    renderDragCursive(); break;
      case "attachees":      renderAttachees(); break;
      case "grammaire":      enterGrammaire(); break;
      case "compter":        enterCompter(1); break;
      case "calculs":        enterCalculs(); break;
      case "panier":         enterPanier(); break;
      case "monnaie":        enterMonnaie(); break;
      case "calendrier":     renderCalendrierMenu(); break;
      case "securite":       renderSecurite(); break;
      case "heure":          renderHeure(); break;
      case "formes":         enterFormes(); break;
      case "anglais":        renderAnglais(); break;
      case "anglaisphrases": renderAnglaisPhrases(); break;
      case "chant":          renderChantMenu(); break;
      default:               window.RoyaumeApp.go("map");
    }
  }

  window.RoyaumeGames = { start };
})();
