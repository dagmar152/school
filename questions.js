"use strict";

const planets = [
  {
    id: "crew", number: 5, name: "Raptorstation", french: "Comment tu t’appelles ?",
    focus: "Jezelf voorstellen, familie, cijfers en werkwoorden op -er.",
    mission: "De bemanning zit vast op het Raptorstation. Leer de dino’s kennen en wek het eerste ruimteei.",
    egg: "Raptor", icon: "🪐",
    topics: {
      words: "Woorden en familie", introduce: "Jezelf voorstellen", numbers: "Getallen 0–20",
      verbs: "Werkwoorden op -er", sounds: "Klanken en luisteren"
    }
  },
  {
    id: "time", number: 6, name: "Komeetklok", french: "Il est temps",
    focus: "Klokkijken, ontbijt, tu en vous, en het werkwoord aller.",
    mission: "De komeetklok staat stil. Zet de wijzers goed en geef de bemanning ontbijt.",
    egg: "Triceratops", icon: "☄️",
    topics: {
      food: "Ontbijt en woordenschat", clocks: "Hoe laat is het?", schedule: "Ontbijt en vertrek",
      forms: "Tu, vous en aller", sounds: "Klanken en luisteren"
    }
  },
  {
    id: "class", number: 7, name: "Juraklas", french: "Le professeur est très gentil",
    focus: "In de klas, zeggen waar iets ligt, lidwoorden en meervoud.",
    mission: "In de Juraklas zweeft alles rond. Zoek de spullen en haal het laatste ruimteei op.",
    egg: "Stegosaurus", icon: "🌕",
    topics: {
      objects: "De klas en haar spullen", where: "Waar is het?", plural: "Lidwoorden en meervoud",
      identify: "C’est / Ce sont", sounds: "Klanken en luisteren"
    }
  }
];

const numbers = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf", "vingt"];
const bank = [];

function add(planet, topic, type, prompt, answer, details = {}) {
  const id = `${planet}-${topic}-${bank.filter(card => card.planet === planet && card.topic === topic).length + 1}`;
  bank.push({ id, planet, topic, type, prompt, answer, ...details });
}

function choices(planet, topic, prompt, answer, distractors, details = {}) {
  add(planet, topic, "choice", prompt, answer, { distractors, ...details });
}

function typeIn(planet, topic, prompt, answer, hint, details = {}) {
  add(planet, topic, "type", prompt, answer, { hint, ...details });
}

function sentence(planet, topic, prompt, answer, extra, details = {}) {
  add(planet, topic, "build", prompt, answer, { extra, ...details });
}

function vocab(planet, topic, entries) {
  entries.forEach(([answer, meaning], index) => {
    const distractors = [1, 4, 8].map(offset => entries[(index + offset) % entries.length][0]);
    choices(planet, topic, `Hoe zeg je ‘${meaning}’?`, answer, distractors, { note: `${answer} = ${meaning}.` });
  });
}

function listen(planet, clip, answer, distractors, note) {
  choices(planet, "sounds", "Tik op Luister. Wat hoor je?", answer, distractors, { audio: clip, lang: "nl", note });
}

function sound(planet, prompt, answer, distractors, note) {
  choices(planet, "sounds", prompt, answer, distractors, { speak: answer, note });
}

vocab("crew", "words", [
  ["un âge", "een leeftijd"], ["un an", "een jaar"], ["une classe", "een klas"], ["une danse", "een dans"],
  ["une fille", "een meisje"], ["un frère", "een broer"], ["un garçon", "een jongen"], ["madame", "mevrouw"],
  ["mademoiselle", "juffrouw"], ["monsieur", "meneer"], ["une poste", "een postkantoor"], ["une sœur", "een zus"],
  ["une tablette", "een tablet"], ["une gare", "een station"], ["un séjour", "een woonkamer"],
  ["adorer", "heel graag hebben"], ["s’appeler", "heten"], ["habiter", "wonen"], ["jouer", "spelen"],
  ["aussi", "ook"], ["combien", "hoeveel"], ["encore", "nog"], ["près de", "dicht bij"], ["presque", "bijna"],
  ["quel / quelle", "welk / welke"], ["sixième", "zesde"], ["sur", "op"]
]);
choices("crew", "words", "Wat is het vrouwelijke woord bij ‘un frère’?", "une sœur", ["une fille", "une classe", "une danse"], { note: "Un frère = een broer. Une sœur = een zus." });
choices("crew", "words", "Wat is het vrouwelijke woord bij ‘monsieur’?", "madame", ["une fille", "un garçon", "une sœur"]);

