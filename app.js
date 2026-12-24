/* =========================================================
   APP.JS — ACCUEIL HUB, DÉFI DU JOUR, RANG, CHAPITRES & PARENT
   ========================================================= */
(function () {
  "use strict";

  const D = window.RoyaumeData;
  const C = window.RoyaumeCore;
  const app = document.getElementById("app");
  let currentScreen = "map";

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Calcul unifié de la progression des 23 jeux ---------- */
  const TOTAL_EN_WORDS = D.ENGLISH_CATEGORIES.reduce((sum, cat) => sum + cat.words.length, 0);

  function getGameProgress(gameId) {
    const st = C.state;
    switch (gameId) {
      case "chateau":        return { cur: st.chateau.index, total: D.ALPHABET.length, stars: st.chateau.stars };
      case "voyelles":       return { cur: st.voyelles.foundVowels.length + st.voyelles.foundConsonants.length, total: 26, stars: st.voyelles.stars };
      case "sons":           return { cur: st.sons.fastSet.length, total: D.UNIQUE_SOUNDS.length, stars: st.sons.stars };
      case "lettres":        return { cur: st.lettres.index, total: D.LETTRES_TOTAL, stars: st.lettres.stars };
      case "ferme":          return { cur: st.ferme.index, total: D.FERME_WORDS.length, stars: st.ferme.stars };
      case "village":        return { cur: st.village.index, total: D.VILLAGE_WORDS.length, stars: st.village.stars };
      case "melange":        return { cur: st.melange.index, total: D.ALL_WORDS.length, stars: st.melange.stars };
      case "memory":         return { cur: null, total: null, stars: st.memory.stars };
      case "phrases":        return { cur: st.phrases.index, total: D.PHRASES.length, stars: st.phrases.stars };
      case "dragcursive":    return { cur: st.dragcursive.index, total: D.ATTACHEES_WORDS.length, stars: st.dragcursive.stars };
      case "attachees":      return { cur: st.attachees.index, total: D.ATTACHEES_WORDS.length, stars: st.attachees.stars };
      case "grammaire":      return { cur: null, total: null, stars: st.grammaire.stars };
      case "compter":        return { cur: null, total: null, stars: st.compter.stars, customBadge: st.compter.expertUnlocked ? "🎓 Expert" : null };
      case "calculs":        return { cur: null, total: null, stars: st.calculs.stars };
      case "panier":         return { cur: null, total: null, stars: st.panier.stars };
      case "monnaie":        return { cur: null, total: null, stars: st.monnaie.stars };
      case "calendrier":     return { cur: (st.calendrier.joursDone ? 1 : 0) + st.calendrier.saisonsIndex, total: 1 + D.CAL_SEASONS.length, stars: st.calendrier.joursStars + st.calendrier.saisonsStars };
      case "securite":       return { cur: st.securite.index, total: D.SECURITE_QUESTIONS.length, stars: st.securite.stars };
      case "heure":          return { cur: st.heure.index, total: 12, stars: st.heure.stars };
      case "formes":         return { cur: null, total: null, stars: st.formes.stars };
      case "anglais":        return { cur: st.anglais.discovered.length, total: TOTAL_EN_WORDS, stars: st.anglais.stars };
      case "anglaisphrases": return { cur: st.anglaisphrases.discovered.length, total: D.ENGLISH_SENTENCES.length, stars: st.anglaisphrases.stars };
      case "chant":          return { cur: null, total: null, stars: st.chant.stars };
      default:               return { cur: null, total: null, stars: 0 };
    }
  }

  function getGamePercent(p) {
    if (p.total && p.total > 0) return Math.min(100, Math.round((p.cur / p.total) * 100));
    return Math.min(100, Math.round((p.stars / 20) * 100));
  }

  function getChapterStats(chap) {
    let stars = 0;
    let pctSum = 0;
    chap.games.forEach(gid => {
      const p = getGameProgress(gid);
      stars += p.stars;
      pctSum += getGamePercent(p);
    });
    return {
      stars,
      pct: Math.round(pctSum / chap.games.length)
    };
  }

  /* ---------- Navigation centrale ---------- */
  function go(screen) {
    C.stopActivity();
    window.scrollTo(0, 0);
    currentScreen = screen;

    if (screen === "map") {
      renderHub();
    } else if (screen === "dashboard") {
      renderDashboard();
    } else if (screen.startsWith("chapter:")) {
      renderChapter(screen.slice(8));
    } else if (D.GAMES[screen]) {
      C.state.lastGame = screen;
      C.saveProgress();
      if (window.RoyaumeGames && typeof window.RoyaumeGames.start === "function") {
        window.RoyaumeGames.start(screen);
      } else {
        renderHub();
      }
    } else {
      renderHub();
    }
  }

  /* ---------- 1. ACCUEIL HUB (RANG + DÉFI DU JOUR + 6 CHAPITRES) ---------- */
  function renderHub() {
    C.ensureDailyFresh();
    const st = C.state;
    const rank = C.getRank(st.stars);
    const greeting = st.childName
      ? `Bonjour ${escapeHTML(st.childName)} ! Prête pour de nouvelles aventures ?`
      : "Choisis un thème ou lance le Défi du jour !";

    // Badge de rang
    const nextRankText = rank.next
      ? `<span class="rank-next">· Prochain rang à ${rank.next} ⭐</span>`
      : `<span class="rank-next">· Rang maximum !</span>`;

    // Carte Défi du jour (3 missions automatiques renouvelées chaque jour)
    const missions = C.getDailyMissions();
    const doneCount = missions.filter(id => st.daily.done.includes(id)).length;
    const allDone = doneCount === missions.length;

    const missionsHTML = missions.map(gid => {
      const g = D.GAMES[gid];
      const chap = D.CHAPTERS.find(c => c.id === g.chapter);
      const isDone = st.daily.done.includes(gid);
      return `
        <button class="daily-mission ${isDone ? "done" : ""}" data-daily-game="${gid}">
          <span class="daily-m-emoji" aria-hidden="true">${g.emoji}</span>
          <div class="daily-m-info">
            <div class="daily-m-name">${g.title}</div>
            <div class="daily-m-sub">${chap ? chap.title : ""}</div>
          </div>
          <span class="daily-check" aria-hidden="true">${isDone ? "✅" : "▶"}</span>
        </button>
      `;
    }).join("");

    let rewardBarHTML = "";
    if (allDone && !st.daily.bonusClaimed) {
      rewardBarHTML = `
        <div class="daily-reward-bar">
          <button class="daily-claim-btn" id="claimDailyBtn">🎁 Ouvrir le coffre (+10 ⭐) !</button>
        </div>
      `;
    } else if (st.daily.bonusClaimed) {
      rewardBarHTML = `
        <div class="daily-reward-bar">
          <span class="daily-count all-done">🏆 Défi du jour remporté (+10 ⭐ gagnées) !</span>
        </div>
      `;
    }

    // Bandeau "Reprendre mon aventure"
    let continueHTML = "";
    if (st.lastGame && D.GAMES[st.lastGame]) {
      const g = D.GAMES[st.lastGame];
      continueHTML = `
        <section class="continue-banner" aria-label="Reprendre la dernière activité">
          <div class="continue-info">
            <div class="continue-emoji">${g.emoji}</div>
            <div>
              <div class="continue-kicker">Reprendre mon aventure</div>
              <div class="continue-name">${g.title}</div>
            </div>
          </div>
          <button class="continue-btn" id="continueBtn">Continuer →</button>
        </section>
      `;
    }

    const cardsHTML = D.CHAPTERS.map(chap => {
      const stats = getChapterStats(chap);
      return `
        <button class="chapter-card theme-${chap.theme}" data-chapter="${chap.id}">
          <div class="chapter-top">
            <span class="chapter-icon" aria-hidden="true">${chap.icon}</span>
            <span class="chapter-badge">${chap.games.length} jeux · ⭐ ${stats.stars}</span>
          </div>
          <h2>${chap.title}</h2>
          <p>${chap.subtitle}</p>
          <div class="chapter-progress">
            <div class="chapter-progress-track">
              <div class="chapter-progress-fill" style="width:${stats.pct}%"></div>
            </div>
          </div>
        </button>
      `;
    }).join("");

    app.innerHTML = `
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn" id="settingsBtn" aria-label="Réglages" title="Réglages">⚙️</button>
          <button class="icon-btn" id="dashboardBtn" aria-label="Tableau de bord parent" title="Tableau de bord">📊</button>
        </div>
        <div class="stars-pill" aria-label="Total des étoiles">⭐ ${st.stars}</div>
      </header>

      <div class="hub-hero">
        <h1 class="hub-title">🗺️ Le Royaume des Lettres</h1>
        <p class="hub-sub">${greeting}</p>
        <div class="rank-badge">${rank.icon} ${rank.title} ${nextRankText}</div>
      </div>

      <section class="daily-card" aria-label="Défi du jour">
        <div class="daily-head">
          <h2 class="daily-title">✨ Défi du jour</h2>
          <span class="daily-count ${allDone ? "all-done" : ""}">${doneCount} / ${missions.length} missions</span>
        </div>
        <div class="daily-missions">${missionsHTML}</div>
        ${rewardBarHTML}
      </section>

      ${continueHTML}

      <section class="chapters-grid" aria-label="Les 6 chapitres">
        ${cardsHTML}
      </section>
    `;

    document.getElementById("settingsBtn").addEventListener("click", showSettingsModal);
    document.getElementById("dashboardBtn").addEventListener("click", () => go("dashboard"));

    const contBtn = document.getElementById("continueBtn");
    if (contBtn) contBtn.addEventListener("click", () => go(st.lastGame));

    document.querySelectorAll("[data-daily-game]").forEach(btn => {
      btn.addEventListener("click", () => go(btn.getAttribute("data-daily-game")));
    });

    const claimBtn = document.getElementById("claimDailyBtn");
    if (claimBtn) {
      claimBtn.addEventListener("click", () => {
        if (C.claimDailyBonus()) {
          C.playChime();
          C.playClap(5);
          C.launchConfetti();
          C.speakCompanion("Wouhou ! Tu as réussi le défi du jour ! Dix étoiles bonus !");
          renderHub();
        }
      });
    }

    document.querySelectorAll(".chapter-card").forEach(btn => {
      btn.addEventListener("click", () => go("chapter:" + btn.getAttribute("data-chapter")));
    });
  }

  /* ---------- 2. PAGE D'UN CHAPITRE (LES 3-4 JEUX DU THÈME) ---------- */
  function renderChapter(chapterId) {
    const chap = D.CHAPTERS.find(c => c.id === chapterId);
    if (!chap) { renderHub(); return; }

    const gamesHTML = chap.games.map(gid => {
      const g = D.GAMES[gid];
      const p = getGameProgress(gid);
      const pct = getGamePercent(p);
      const badge = p.customBadge
        ? p.customBadge
        : (p.total ? `${p.cur}/${p.total}` : `⭐ ${p.stars}`);

      return `
        <button class="game-card" data-game="${gid}">
          <div class="game-card-icon theme-${chap.theme}" aria-hidden="true">${g.emoji}</div>
          <div class="game-card-info">
            <div class="game-card-head">
              <h3>${g.title}</h3>
              <span class="game-card-badge">${badge}</span>
            </div>
            <p>${g.desc}</p>
            <div class="game-card-track">
              <div class="game-card-fill" style="width:${pct}%; background:${chap.color};"></div>
            </div>
          </div>
        </button>
      `;
    }).join("");

    app.innerHTML = `
      <header class="topbar">
        <button class="icon-btn" id="backHomeBtn" aria-label="Retour à l'accueil">←</button>
        <div class="stars-pill">⭐ ${C.state.stars}</div>
      </header>

      <section class="chapter-banner theme-${chap.theme}">
        <div class="chapter-banner-icon" aria-hidden="true">${chap.icon}</div>
        <div>
          <h1>${chap.title}</h1>
          <p>${chap.subtitle}</p>
        </div>
      </section>

      <section class="games-grid" aria-label="Jeux du chapitre ${chap.title}">
        ${gamesHTML}
      </section>
    `;

    document.getElementById("backHomeBtn").addEventListener("click", () => go("map"));
    document.querySelectorAll(".game-card").forEach(btn => {
      btn.addEventListener("click", () => go(btn.getAttribute("data-game")));
    });
  }

  /* ---------- 3. RÉGLAGES (PRÉNOM + VOIX FRANÇAISE + VOLUME) ---------- */
  function showSettingsModal() {
    const st = C.state;
    const pct = Math.round(st.volume * 100);
    const frVoices = C.getFrenchVoices();

    const voiceOptions = [
      `<option value="">Automatique (meilleure voix)</option>`,
      ...frVoices.map(v =>
        `<option value="${escapeHTML(v.voiceURI)}" ${v.voiceURI === st.voiceURI ? "selected" : ""}>${escapeHTML(v.name)} (${escapeHTML(v.lang)})</option>`
      )
    ].join("");

    const overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true" aria-label="Réglages">
        <div class="big-emoji">⚙️</div>
        <h2>Réglages</h2>

        <div class="settings-row">
          <label class="settings-label" for="nameInput"><span>👧 Prénom de l'enfant</span></label>
          <input type="text" id="nameInput" class="settings-input" maxlength="24"
                 placeholder="Ex : Léa, Emma, Léo..." value="${escapeHTML(st.childName)}">
        </div>

        <div class="settings-row">
          <label class="settings-label" for="voiceSelect"><span>🗣️ Voix française</span></label>
          <select id="voiceSelect" class="settings-input">${voiceOptions}</select>
        </div>

        <div class="settings-row">
          <label class="settings-label" for="volSlider">
            <span>🔊 Volume du son</span>
            <span id="volPct">${pct}%</span>
          </label>
          <input type="range" min="0" max="150" step="5" value="${pct}" class="settings-slider" id="volSlider">
        </div>

        <div class="settings-tip">
          💡 Astuce : sur PC Windows, Microsoft Edge et Chrome offrent gratuitement des voix françaises encore plus naturelles.
        </div>

        <div class="overlay-btns" style="margin-top:18px;">
          <button class="secondary-btn" id="volTest">🔊 Tester la voix</button>
          <button class="primary-btn" id="volClose">Enregistrer</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const nameInput = document.getElementById("nameInput");
    const voiceSelect = document.getElementById("voiceSelect");
    const slider = document.getElementById("volSlider");
    const label = document.getElementById("volPct");

    voiceSelect.addEventListener("change", () => {
      st.voiceURI = voiceSelect.value;
    });
    slider.addEventListener("input", () => {
      st.volume = parseInt(slider.value, 10) / 100;
      label.textContent = slider.value + "%";
    });
    document.getElementById("volTest").addEventListener("click", () => {
      const n = nameInput.value.trim();
      C.playChime();
      C.speak(n ? `Bonjour ${n}, je suis prêt à jouer avec toi !` : "Bonjour, je suis prêt à jouer avec toi !");
    });
    document.getElementById("volClose").addEventListener("click", () => {
      st.childName = nameInput.value.trim().slice(0, 24);
      st.voiceURI = voiceSelect.value;
      C.saveProgress();
      overlay.remove();
      if (currentScreen === "map") renderHub();
    });
  }

  /* ---------- 4. TABLEAU DE BORD PARENT (COMPLET : 23 JEUX) ---------- */
  function renderDashboard() {
    const st = C.state;
    const rank = C.getRank(st.stars);

    const sectionsHTML = D.CHAPTERS.map(chap => {
      const rows = chap.games.map(gid => {
        const g = D.GAMES[gid];
        const p = getGameProgress(gid);
        const pct = getGamePercent(p);
        const rightText = p.total ? `${p.cur}/${p.total} · ⭐ ${p.stars}` : `⭐ ${p.stars}`;
        return `
          <div class="dash-row">
            <div class="dash-row-top">
              <span>${g.emoji} ${g.title}</span>
              <span>${rightText}</span>
            </div>
            <div class="dash-row-track">
              <div class="dash-row-fill" style="width:${pct}%; background:${chap.color};"></div>
            </div>
          </div>
        `;
      }).join("");

      return `
        <h2 class="dash-section-title">${chap.icon} ${chap.title}</h2>
        <div class="dash-grid">${rows}</div>
      `;
    }).join("");

    app.innerHTML = `
      <header class="topbar">
        <button class="icon-btn" id="backHomeBtn" aria-label="Retour à l'accueil">←</button>
        <div class="stars-pill">⭐ ${st.stars}</div>
      </header>

      <h1 class="dash-title">📊 Tableau de bord parent</h1>

      <div class="dash-summary">
        <div class="dash-summary-card">
          <div class="dash-summary-num">${rank.icon} ${st.stars} ⭐</div>
          <div class="dash-summary-label">${rank.title}</div>
        </div>
        <div class="dash-summary-card">
          <div class="dash-summary-num">⚡ ${st.fastAnswers}</div>
          <div class="dash-summary-label">Réponses rapides (&lt; 5 s)</div>
        </div>
      </div>

      <div class="dash-note">
        💡 Conseil : laisse l'enfant répondre à son rythme, sans aide, pour suivre fidèlement les sons et notions réellement acquis.
      </div>

      ${sectionsHTML}

      <div class="dash-actions">
        <button class="secondary-btn" id="dashBackBtn">← Retour au Royaume</button>
        <button class="danger-btn" id="resetAllBtn">🗑️ Réinitialiser les progrès (Parent)</button>
      </div>
    `;

    document.getElementById("backHomeBtn").addEventListener("click", () => go("map"));
    document.getElementById("dashBackBtn").addEventListener("click", () => go("map"));
    document.getElementById("resetAllBtn").addEventListener("click", showParentResetLock);
  }

  function showParentResetLock() {
    const a = 4 + C.pick(5);
    const b = 3 + C.pick(5);
    const answer = a * b;

    const overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true">
        <div class="big-emoji">🔒</div>
        <h2>Espace Parent</h2>
        <p>Pour remettre tous les progrès à zéro, résous ce calcul : <strong>${a} × ${b} = ?</strong></p>
        <input type="number" id="lockInput" class="settings-input" placeholder="Réponse..." inputmode="numeric">
        <p id="lockErr" style="color:var(--err); font-size:14px; min-height:20px; margin:8px 0 12px;"></p>
        <div class="overlay-btns">
          <button class="secondary-btn" id="lockCancel">Annuler</button>
          <button class="danger-btn" id="lockConfirm" style="min-width:auto; flex:0;">Effacer tout</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const input = document.getElementById("lockInput");
    input.focus();

    document.getElementById("lockCancel").addEventListener("click", () => overlay.remove());
    document.getElementById("lockConfirm").addEventListener("click", () => {
      if (parseInt(input.value, 10) === answer) {
        C.resetAllProgress();
        overlay.remove();
        renderDashboard();
      } else {
        document.getElementById("lockErr").textContent = "Ce n'est pas le bon résultat.";
      }
    });
  }

  /* ---------- Exposition globale & Démarrage ---------- */
  window.RoyaumeApp = {
    go,
    get currentScreen() { return currentScreen; }
  };

  C.loadProgress();
  renderHub();
})();
