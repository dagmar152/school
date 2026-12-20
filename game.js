"use strict";

const app = document.querySelector("#app");
const soundButton = document.querySelector("#sound-button");
const storageKey = "astro-dinos-campaign-v1";
const eggGoal = 8;
const totalGoal = planets.length * eggGoal;
const questionById = new Map(bank.map(card => [card.id, card]));
const planetById = new Map(planets.map(planet => [planet.id, planet]));
const accents = ["é", "è", "ê", "à", "ù", "ç", "œ", "’"];

let state = readState();
let screen = "home";
let draft = [];
let audioContext;
let storageAvailable = true;

function readState() {
  const clean = { solved: {}, seen: {}, missed: {}, sound: false, round: null };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && saved.solved && saved.seen && saved.missed) {
      return { ...clean, ...saved };
    }
  } catch {
    // A browser can restrict local storage. The current mission still works in memory.
  }
  return clean;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}

function escapeHtml(value = "") {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, char => entities[char]);
}

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function crystals(planetId) {
  return Math.min(eggGoal, bank.filter(card => card.planet === planetId && state.solved[card.id]).length);
}

function totalCrystals() {
  return planets.reduce((total, planet) => total + crystals(planet.id), 0);
}

function missedCards() {
  return bank.filter(card => state.missed[card.id]);
}

function progress(value, max, label) {
  return `<div class="track" role="progressbar" aria-label="${label}" aria-valuenow="${value}" aria-valuemax="${max}"><span style="width:${100 * value / max}%"></span></div>`;
}

function show(name, html, focus = true) {
  screen = name;
  app.innerHTML = html;
  document.querySelector("#score").textContent = totalCrystals();
  updateSoundButton();
  if (focus) {
    window.scrollTo(0, 0);
    app.querySelector("h1")?.focus({ preventScroll: true });
  }
}

function renderHome(focus = true) {
  const remaining = planets.find(planet => crystals(planet.id) < eggGoal);
  const completed = !remaining;
  const round = state.round;
  const canResume = round && !round.finished && questionById.has(round.ids[round.index]);
  const eggs = planets.filter(planet => crystals(planet.id) === eggGoal).length;
  const cards = planets.map(planet => {
    const count = crystals(planet.id);
    return `<article class="planet-card" data-planet="${planet.id}">
      <div class="planet-art" aria-hidden="true"><span>${planet.icon}</span></div>
      <div class="card-label">Contact ${planet.number}</div>
      <h3>${planet.name}</h3>
      <p>${planet.focus}</p>
      <div class="card-progress">${progress(count, eggGoal, "Kristallen op deze planeet")}<span>${count} / ${eggGoal} kristallen</span></div>
      <button class="button" type="button" data-action="brief" data-planet="${planet.id}">${count === eggGoal ? "Oefen verder" : "Kies missie"} <span class="sr-only">op ${planet.name}</span></button>
    </article>`;
  }).join("");
  show("home", `<section class="hero" aria-labelledby="main-title">
    <div class="hero-content">
      <div class="kicker">Franse ruimtemissie</div>
      <h1 id="main-title" tabindex="-1">${completed ? "Missie <span>geslaagd!</span>" : "Red de <span>ruimtedino’s!</span>"}</h1>
      <p class="hero-copy">${completed ? "Alle drie de dino’s zijn uit hun ei. Vlieg opnieuw langs de planeten en oefen wat je nog lastig vindt." : "Drie dino-eieren hebben energie nodig. Los Franse raadsels op, verzamel 24 kristallen en laat de dino’s uitkomen."}</p>
      <div class="hero-actions">
        <button class="button primary" type="button" ${canResume ? 'data-action="resume"' : `data-action="${completed ? "review" : "start"}" data-planet="${remaining?.id || ""}"`}>${canResume ? "Ga verder" : completed ? "Mixmissie spelen" : "Start je missie"}</button>
        <button class="button ghost" type="button" data-action="notes">Open spiekbrief</button>
      </div>
    </div>
    <div class="hero-art"><img src="./hero.webp" width="1120" height="747" alt="" fetchpriority="high"></div>
  </section>
  <div class="section-row">
    <div><h2>Jouw sterrenkaart</h2><p>Elk ruimteei komt uit bij 8 kristallen.</p></div>
    <div class="egg-meter"><span aria-hidden="true">${planets.map((_, index) => `<span class="egg-dot ${index >= eggs ? "waiting" : ""}">${index < eggs ? "🐣" : "🥚"}</span>`).join("")}</span><span>${eggs} / 3 dino’s gered</span></div>
  </div>
  <div class="map-grid">${cards}</div>
  <div class="reserve">
    <button class="button small" type="button" data-action="review">Mixmissie</button>
    ${missedCards().length ? `<button class="button small" type="button" data-action="retry">Oefen opnieuw (${missedCards().length})</button>` : ""}
    <small>${storageAvailable ? "Je voortgang blijft op dit apparaat staan." : "Deze browser kan je voortgang alleen tijdens deze sessie bewaren."}</small>
  </div>`, focus);
}