numbers.forEach((word, number) => {
  const nearby = [1, 2, 5].map(offset => (number + offset) % numbers.length);
  if (number % 3 === 0) {
    typeIn("crew", "numbers", `Schrijf ${number} in het Frans.`, word, `Begint met ‘${word[0]}’.`);
  } else if (number % 3 === 1) {
    choices("crew", "numbers", `Welk getal is ‘${word}’?`, String(number), nearby.map(String), { speak: word, note: `${word} = ${number}.` });
  } else {
    choices("crew", "numbers", `Welk Frans getal hoort bij ${number}?`, word, nearby.map(i => numbers[i]));
  }
});

sentence("crew", "introduce", "Vraag hoe je nieuwe dino-copiloot heet.", "Comment tu t’appelles ?", ["Combien", "vous"], { note: "Comment tu t’appelles ? = Hoe heet je?" });
sentence("crew", "introduce", "Stel jezelf voor als Nova.", "Je m’appelle Nova.", ["Tu", "t’appelles"]);
sentence("crew", "introduce", "Zeg dat je elf jaar bent.", "J’ai onze ans.", ["Je", "suis"], { note: "In het Frans ‘heb’ je je leeftijd. Gebruik avoir." });
sentence("crew", "introduce", "Zeg dat je dicht bij het station woont.", "J’habite près de la gare.", ["loin", "poste"], { note: "Près de = dicht bij." });
sentence("crew", "introduce", "Zeg dat je ook van dansen houdt.", "J’aime aussi la danse.", ["encore", "le"], { note: "Aussi = ook. La danse = dans." });
sentence("crew", "introduce", "Zeg dat je een broer en een zus hebt.", "J’ai un frère et une sœur.", ["la", "ans"]);
sentence("crew", "introduce", "Vraag met hoeveel ze thuis zijn.", "Vous êtes combien à la maison ?", ["quel", "classe"]);
choices("crew", "introduce", "De dino vraagt: « Tu as quel âge ? » Wat past als antwoord?", "J’ai dix ans.", ["J’aime la danse.", "J’habite à Lille.", "Nous sommes cinq."], { note: "Quel âge ? vraagt naar je leeftijd." });
choices("crew", "introduce", "« Dans quelle classe es-tu ? » Wat antwoord je?", "Je suis en sixième.", ["J’ai une sœur.", "J’habite à Lille.", "Je m’appelle Nova."], { note: "En sixième = in het zesde leerjaar." });
choices("crew", "introduce", "« Tu habites où ? » Wat antwoord je?", "J’habite à Lille.", ["J’ai douze ans.", "J’aime le foot.", "Je suis en sixième."]);
choices("crew", "introduce", "« Vous êtes combien à la maison ? » Kies een antwoord.", "Nous sommes cinq.", ["Nous jouons sur la tablette.", "J’ai un an.", "Nous aimons la musique."], { note: "Combien = hoeveel." });
choices("crew", "introduce", "Lees het bericht. Waar houdt de dino van?", "van voetbal en dans", ["van school en muziek", "van films en tablets", "van lezen en muziek"], { message: "Salut ! Moi, c’est Nova. J’adore le foot et j’aime aussi la danse.", lang: "nl", note: "Il adore le foot et il aime aussi la danse." });
choices("crew", "introduce", "Lees het bericht. Welke zin klopt?", "Ze woont dicht bij het postkantoor.", ["Ze is bijna twintig.", "Ze heeft twee broers.", "Ze zit in het zesde leerjaar."], { message: "Je m’appelle Stella. J’ai presque douze ans. J’habite près de la poste et j’ai deux sœurs.", lang: "nl", note: "Près de la poste = dicht bij het postkantoor." });