function nav(label) {
  return `<div class="game-nav"><button type="button" class="button ghost small" data-action="home">Sterrenkaart</button><span class="kicker">${label}</span></div>`;
}

function renderBrief(planetId) {
  const planet = planetById.get(planetId);
  const active = state.round?.planet === planetId && !state.round.finished;
  show("brief", `<section class="brief">
    ${nav(`Contact ${planet.number}`)}
    <div class="brief-card">
      <div class="brief-symbol" aria-hidden="true">${planet.icon}</div>
      <p class="kicker" lang="fr">${planet.french}</p>
      <h1 tabindex="-1">${planet.name}</h1>
      <p>${planet.mission}</p>
      <p>${crystals(planetId)} / ${eggGoal} kristallen voor ${planet.egg}.</p>
      <div class="controls">
        ${active ? '<button class="button primary" type="button" data-action="resume">Ga verder</button>' : `<button class="button primary" type="button" data-action="start" data-planet="${planetId}">Start gemengde ronde</button>`}
      </div>
      <h2 class="topic-title">Kies een onderwerp</h2>
      <div class="topic-grid">
        ${Object.entries(planet.topics).map(([id, label]) => `<button class="button" type="button" data-action="start" data-planet="${planetId}" data-topic="${id}">${label}</button>`).join("")}
      </div>
    </div>
  </section>`);
}

function priority(items) {
  return shuffle(items).sort((a, b) => {
    const score = card => state.missed[card.id] ? -2 : state.solved[card.id] ? 100 + (state.seen[card.id] || 0) : (state.seen[card.id] || 0);
    return score(a) - score(b);
  });
}

function startRound(planetId, topic = "") {
  const planet = planetById.get(planetId);
  const eligible = planetId === "retry" ? missedCards() :
    bank.filter(card => (!planet || card.planet === planetId) && (!topic || card.topic === topic));
  if (!eligible.length) {
    renderHome();
    return;
  }
  const pool = priority(eligible);
  const groupOf = card => planet ? card.topic : card.planet;
  const max = topic ? 6 : 8;
  const opening = planetId === "retry" ? [] : [...new Set(pool.map(groupOf))].map(group => pool.find(card => groupOf(card) === group));
  const selected = [...shuffle(opening), ...pool.filter(card => !opening.includes(card))].slice(0, max);
  // Start a mixed round with a tap-based question before introducing typing.
  const firstTap = selected.findIndex(card => card.type === "choice" && !card.audio);
  if (!topic && firstTap > 0) selected.unshift(selected.splice(firstTap, 1)[0]);

  state.round = {
    planet: planetId,
    topic,
    ids: selected.map(card => card.id),
    index: 0,
    grades: [],
    gained: 0,
    startEggs: planets.filter(item => crystals(item.id) === eggGoal).length,
    startTotal: totalCrystals(),
    wrong: [],
    finished: false
  };
  prepareQuestion();
}

function prepareQuestion() {
  const round = state.round;
  const card = questionById.get(round.ids[round.index]);
  draft = [];
  if (card.type === "choice") round.options = shuffle([card.answer, ...card.distractors]);
  if (card.type === "build") {
    const tokens = card.answer.replace(/[!?.,]/g, "").trim().split(/\s+/);
    round.options = shuffle([...tokens, ...card.extra]);
    if (round.options.slice(0, tokens.length).join(" ") === tokens.join(" ")) round.options.reverse();
  }
  round.wrong = [];
  save();
  renderQuestion();
}

function clockFace(hour, minute) {
  const hourAngle = 30 * (hour % 12) + .5 * minute;
  const numbersAround = Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    return `<span style="left:${50 + 41 * Math.sin(angle)}%;top:${50 - 41 * Math.cos(angle)}%">${i || 12}</span>`;
  }).join("");
  const first = hour % 12 || 12;
  const next = first % 12 + 1;
  const pointer = ({ 0: 12, 15: 3, 30: 6, 45: 9 })[minute];
  const alt = `Kleine wijzer ${minute ? `tussen ${first} en ${next}` : `op ${first}`}, grote wijzer op ${pointer}.`;
  return `<div class="clock" role="img" aria-label="${alt}"><div aria-hidden="true">${numbersAround}<b class="hand short" style="transform:rotate(${hourAngle}deg)"></b><b class="hand" style="transform:rotate(${minute * 6}deg)"></b><i></i></div></div>`;
}

function locationScene(scene) {
  const position = { sur: "sur", sous: "sous", "à gauche de": "gauche", "à droite de": "droite", "à côté de": "cote", dans: "dans", contre: "contre", devant: "devant", derrière: "derriere" }[scene.pos];
  const anchor = { table: "la table", bag: "le sac", wall: "le mur" }[scene.scene];
  const description = { sur: "Bovenop", sous: "Direct eronder", gauche: "Links", droite: "Rechts", cote: "Vlak ernaast", dans: "Erin", contre: "Ertegen", devant: "Op de voorgrond", derriere: "Deels erachter" }[position];
  return `<div class="scene ${position === "derriere" ? "behind" : ""} ${position === "cote" ? "near" : ""}" role="img" aria-label="${description} ten opzichte van ${anchor}.">
    <div aria-hidden="true"><div class="scene-anchor ${scene.scene}">${scene.scene === "bag" ? "🎒" : ""}</div>
    <div class="scene-item ${position}">${scene.icon}</div><span class="scene-label" lang="fr">${anchor}</span></div>
  </div>`;
}

function questionVisual(card) {
  if (card.display) return `<div class="display">${card.display}</div>`;
  if (card.clock) return clockFace(...card.clock);
  if (card.scene) return locationScene(card.scene);
  if (card.grid) return `<div class="word-grid" style="grid-template-columns:repeat(${card.grid[0].length},auto)" aria-label="${card.grid.map(line => line.split("").join(" ")).join(". ")}">${card.grid.join("").split("").map(letter => `<span aria-hidden="true">${letter}</span>`).join("")}</div>`;
  return "";
}