const erVerbs = [
  ["aimer", "aime", "aimes", "aime", "aimons", "aimez", "aiment", "la musique"],
  ["habiter", "habite", "habites", "habite", "habitons", "habitez", "habitent", "à Lille"],
  ["adorer", "adore", "adores", "adore", "adorons", "adorez", "adorent", "la danse"],
  ["jouer", "joue", "joues", "joue", "jouons", "jouez", "jouent", "sur la tablette"],
  ["regarder", "regarde", "regardes", "regarde", "regardons", "regardez", "regardent", "la télé"]
];
const subjects = ["Je", "Tu", "Elle", "Nous", "Vous", "Ils"];
const endings = ["e", "es", "e", "ons", "ez", "ent"];
erVerbs.forEach(([verb, ...forms], verbIndex) => {
  const tail = forms.pop();
  forms.forEach((answer, index) => {
    const lead = index === 0 && verb !== "jouer" && verb !== "regarder" ? "J’" : `${subjects[index]} `;
    const prompt = `${lead}… ${tail}.`;
    const hint = `${subjects[index]} → -${endings[index]} bij een regelmatig werkwoord op -er.`;
    const details = { context: verb, note: hint, speak: `${lead}${answer} ${tail}.` };
    if ((index + verbIndex) % 4 === 0) {
      typeIn("crew", "verbs", prompt, answer, hint, { ...details, hint: "Denk aan de uitgang bij het onderwerp." });
    } else {
      choices("crew", "verbs", prompt, answer, [...new Set(forms)].filter(form => form !== answer).slice(0, 3), details);
    }
  });
});
[
  ["Je … Iris.", "m’appelle", ["t’appelles", "s’appelle", "m’appelles"]],
  ["Comment tu … ?", "t’appelles", ["s’appelle", "m’appelle", "t’appelle"]],
  ["Elle … Stella.", "s’appelle", ["t’appelles", "s’appellent", "nous appelons"]],
  ["Nous … Nova et Iris.", "nous appelons", ["nous appellons", "vous appelez", "s’appellent"]],
  ["Vous … comment ?", "vous appelez", ["vous appellez", "nous appelons", "t’appelles"]],
  ["Ils … Nova et Léo.", "s’appellent", ["s’appelle", "nous appelons", "vous appelez"]]
].forEach(([prompt, answer, options]) => choices("crew", "verbs", prompt, answer, options, { context: "s’appeler", note: "Eén l bij nous appelons en vous appelez. Twee l’s in appelle, appelles en appellent." }));
[
  ["Lina habite où ? … habite à Lille.", "Elle", ["Ils", "Je", "Nous"]],
  ["Noé et Léo aiment l’école. … aiment aussi la musique.", "Ils", ["Elle", "Vous", "Il"]],
  ["Lina et Inès habitent à Rouen. … habitent près de la poste.", "Elles", ["Ils", "Vous", "Elle"]],
  ["Noé regarde la télé. … regarde un film.", "Il", ["Elle", "Ils", "Tu"]]
].forEach(([prompt, answer, options]) => choices("crew", "verbs", prompt, answer, options));
sound("crew", "In welk woord klinkt de dubbele l als de j van ‘januari’?", "fille", ["Lille", "classe", "télé"], "In fille en Camille hoor je een j-klank. Lille heeft een gewone l-klank.");
sound("crew", "In welk woord klinkt de dubbele l als een gewone l?", "Lille", ["fille", "Camille", "tablette"], "In Lille hoor je een gewone l-klank. In fille en Camille klinkt de dubbele l ongeveer als j.");
listen("crew", "J’ai dix-huit ans.", "18 jaar", ["8 jaar", "10 jaar", "20 jaar"], "Dix-huit = achttien.");
listen("crew", "Camille habite à Lille.", "Camille woont in Rijsel.", ["Camille woont in Parijs.", "Camille is elf.", "Camille houdt van dans."], "Lille = Rijsel. Habite = woont.");
listen("crew", "Nous sommes quatre à la maison.", "4", ["3", "5", "14"], "Quatre = vier.");
listen("crew", "J’ai un frère et deux sœurs.", "1 broer en 2 zussen", ["2 broers en 1 zus", "1 broer en 1 zus", "2 broers en 2 zussen"], "Frère = broer. Sœur = zus.");

vocab("time", "food", [
  ["le beurre", "de boter"], ["une boisson", "een drankje"], ["un croissant", "een croissant"],
  ["le fromage", "de kaas"], ["une heure", "een uur"], ["le lait", "de melk"], ["un repas", "een maaltijd"],
  ["une table", "een tafel"], ["une tartine", "een boterham"], ["le temps", "de tijd"], ["un sac à dos", "een rugzak"],
  ["boire", "drinken"], ["manger", "eten"], ["partir", "vertrekken"], ["passer", "doorgeven"], ["prendre", "nemen"],
  ["chaud / chaude", "warm"], ["comme", "als"], ["debout", "rechtop"], ["demi / demie", "half"],
  ["mais", "maar"], ["mon", "mijn"], ["puis", "daarna"], ["vite", "snel"], ["vrai", "waar"],
  ["tout le monde", "iedereen"], ["le petit déjeuner", "het ontbijt"], ["le déjeuner", "het middagmaal"],
  ["le dîner", "het avondeten"], ["la confiture", "de confituur"]
]);

function frHour(hour, minute, withPeriod = true) {
  const target = (hour + Number(minute === 45)) % 24;
  const twelve = target % 12 || 12;
  const special = target === 0 || target === 12;
  const base = target === 0 ? "minuit" : target === 12 ? "midi" : `${numbers[twelve]} heure${twelve === 1 ? "" : "s"}`;
  const fraction = { 0: "", 15: " et quart", 30: special ? " et demi" : " et demie", 45: " moins le quart" }[minute];
  const period = hour < 12 ? "du matin" : hour < 18 ? "de l’après-midi" : "du soir";
  return `Il est ${base}${fraction}${withPeriod && !special ? ` ${period}` : ""}.`;
}