function renderQuestion() {
  const round = state.round;
  const card = questionById.get(round.ids[round.index]);
  if (!card || round.finished) {
    renderHome();
    return;
  }
  const grade = round.grades[round.index];
  const planet = planetById.get(card.planet);
  const name = round.planet === "review" ? "Mixmissie" : round.planet === "retry" ? "Oefen opnieuw" : planet.name;
  const help = { choice: "Tik op het juiste antwoord.", type: "Typ het ontbrekende Franse antwoord.", build: "Tik op de woorden in de juiste volgorde." }[card.type];
  const inFrench = card.prompt.includes("…") || card.prompt === "Quelle heure est-il ?";
  let answerArea;
  if (card.type === "choice") {
    answerArea = `<div class="answer-grid ${grade ? "graded" : ""}">${round.options.map((option, i) => {
      const wrong = round.wrong.includes(i);
      const correct = grade && option === card.answer;
      return `<button class="answer ${wrong ? "wrong" : ""} ${correct ? "correct" : ""}" type="button" data-action="choose" data-index="${i}" ${grade || wrong ? "disabled" : ""}><small aria-hidden="true">${correct ? "✓" : wrong ? "×" : i + 1}</small><span lang="${card.lang || "fr"}">${escapeHtml(option)}</span></button>`;
    }).join("")}</div>`;
  } else if (card.type === "type") {
    answerArea = `<form id="answer-form"><label class="sr-only" for="answer-input">Jouw Franse antwoord</label>
      <input class="entry" id="answer-input" lang="fr" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="160" placeholder="Jouw antwoord…" ${grade ? "disabled" : ""}>
      <div class="accent-keys" aria-label="Franse tekens">${accents.map(char => `<button class="tile" data-action="accent" type="button" data-char="${char}" ${grade ? "disabled" : ""}>${char}</button>`).join("")}</div>
      <div class="controls"><button type="submit" class="button primary" ${grade ? "disabled" : ""}>Controleer</button></div>
    </form>`;
  } else {
    answerArea = `<div class="tray tiles" id="tray" role="group" aria-label="Jouw zin"></div>
      <div class="tiles" id="tiles" role="group" aria-label="Woorden om te kiezen"></div>
      <div class="controls"><button class="button primary" type="button" id="build-check" data-action="check-build" ${grade ? "disabled" : ""}>Controleer</button>
      <button class="button small" type="button" id="build-clear" data-action="clear-build" ${grade ? "disabled" : ""}>Wis zin</button></div>`;
  }

  show("question", `<section class="game" data-planet="${card.planet}">
    ${nav(name)}
    <div class="mission-progress"><span>Vraag ${round.index + 1} / ${round.ids.length}</span>${progress(round.index + Number(Boolean(grade)), round.ids.length, "Afgewerkte vragen")}<span>+${round.gained} <span class="gem" aria-hidden="true"></span><span class="sr-only"> kristallen</span></span></div>
    <div class="question-card">
      <div class="kicker">${planet.topics[card.topic]}</div>
      <h1 tabindex="-1" lang="${inFrench ? "fr" : "nl"}">${escapeHtml(card.prompt)}</h1>
      <p class="instructions">${card.context ? `<strong>${escapeHtml(card.context)}</strong> · ` : ""}${help}</p>
      ${card.message ? `<div class="message" lang="fr">${escapeHtml(card.message)}</div>` : ""}
      ${questionVisual(card)}
      ${card.audio ? `<div class="sound-box"><button type="button" class="button listen-action" data-action="listen-question">♫ Luister</button>
        <button type="button" class="button ghost small" data-action="transcript" aria-controls="transcript" aria-expanded="false">Toon tekst</button></div>
        <div class="message" lang="fr" id="transcript" hidden>${escapeHtml(card.audio)}</div><p class="instructions" id="speech-status" role="status" hidden></p>` : ""}
      ${answerArea}
      <div id="feedback" aria-live="polite"></div>
      <div class="controls" id="question-actions"></div>
    </div>
  </section>`);
  if (card.type === "build") renderTiles();
  if (grade) showGrade(card, grade, false);
  else if (round.wrong.length) showTryAgain(card);
  else questionActions();
}