const digital = (hour, minute) => `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
[
  [5, 0], [1, 0], [6, 0], [7, 15], [8, 30], [13, 0], [13, 45], [15, 15], [17, 30],
  [18, 0], [19, 30], [20, 15], [21, 45], [11, 45], [12, 0], [0, 0], [12, 30],
  [6, 15], [23, 0], [8, 45], [19, 0], [13, 30], [12, 15], [23, 45], [10, 0],
  [21, 15], [14, 30], [7, 30], [8, 15], [5, 45], [16, 30], [17, 45]
].forEach(([hour, minute], index) => {
  const note = minute === 45 ? "Bij ‘moins le quart’ noem je het volgende uur." :
    minute === 15 ? "‘Et quart’ = een kwartier erbij." :
    minute === 30 ? "‘Et demie’ = een halfuur erbij. Bij midi en minuit schrijf je ‘et demi’." :
    "‘Une heure’ blijft enkelvoud. Twaalf uur ’s middags is midi, middernacht is minuit.";
  if (index % 4 === 0) {
    choices("time", "clocks", "Welke Franse zin past bij deze wijzers?", frHour(hour, minute, false),
      [frHour((hour + 1) % 24, minute, false), frHour(hour, (minute + 15) % 60, false), frHour(hour, (minute + 30) % 60, false)],
      { clock: [hour, minute], context: hour === 0 || hour === 12 ? (hour === 12 ? "Midden op de dag" : "Midden in de nacht") : "", note });
  } else if (index % 4 === 1) {
    choices("time", "clocks", "Zet de tijd op de digitale klok.", digital(hour, minute),
      [digital((hour + 12) % 24, minute), digital(hour, (minute + 15) % 60), digital(hour, (minute + 30) % 60)],
      { message: frHour(hour, minute), lang: "nl", speak: frHour(hour, minute), note });
  } else if (index % 4 === 2) {
    const wrongPeriod = hour < 12 ? 18 + hour % 6 : hour % 12;
    const options = [frHour(hour, (minute + 15) % 60), frHour(wrongPeriod, minute), frHour((hour + 1) % 24, minute)];
    choices("time", "clocks", "Quelle heure est-il ?", frHour(hour, minute), options, { display: digital(hour, minute), note });
  } else {
    sentence("time", "clocks", "Zeg in het Frans hoe laat het is.", frHour(hour, minute), ["zéro", "dix-huit"], { display: digital(hour, minute), note });
  }
});
sentence("time", "schedule", "Vraag hoe laat het is.", "Quelle heure est-il ?", ["Quel", "a-t-il"], { note: "Quelle hoort bij het vrouwelijke une heure." });
typeIn("time", "schedule", "Schrijf: ‘Hoe laat is het?’", "Quelle heure est-il ?", "Begin met ‘Quelle heure…’.", { note: "Quelle hoort bij het vrouwelijke une heure." });
typeIn("time", "schedule", "Schrijf: ‘Wat ga je drinken?’", "Qu’est-ce que tu vas boire ?", "Begin met ‘Qu’est-ce que…’.", { note: "Boire = drinken." });
typeIn("time", "schedule", "Schrijf: ‘Het is tijd.’", "Il est temps.", "Begin met ‘Il est…’.");
sentence("time", "schedule", "Zeg: ‘Opstaan! Het is tijd.’", "Debout ! Il est temps.", ["retard", "sont"]);
sentence("time", "schedule", "Zeg: ‘Ze zijn al aan tafel.’", "Ils sont déjà à table.", ["est", "en"]);
sentence("time", "schedule", "Zeg: ‘We gaan naar school vertrekken.’", "Nous allons partir pour l’école.", ["allez", "manger"], { note: "Aller + infinitief zegt wat je zo gaat doen." });
sentence("time", "schedule", "Vraag: ‘Wat ga je drinken?’", "Qu’est-ce que tu vas boire ?", ["manger", "allez"], { note: "Boire = drinken. Manger = eten." });
sentence("time", "schedule", "Zeg dat iedereen een rugzak heeft.", "Tout le monde a un sac à dos.", ["des", "ont"], { note: "Tout le monde is enkelvoud en hoort bij a." });
sentence("time", "schedule", "Zeg dat jullie te laat zijn.", "Nous sommes en retard.", ["sont", "prêt"]);
sentence("time", "schedule", "Zeg dat ze (meisjes) te laat zijn.", "Elles sont en retard.", ["sommes", "temps"]);
sentence("time", "schedule", "Zeg dat je warme melk gaat drinken.", "Je vais boire du lait chaud.", ["manger", "le"]);
sentence("time", "schedule", "Vraag of iemand de confituur kan doorgeven.", "Tu me passes la confiture ?", ["mange", "le"]);
sentence("time", "schedule", "Zeg dat je om acht uur langskomt.", "Je passe à huit heures.", ["bois", "demie"]);
sentence("time", "schedule", "Zeg: ‘Ik neem een croissant.’", "Je prends un croissant.", ["une", "passe"]);
choices("time", "schedule", "Lees het radiobericht. Wat neemt Nova?", "een croissant en wat kaas", ["een boterham met confituur", "een drankje en boter", "twee croissants"], { message: "Je vais prendre un croissant et un peu de fromage.", lang: "nl" });
choices("time", "schedule", "Welke zin past bij ‘Is iedereen klaar?’", "Tout le monde est prêt ?", ["C’est vrai ?", "Vous avez l’heure ?", "Qu’est-ce que tu vas boire ?"]);
choices("time", "schedule", "Op het rooster staat: ‘déjeuner — 12 h 30’. Wat staat er?", "Middageten om half één.", ["Ontbijt om half één.", "Avondeten om 12 uur.", "Middageten om kwart voor twaalf."], { lang: "nl" });
choices("time", "schedule", "Welk woord hoort na ‘un sac’?", "à dos", ["de lait", "le monde", "et quart"], { note: "Un sac à dos = een rugzak." });
choices("time", "schedule", "Vul aan: ‘un peu …’. Je wil een beetje melk.", "de lait", ["à dos", "le monde", "du lait"]);
choices("time", "schedule", "Vul aan: ‘Il est déjà à …’ Hij zit al aan tafel.", "table", ["temps", "debout", "retard"]);
choices("time", "schedule", "Welk Frans woord zie je in de rij?", "vite", ["boire", "debout", "vrai"], { grid: ["QUART", "LMSOX", "AVITE", "BEURS", "TALIN"], note: "Vite staat op de derde rij. Vite = snel." });
choices("time", "schedule", "Vind het Franse woord voor ‘rechtop’ in de rij.", "debout", ["depart", "encore", "boire"], { grid: ["LIBERA", "DEBOUT", "ATRAVE", "MIVTER", "LAIRES"], note: "Debout staat op de tweede rij. ‘Debout !’ betekent ook ‘Opstaan!’" });
const aller = ["vais", "vas", "va", "allons", "allez", "vont"];
aller.forEach((answer, index) => {
  const note = `${subjects[index]} ${answer}. Aller is een onregelmatig werkwoord.`;
  const prompt = `${subjects[index]} … à l’école.`;
  if (index % 2 === 0) typeIn("time", "forms", prompt, answer, "Denk aan de rij vais, vas, va, allons, allez, vont.", { context: "aller", note, speak: `${subjects[index]} ${answer} à l’école.` });
  else choices("time", "forms", prompt, answer, aller.filter(form => form !== answer).slice(index > 2 ? 2 : 0, index > 2 ? 5 : 3), { context: "aller", note, speak: `${subjects[index]} ${answer} à l’école.` });
});
[
  ["aan je vriend Léo", "… à l’école, Léo ?", "Tu vas", ["Vous allez", "Tu va", "Vous vas"]],
  ["aan je leerkracht", "… près de la gare, Madame ?", "Vous habitez", ["Tu habites", "Vous habites", "Tu habitez"]],
  ["aan je vriend Jules", "… la télé, Jules ?", "Tu regardes", ["Vous regardez", "Tu regarde", "Vous regardes"]],
  ["beleefd aan een onbekende", "… le beurre, Monsieur ?", "Vous me passez", ["Tu me passes", "Vous me passes", "Tu me passez"]],
  ["aan je vriend Arthur", "… le fromage, Arthur ?", "Tu me passes", ["Vous me passez", "Tu me passez", "Vous me passes"]],
  ["aan je mama", "… le film, maman ?", "Tu aimes", ["Vous aimez", "Tu aimez", "Vous aimes"]],
  ["beleefd aan een onbekende", "… un croissant, Monsieur ?", "Vous mangez", ["Tu manges", "Vous manges", "Vous mangent"]],
  ["aan je vriendin Inès", "… quel âge, Inès ?", "Tu as", ["Vous avez", "Tu a", "Vous as"]],
  ["beleefd aan je leerkracht", "… dans quelle classe, Madame ?", "Vous êtes", ["Tu es", "Vous es", "Vous est"]],
  ["aan twee klasgenoten", "… prêts, Léo et Nova ?", "Vous êtes", ["Tu es", "Vous est", "Tu êtes"]]
].forEach(([context, prompt, answer, options]) => choices("time", "forms", prompt, answer, options, { context, note: answer.startsWith("Tu") ? "Gebruik tu bij één vriend, klasgenoot of gezinslid." : "Gebruik vous om beleefd te zijn of als je meerdere mensen aanspreekt." }));
sound("time", "In welk woord klinkt de dubbele s als een scherpe s?", "croissant", ["maison", "fromage", "lait"], "Een dubbele s in croissant of boisson klinkt als s. De enkele s tussen klinkers in maison klinkt als z.");
sound("time", "Welk woord heeft dezelfde neusklank als ‘cinq’?", "demain", ["maison", "beurre", "bonjour"], "Cinq, vingt en demain hebben dezelfde Franse neusklank, ook al schrijf je die anders.");
listen("time", "Il est sept heures et demie du matin.", "07:30", ["07:15", "19:30", "06:30"], "Du matin = ’s ochtends. Et demie = een halfuur erbij.");
listen("time", "Il est minuit moins le quart.", "23:45", ["00:15", "11:45", "23:15"], "Minuit = middernacht. Minder een kwartier maakt 23:45.");
listen("time", "Tu me passes le beurre, s’il te plaît ?", "de boter", ["de kaas", "de melk", "de confituur"], "Le beurre = de boter.");

vocab("class", "objects", [
  ["un cahier", "een schrift"], ["une chaise", "een stoel"], ["un copain", "een vriend"],
  ["une copine", "een vriendin"], ["le français", "het Frans"], ["un livre", "een boek"],
  ["un mur", "een muur"], ["un ordinateur", "een computer"], ["un ordinateur portable", "een laptop"],
  ["un paquet", "een pakje"], ["un portable", "een gsm"], ["un poster", "een poster"], ["un professeur", "een leraar"],
  ["une professeure", "een lerares"], ["un smartphone", "een smartphone"], ["comprendre", "begrijpen"],
  ["depuis", "sinds"], ["gentil / gentille", "vriendelijk"], ["heureux / heureuse", "gelukkig"],
  ["hier", "gisteren"], ["joli / jolie", "mooi"], ["mon / ma", "mijn"], ["nouveau / nouvelle", "nieuw"],
  ["petit / petite", "klein"], ["surtout", "vooral"], ["ton / ta", "jouw"], ["un cadeau", "een cadeau"],
  ["un bureau", "een bureau"], ["un CD", "een cd"]
]);
[
  ["Je begrijp het.", "Je comprends."], ["En jouw nieuwe klas?", "Et ta nouvelle classe ?"],
  ["Ze is goed in Frans.", "Elle est bonne en français."], ["We hebben computers.", "Nous avons des ordinateurs."],
  ["Er staan stoelen.", "Il y a des chaises."], ["Er liggen boeken op tafel.", "Il y a des livres sur la table."],
  ["Wie zit er achter jou?", "Qui est derrière toi ?"], ["Wat een geluk!", "Quelle chance !"],
  ["Sinds gisteren.", "Depuis hier."], ["Nietwaar?", "N’est-ce pas ?"]
].forEach(([prompt, answer]) => sentence("class", "objects", prompt, answer, ["toujours", "monde"]));

const positions = [
  ["sur", "op", "le livre", "la table", "📕", "table"],
  ["sous", "onder", "le cahier", "la table", "📒", "table"],
  ["à gauche de", "links van", "le livre", "la table", "📕", "table"],
  ["à droite de", "rechts van", "le cadeau", "la table", "🎁", "table"],
  ["à côté de", "naast", "le sac", "la table", "🎒", "table"],
  ["dans", "in", "le cahier", "le sac", "📒", "bag"],
  ["contre", "tegen", "la chaise", "le mur", "🪑", "wall"],
  ["devant", "voor", "le cadeau", "le mur", "🎁", "wall"],
  ["derrière", "achter", "le cadeau", "le mur", "🎁", "wall"]
];
positions.forEach(([answer, meaning, item, anchor, icon, scene], index) => {
  choices("class", "where", `Waar ${index === 6 ? "staat" : "is"} ${["de stoel", "het boek", "het schrift", "het cadeau", "de rugzak"][["la chaise", "le livre", "le cahier", "le cadeau", "le sac"].indexOf(item)]}?`, answer,
    positions.filter(([word]) => word !== answer && !(answer.startsWith("à") && word.startsWith("à côté") && answer !== "à côté de")).map(([word]) => word).slice(index % 5, index % 5 + 3),
    { scene: { icon, scene, pos: answer, alt: `${item} ${answer} ${anchor}` }, note: `${answer} = ${meaning}.` });
});
[
  ["De boeken liggen onder de tafel.", "Les livres sont sous la table."],
  ["Het schrift ligt op tafel.", "Le cahier est sur la table."],
  ["Waar zijn de rugzakken?", "Où sont les sacs à dos ?"],
  ["De jongens staan voor de muur.", "Les garçons sont devant le mur."],
  ["De boeken zitten in de rugzak.", "Les livres sont dans le sac à dos."],
  ["De stoel staat achter het bureau.", "La chaise est derrière le bureau."],
  ["De stoel staat rechts van de tafel.", "La chaise est à droite de la table."],
  ["Het cadeau ligt naast de stoel.", "Le cadeau est à côté de la chaise."],
  ["Links zit mijn vriend.", "À gauche, il y a mon copain."],
  ["Wie zit er voor jou?", "Qui est devant toi ?"]
].forEach(([prompt, answer]) => sentence("class", "where", prompt, answer, ["contre", "tablette"]));
typeIn("class", "objects", "Schrijf in het Frans: ‘Ik begrijp het.’", "Je comprends.", "Gebruik comprendre.");
typeIn("class", "where", "Het boek ligt onder de tafel. Vul het Franse woord voor ‘onder’ in.", "sous", "Het begint met een s.");
typeIn("class", "where", "De stoel staat achter het bureau. Vul het Franse woord voor ‘achter’ in.", "derrière", "Het begint met een d.");
choices("class", "where", "Lees het bericht. Wie zit achter Léo?", "Stella", ["Iris", "Nova", "de leerkracht"], { message: "Moi, c’est Léo. Nova est devant moi. Stella est derrière moi. À ma gauche, il y a Iris.", note: "Derrière = achter. Devant = voor." });

const plurals = [
  ["un livre", "des livres"], ["une fille", "des filles"], ["le cahier", "les cahiers"], ["la classe", "les classes"],
  ["l’école", "les écoles"], ["le bureau", "les bureaux"], ["le jeu", "les jeux"], ["un cadeau", "des cadeaux"],
  ["une chaise", "des chaises"], ["un garçon", "des garçons"], ["un portable", "des portables"], ["une copine", "des copines"],
  ["une sœur", "des sœurs"], ["le dîner", "les dîners"], ["le croissant", "les croissants"], ["le mur", "les murs"],
  ["le fromage", "les fromages"], ["l’ordinateur", "les ordinateurs"], ["la danse", "les danses"],
  ["la boisson", "les boissons"], ["la table", "les tables"], ["l’heure", "les heures"], ["un copain", "des copains"],
  ["la maison", "les maisons"], ["le magasin", "les magasins"], ["un bureau", "des bureaux"], ["un jeu", "des jeux"]
];
plurals.forEach(([singular, answer], index) => {
  const [article, noun] = answer.split(" ");
  const singleNoun = singular.replace(/^(?:un |une |le |la |l’)/, "");
  const note = noun.endsWith("x") ? "In deze woorden wordt -au of -eu in het meervoud -aux of -eux." : "Meestal krijgt het zelfstandig naamwoord een -s. Un / une wordt des. Le / la / l’ wordt les.";
  if (index % 3 === 0) typeIn("class", "plural", `Zet in het meervoud: ‘${singular}’.`, answer, note);
  else choices("class", "plural", `Wat is het meervoud van ‘${singular}’?`, answer,
    [`${article === "des" ? "les" : "des"} ${noun}`, `${article} ${singleNoun}`, noun.endsWith("x") ? `${article} ${singleNoun}s` : singular], { note });
});
[
  ["… gare", "une", ["un", "des"]],
  ["… smartphone", "un", ["une", "des"]],
  ["… bureaux", "des", ["un", "une"]],
  ["… beurre", "le", ["la", "l’", "les"]],
  ["… musique", "la", ["le", "l’", "les"]],
  ["… anniversaire", "l’", ["le", "la", "les"]],
  ["… jeux", "les", ["le", "la", "l’"]]
].forEach(([prompt, answer, options], index) => choices("class", "plural", prompt, answer, options, { context: index < 3 ? "Kies un, une of des." : "Kies le, la, l’ of les.", note: "Le / la gebruik je bij één ding. L’ staat voor een klinker of stomme h, les staat bij meer dan één." }));
sentence("class", "plural", "Van één schrift op één bureau naar meerdere schriften op meerdere bureaus.", "Les cahiers sont sur les bureaux.", ["des", "est"], { note: "Bij meer dan één schrift verandert est in sont." });
[
  ["een meisje", "C’est une fille.", ["Ce sont des filles.", "C’est un fille.", "Ce sont une fille."]],
  ["een stoel", "C’est une chaise.", ["Ce sont des chaises.", "C’est un chaise.", "Ce sont une chaise."]],
  ["een computer", "C’est un ordinateur.", ["Ce sont des ordinateurs.", "C’est une ordinateur.", "Ce sont un ordinateur."]],
  ["jongens", "Ce sont des garçons.", ["C’est un garçon.", "C’est des garçons.", "Ce sont un garçon."]],
  ["boeken", "Ce sont des livres.", ["C’est un livre.", "Ce sont une livre.", "C’est des livres."]]
].forEach(([meaning, answer, options]) => choices("class", "identify", `Wijs aan: ${meaning}.`, answer, options, { note: "C’est hoort bij één ding of persoon. Ce sont hoort bij meer dan één." }));
sentence("class", "identify", "Zet ‘C’est une tartine.’ in het meervoud.", "Ce sont des tartines.", ["est", "une"]);
sentence("class", "identify", "Zet ‘C’est l’ordinateur.’ in het meervoud.", "Ce sont les ordinateurs.", ["est", "des"]);
sentence("class", "identify", "Zeg: ‘Dat zijn stoelen.’", "Ce sont des chaises.", ["est", "une"]);
sound("class", "In welk woord hoor je de Franse i zoals in ‘livre’?", "copine", ["chaise", "classeur", "heureuse"], "De i in livre en copine klinkt ongeveer zoals de ie van ‘tien’.");
sound("class", "In welk woord klinkt ç als een s?", "français", ["cadeau", "copain", "classe"], "De c met cedille (ç) klinkt als een s in français en garçon.");
sound("class", "In welk woord klinkt de s tussen twee klinkers als z?", "chaise", ["classe", "sœur", "sur"], "In chaise staat één s tussen twee klinkers. Die klinkt als een z.");
listen("class", "Les livres sont sur la table.", "op de tafel", ["onder de tafel", "in de rugzak", "achter de tafel"], "Sur = op.");
listen("class", "Ce sont des cahiers.", "schriften", ["een schrift", "een boek", "meerdere stoelen"], "Des cahiers = schriften. Ce sont hoort bij meervoud.");

const flightNotes = {
  crew: [
    ["Stel jezelf voor", ["Comment tu t’appelles ?|Hoe heet je?", "Je m’appelle Nova.|Ik heet Nova.", "J’ai dix ans.|Ik ben tien jaar.", "J’habite à Lille.|Ik woon in Rijsel.", "J’ai un frère et une sœur.|Ik heb een broer en een zus."]],
    ["Getallen", [`${numbers.slice(0, 11).join(", ")}|0 tot en met 10`, `${numbers.slice(11).join(", ")}|11 tot en met 20`]],
    ["Werkwoorden op -er", ["j’aime, tu aimes, il / elle aime|je → -e, tu → -es, il / elle → -e", "nous aimons, vous aimez, ils / elles aiment|nous → -ons, vous → -ez, ils / elles → -ent", "je m’appelle, nous nous appelons, vous vous appelez|Let op de dubbele l in appelle."]],
    ["Klanken", ["fille, Camille, Lille|Bij fille en Camille klinkt ll ongeveer als de j van januari. Lille is een uitzondering."]]
  ],
  time: [
    ["Hoe laat is het?", ["Quelle heure est-il ?|Hoe laat is het?", "Il est cinq heures et quart.|5:15", "Il est cinq heures et demie.|5:30", "Il est six heures moins le quart.|5:45", "midi / minuit|12:00 / 00:00", "Il est midi et demi.|12:30"]],
    ["Ontbijt", ["Tu me passes le beurre, s’il te plaît ?|Geef je me de boter, alsjeblieft?", "Je vais boire du lait chaud.|Ik ga warme melk drinken.", "Bon appétit !|Smakelijk!", "Nous sommes en retard.|We zijn te laat."]],
    ["Tu, vous en aller", ["tu|Bij één vriend of gezinslid.", "vous|Als je beleefd bent of tegen meerdere mensen praat.", "je vais, tu vas, il / elle va|aller = gaan", "nous allons, vous allez, ils / elles vont|aller = gaan"]],
    ["Klanken", ["croissant, boisson, maison|Dubbele s klinkt als s. Eén s tussen klinkers klinkt als z.", "cinq, vingt, demain|Je hoort dezelfde neusklank."]]
  ],
  class: [
    ["Waar ligt het?", ["sur / sous / dans|op / onder / in", "devant / derrière / contre|voor / achter / tegen", "à côté de / à gauche de / à droite de|naast / links van / rechts van", "Où est le livre ? / Où sont les livres ?|Waar is het boek? / Waar zijn de boeken?"]],
    ["Lidwoorden en meervoud", ["un livre → des livres / une chaise → des chaises|Un en une worden des.", "le cahier → les cahiers / l’école → les écoles|Le, la en l’ worden les.", "un bureau → des bureaux / un jeu → des jeux|Een extra x bij deze woorden.", "C’est une chaise. / Ce sont des chaises.|C’est bij enkelvoud, ce sont bij meervoud."]],
    ["Klanken", ["livre, copine, gentil|De i klinkt ongeveer als de ie van tien.", "français, chaise|Ç klinkt als s. De s tussen klinkers klinkt hier als z."]]
  ]
};