function renderTiles() {
  const round = state.round;
  const graded = Boolean(round.grades[round.index]);
  document.querySelector("#tray").innerHTML = draft.length
    ? draft.map((id, i) => `<button type="button" class="tile" lang="fr" data-action="remove-tile" data-index="${i}" ${graded ? "disabled" : ""}>${escapeHtml(round.options[id])}</button>`).join("")
    : '<span class="tray-placeholder">Je zin komt hier.</span>';
  document.querySelector("#tiles").innerHTML = round.options.map((token, i) => {
    const used = draft.includes(i);
    return `<button class="tile ${used ? "used" : ""}" type="button" lang="fr" data-action="add-tile" data-index="${i}" ${used || graded ? "disabled" : ""}>${escapeHtml(token)}</button>`;
  }).join("");
  document.querySelector("#build-check").disabled = graded || !draft.length;
  document.querySelector("#build-clear").disabled = graded || !draft.length;
}

function questionActions() {
  document.querySelector("#question-actions").innerHTML =
    '<button type="button" class="button ghost small" data-action="hint">Tip</button><button type="button" class="button ghost small" data-action="reveal">Ik weet het nog niet</button>';
}

function feedback(kind, title, body = "") {
  const target = document.querySelector("#feedback");
  target.className = `feedback ${kind}`;
  target.innerHTML = `<strong>${title}</strong>${body}`;
}

function hintText(card) {
  if (card.hint) return card.hint;
  if (card.audio) return "Luister nog eens. Je kunt ook de tekst tonen.";
  if (card.type === "build") {
    const first = card.answer.split(" ")[0].replace(/[!?.,]/g, "");
    return `Begin met ‘${first}’.`;
  }
  if (card.note && !card.note.includes(card.answer) && card.note.length < 110) return card.note;
  return card.lang === "nl" ? "Lees het Franse bericht of luister nog eens." : `Het antwoord begint met ‘${card.answer[0]}’.`;
}

function showTryAgain(card) {
  feedback("retry", "Bijna. Probeer nog eens!", `<p>${escapeHtml(hintText(card))}</p>`);
  questionActions();
}

function spelling(text, allowAccent = false) {
  let result = text.toLowerCase().normalize("NFC").trim().replace(/[’‘ʼ]/g, "'").replace(/[‐‑–]/g, "-")
    .replace(/[?!.,;:]/g, "").replace(/\s*(['\/-])\s*/g, "$1").replace(/\s+/g, " ");
  // Let a missing hyphen or apostrophe trigger the same gentle spelling correction as an accent.
  if (allowAccent) result = result.normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/['-]/g, " ").replace(/\s+/g, " ");
  return result.trim();
}

function gradeText(text) {
  if (!text.trim()) return;
  const round = state.round;
  const card = questionById.get(round.ids[round.index]);
  const exact = spelling(text) === spelling(card.answer);
  const close = !exact && spelling(text, true) === spelling(card.answer, true);
  if (exact || close) {
    gradeAnswer(true, close);
  } else {
    round.wrong.push(-1);
    save();
    if (round.wrong.length >= 2) gradeAnswer(false);
    else showTryAgain(card);
  }
}

function gradeChoice(index, button) {
  const round = state.round;
  if (round.wrong.includes(index)) return;
  const card = questionById.get(round.ids[round.index]);
  if (round.options[index] === card.answer) {
    gradeAnswer(true);
    return;
  }
  round.wrong.push(index);
  save();
  button.disabled = true;
  button.classList.add("wrong");
  button.querySelector("small").textContent = "×";
  if (round.wrong.length >= 2) gradeAnswer(false);
  else {
    showTryAgain(card);
    app.querySelector(".answer:not(:disabled)")?.focus({ preventScroll: true });
  }
}

function gradeAnswer(correct, close = false) {
  const round = state.round;
  if (round.grades[round.index]) return;
  const card = questionById.get(round.ids[round.index]);
  const before = crystals(card.planet);
  state.seen[card.id] = (state.seen[card.id] || 0) + 1;
  if (correct) {
    state.solved[card.id] = true;
    delete state.missed[card.id];
  } else {
    state.missed[card.id] = true;
  }
  const earned = crystals(card.planet) - before;
  const grade = { correct, close, earned };
  round.grades[round.index] = grade;
  round.gained += earned;
  save();

  document.querySelector("#score").textContent = totalCrystals();
  const bar = document.querySelector(".mission-progress");
  bar.innerHTML = `<span>Vraag ${round.index + 1} / ${round.ids.length}</span>${progress(round.index + 1, round.ids.length, "Afgewerkte vragen")}<span>+${round.gained} <span class="gem" aria-hidden="true"></span><span class="sr-only"> kristallen</span></span>`;
  if (card.type === "choice") {
    const grid = document.querySelector(".answer-grid");
    grid.classList.add("graded");
    grid.querySelectorAll("button").forEach((button, index) => {
      button.disabled = true;
      if (round.options[index] === card.answer) {
        button.classList.add("correct");
        button.querySelector("small").textContent = "✓";
      }
    });
  } else if (card.type === "type") {
    document.querySelectorAll("#answer-form input, #answer-form button").forEach(el => { el.disabled = true; });
  } else {
    renderTiles();
  }
  showGrade(card, grade, true);
  if (correct) playChime();
}

function showGrade(card, grade, focus) {
  const canSpeak = card.audio || card.speak || card.lang !== "nl";
  const label = grade.correct ? (grade.close ? "Goed! Kijk nog even naar de spelling." : "Goed gedaan!") : "Zo zit het.";
  const headline = grade.earned ? `${label} +1 kristal` : label;
  feedback(grade.correct ? "good" : "retry", headline,
    `<p lang="${card.lang || "fr"}">${escapeHtml(card.answer)}</p>
    ${card.note ? `<p>${escapeHtml(card.note)}</p>` : ""}
    ${!grade.correct ? "<p>Je kunt deze vraag straks opnieuw oefenen.</p>" : ""}
    ${canSpeak ? `<button type="button" class="button ghost small" data-action="listen-answer" aria-label="Luister naar de uitspraak">♫ Uitspraak</button><p id="answer-speech-status" role="status" hidden></p>` : ""}`);
  const actions = document.querySelector("#question-actions");
  actions.innerHTML = `<button type="button" class="button primary" data-action="next">${state.round.index + 1 === state.round.ids.length ? "Bekijk je buit" : "Volgende vraag"}</button>`;
  if (focus) {
    actions.firstElementChild.focus({ preventScroll: true });
    actions.scrollIntoView({ block: "nearest" });
  }
}

function nextQuestion() {
  const round = state.round;
  if (!round.grades[round.index]) return;
  round.index++;
  if (round.index === round.ids.length) {
    round.finished = true;
    save();
    renderResults();
  } else {
    prepareQuestion();
  }
}

function renderResults() {
  const round = state.round;
  const newEggs = planets.filter(planet => crystals(planet.id) === eggGoal).length - round.startEggs;
  const won = totalCrystals() === totalGoal && round.startTotal < totalGoal;
  const planet = planetById.get(round.planet);
  const next = planets.find(item => crystals(item.id) < eggGoal);
  const name = planet?.name || (round.planet === "retry" ? "Oefen opnieuw" : "Mixmissie");
  let story = planet ? `Er zitten nu ${crystals(planet.id)} van de ${eggGoal} kristallen in het ei van ${planet.egg}.` : "Je hebt Frans op meerdere planeten geoefend.";
  if (newEggs) story = planet ? `${planet.egg} is uit het ruimteei gekomen!` : `${newEggs === 1 ? "Een dino is" : `${newEggs} dino’s zijn`} uit het ei gekomen!`;
  if (won) story = "Raptor, Triceratops én Stegosaurus zijn gered. De hele dinobemanning vliegt weer!";
  const retryCount = missedCards().length;
  show("results", `<section class="results">
    ${nav(name)}
    <div class="result-card">
      <div class="result-egg ${newEggs ? "hatch" : ""}" aria-hidden="true">${won ? "🦖 🦕 🐣" : newEggs ? "🐣" : "🥚"}</div>
      <div class="kicker">${newEggs ? "Ruimteei uitgekomen" : "Ronde klaar"}</div>
      <h1 tabindex="-1">${won ? "Alle dino’s gered!" : newEggs ? "Een dino is wakker!" : "Goed gevlogen!"}</h1>
      <p>${story}</p>
      <div class="result-stats">
        <div><strong>${round.grades.filter(grade => grade.correct).length} / ${round.ids.length}</strong><span>goed opgelost</span></div>
        <div><strong>+${round.gained}</strong><span>kristallen verzameld</span></div>
        <div><strong>${totalCrystals()} / ${totalGoal}</strong><span>totale kristallen</span></div>
      </div>
      <div class="controls">
        ${next ? `<button class="button primary" type="button" data-action="start" data-planet="${next.id}">${next.id === round.planet ? "Nog een ronde" : `Vlieg naar ${next.name}`}</button>` : '<button class="button primary" type="button" data-action="review">Speel een mixmissie</button>'}
        ${retryCount ? `<button class="button" type="button" data-action="retry">Oefen opnieuw (${retryCount})</button>` : ""}
      </div>
    </div>
  </section>`);
}

function renderNotes() {
  const sections = planets.map(planet => `<article class="notes-card">
    <h2>${planet.name}</h2>
    ${flightNotes[planet.id].map(([title, notes]) => `<details><summary>${title}</summary>${notes.map(row => {
      const [french, dutch] = row.split("|");
      return `<div class="note-row"><strong lang="fr">${escapeHtml(french)}</strong><span>${escapeHtml(dutch)}</span><button type="button" class="button listen-action small" data-action="listen-note" data-line="${escapeHtml(french)}" aria-label="Luister naar ${escapeHtml(french)}">♫</button></div>`;
    }).join("")}</details>`).join("")}
  </article>`).join("");
  show("notes", `<section class="notes">${nav("Hulp voor piloten")}<h1 tabindex="-1">Spiekbrief</h1>
    <p class="instructions">Klap een onderwerp open voor voorbeelden uit de missies.</p><p id="notes-speech-status" class="instructions" role="status" hidden></p>${sections}</section>`);
}

function updateSoundButton() {
  soundButton.setAttribute("aria-pressed", String(state.sound));
  const label = state.sound ? "Spelgeluid uitzetten" : "Spelgeluid aanzetten";
  soundButton.setAttribute("aria-label", label);
  soundButton.title = label;
}

function playChime() {
  if (!state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    audioContext ||= new AudioContext();
    audioContext.resume().then(() => {
      const now = audioContext.currentTime;
      [523.25, 659.25, 783.99].forEach((pitch, index) => {
        const node = audioContext.createOscillator();
        const volume = audioContext.createGain();
        const start = now + .065 * index;
        node.type = "sine";
        node.frequency.value = pitch;
        volume.gain.setValueAtTime(.0001, start);
        volume.gain.exponentialRampToValueAtTime(.09, start + .018);
        volume.gain.exponentialRampToValueAtTime(.0001, start + .23);
        node.connect(volume).connect(audioContext.destination);
        node.start(start);
        node.stop(start + .24);
      });
    }).catch(() => {});
  } catch {
    // Sound effects are optional.
  }
}

function speak(words, statusId, sourceButton) {
  const status = document.getElementById(statusId);
  const transcript = document.querySelector("#transcript");
  const unavailable = () => {
    if (status) {
      status.hidden = false;
      status.textContent = "Op dit apparaat is geen Franse stem beschikbaar.";
    }
    if (statusId === "speech-status" && transcript) {
      transcript.hidden = false;
      const button = app.querySelector('[data-action="transcript"]');
      button.setAttribute("aria-expanded", "true");
      button.textContent = "Verberg tekst";
    } else if (sourceButton) {
      sourceButton.insertAdjacentElement("afterend", status);
    }
  };
  if (!("speechSynthesis" in window)) {
    unavailable();
    return;
  }
  const voice = speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith("fr") && item.localService);
  if (!voice) {
    unavailable();
    return;
  }
  if (status) status.hidden = true;
  const utterance = new SpeechSynthesisUtterance(words);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = .83;
  utterance.onerror = event => {
    if (event.error !== "interrupted" && event.error !== "canceled") unavailable();
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function insertAccent(char) {
  const input = document.querySelector("#answer-input");
  if (input.disabled) return;
  const start = input.selectionStart;
  const end = input.selectionEnd;
  input.setRangeText(char, start, end, "end");
  input.focus({ preventScroll: true });
}

function currentCard() {
  return state.round && questionById.get(state.round.ids[state.round.index]);
}

function handleTile(action, index) {
  const round = state.round;
  if (round.grades[round.index]) return;
  if (action === "add-tile" && !draft.includes(index)) draft.push(index);
  if (action === "remove-tile") draft.splice(index, 1);
  if (action === "clear-build") draft = [];
  renderTiles();
  const target = action === "add-tile" ? app.querySelector("#tiles .tile:not(:disabled)") || app.querySelector("#build-check") :
    app.querySelector("#tray .tile:last-child") || app.querySelector("#tiles .tile:not(:disabled)");
  target?.focus({ preventScroll: true });
}

app.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, planet, topic, index } = button.dataset;
  switch (action) {
    case "home": renderHome(); break;
    case "brief": renderBrief(planet); break;
    case "start": startRound(planet, topic); break;
    case "review": startRound("review"); break;
    case "retry": startRound("retry"); break;
    case "resume": draft = []; renderQuestion(); break;
    case "notes": renderNotes(); break;
    case "choose": gradeChoice(Number(index), button); break;
    case "next": nextQuestion(); break;
    case "accent": insertAccent(button.dataset.char); break;
    case "check-build": gradeText(draft.map(i => state.round.options[i]).join(" ")); break;
    case "add-tile":
    case "remove-tile":
    case "clear-build": handleTile(action, Number(index)); break;
    case "hint": feedback("", "Tip", `<p>${escapeHtml(hintText(currentCard()))}</p>`); break;
    case "reveal": gradeAnswer(false); break;
    case "listen-question": speak(currentCard().audio, "speech-status"); break;
    case "listen-answer": {
      const card = currentCard();
      speak(card.audio || card.speak || card.answer, "answer-speech-status");
      break;
    }
    case "listen-note": speak(button.dataset.line, "notes-speech-status", button); break;
    case "transcript": {
      const message = document.querySelector("#transcript");
      message.hidden = !message.hidden;
      button.setAttribute("aria-expanded", String(!message.hidden));
      button.textContent = message.hidden ? "Toon tekst" : "Verberg tekst";
      break;
    }
  }
});

app.addEventListener("submit", event => {
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  gradeText(document.querySelector("#answer-input").value);
});

document.addEventListener("keydown", event => {
  if (screen !== "question" || event.altKey || event.metaKey || event.ctrlKey || event.target.matches("input") || !/^[1-4]$/.test(event.key)) return;
  const button = app.querySelector(`.answer-grid .answer[data-index="${Number(event.key) - 1}"]`);
  if (button && !button.disabled) {
    event.preventDefault();
    button.click();
  }
});

document.querySelector("#home-button").addEventListener("click", () => renderHome());
soundButton.addEventListener("click", () => {
  state.sound = !state.sound;
  save();
  updateSoundButton();
  playChime();
});

renderHome(false);
if (location.protocol !== "file:" && "serviceWorker" in navigator && document.querySelector('link[rel="manifest"]')) {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    // The site remains playable when browser policy blocks offline storage.
  });
}
