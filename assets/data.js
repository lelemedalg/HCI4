/* Dati di esempio del prototipo Funds TOgether (progetti, proponenti e cifre sono INVENTATI a scopo didattico).
   File condiviso: usato dallo script di generazione delle pagine (Node) e dal browser (window.FT). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FT = factory();
})(typeof self !== "undefined" ? self : this, function () {
  // Data di riferimento fissa: il prototipo "vive" il 28 ottobre 2026, così i giorni restanti non cambiano nel tempo.
  var RIF = "2026-10-28";

  var TEMI = {
    ambiente: { it: "Ambiente", en: "Environment" },
    salute: { it: "Salute", en: "Health" },
    tecnologia: { it: "Tecnologia", en: "Technology" },
    cultura: { it: "Cultura e società", en: "Culture and society" },
    spazio: { it: "Scienze dello spazio", en: "Space science" },
  };

  // Regole: UN SOLO testo ufficiale, riusato in scheda progetto, checkout, FAQ, «Come funziona» e pagina Regole.
  var REGOLE = {
    tuttoNiente: {
      it: "Ogni progetto ha un obiettivo e una scadenza. Se entro la scadenza l'obiettivo viene raggiunto, i sostegni vengono addebitati e il progetto riceve i fondi. Se non viene raggiunto, non ti viene addebitato nulla.",
      en: "Every project has a goal and a deadline. If the goal is reached by the deadline, all pledges are charged and the project receives the funds. If it is not reached, you are not charged anything.",
    },
    esempio: {
      it: "Esempio: un progetto ha come obiettivo 10.000 €. Se alla scadenza ha raccolto 10.200 €, tutti i sostegni vengono addebitati. Se ne ha raccolti 9.800 €, non viene addebitato nessun sostegno.",
      en: "Example: a project has a goal of €10,000. If it has raised €10,200 at the deadline, all pledges are charged. If it has raised €9,800, no pledge is charged.",
    },
    oltre: {
      it: "I fondi raccolti oltre l'obiettivo restano al progetto e sono usati come indicato nella scheda.",
      en: "Funds raised beyond the goal stay with the project and are used as described on the project page.",
    },
    cofinanziamento: {
      it: "Se il progetto raggiunge l'obiettivo, l'Università di Torino aggiunge un importo pari ai fondi raccolti, fino a 10.000 € per progetto.",
      en: "If the project reaches its goal, the University of Turin adds an amount equal to the funds raised, up to €10,000 per project.",
    },
    commissioni: {
      it: "Le commissioni di pagamento sono trattenute dall'importo del sostegno: al progetto arriva l'importo al netto della commissione, che vedi prima di confermare.",
      en: "Payment fees are deducted from the amount of your pledge: the project receives the amount net of the fee, which you see before confirming.",
    },
  };

  // Metodi di pagamento REALMENTE disponibili, con commissioni dichiarate (valori di esempio).
  var METODI = [
    { id: "carta", nome: { it: "Carta di credito o debito", en: "Credit or debit card" }, perc: 1.5, fisso: 0.25, desc: { it: "Visa, Mastercard, anche carte estere", en: "Visa, Mastercard, also foreign cards" } },
    { id: "paypal", nome: { it: "PayPal", en: "PayPal" }, perc: 3.4, fisso: 0.35, desc: { it: "Con il tuo conto PayPal", en: "With your PayPal account" } },
    { id: "satispay", nome: { it: "Satispay", en: "Satispay" }, perc: 0, fisso: 0.2, desc: { it: "Con l'app Satispay", en: "With the Satispay app" } },
  ];
  var LIMITI = { min: 5, max: 5000 };

  var RICOMPENSE = [
    { min: 10, it: "Il tuo nome nell'elenco dei sostenitori", en: "Your name on the supporters list" },
    { min: 25, it: "Il rapporto finale con i risultati (PDF)", en: "The final report with results (PDF)" },
    { min: 50, it: "Invito a una visita al laboratorio (posti limitati)", en: "Invitation to a lab visit (limited places)" },
  ];

  var PROGETTI = [
    {
      slug: "aria-pulita", stato: "in-corso", tema: "ambiente",
      titolo: { it: "Aria pulita in città: sensori a basso costo per i quartieri senza centraline", en: "Clean air in the city: low-cost sensors for neighbourhoods without monitoring stations" },
      sintesi: { it: "Una rete di sei sensori economici per misurare l'aria nei quartieri dove non ci sono centraline ufficiali.", en: "A network of six low-cost sensors to measure air quality in neighbourhoods with no official monitoring stations." },
      dip: { it: "Dipartimento di Scienze della Terra", en: "Department of Earth Sciences" },
      obiettivo: 8000, raccolto: 5640, sostenitori: 142, scadenza: "2026-12-15", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof.ssa Carla Moretti", ruolo: { it: "Responsabile scientifica, Scienze della Terra", en: "Principal investigator, Earth Sciences" } },
        { nome: "Dott. Luca Fabbri", ruolo: { it: "Assegnista di ricerca", en: "Postdoctoral researcher" } },
      ],
      descrizione: {
        it: ["Le centraline ufficiali misurano l'aria in pochi punti della città. Con sei sensori economici, calibrati in laboratorio, vogliamo misurare polveri sottili e biossido di azoto in quartieri oggi non coperti.", "I dati saranno pubblicati in formato aperto, così che scuole, comitati di quartiere e amministrazioni possano usarli. Una parte dei fondi finanzia una borsa di studio per uno studente che gestirà la rete."],
        en: ["Official stations measure air quality at only a few points in the city. With six low-cost sensors calibrated in the lab, we want to measure fine particles and nitrogen dioxide in neighbourhoods that are not covered today.", "The data will be published as open data so that schools, neighbourhood groups and local authorities can use it. Part of the funds pays for a scholarship for a student who will run the network."],
      },
      fondi: [
        { voce: { it: "Sei sensori e custodie", en: "Six sensors and housings" }, importo: 3200 },
        { voce: { it: "Calibrazione in laboratorio", en: "Lab calibration" }, importo: 1600 },
        { voce: { it: "Piattaforma per i dati aperti", en: "Open-data platform" }, importo: 1200 },
        { voce: { it: "Borsa di studio per uno studente", en: "Student scholarship" }, importo: 2000 },
      ],
      aggiornamenti: [
        { data: "2026-10-20", titolo: { it: "Superato il 70% dell'obiettivo", en: "Over 70% of the goal reached" }, testo: { it: "Grazie ai 142 sostenitori abbiamo ordinato i primi due sensori per iniziare le prove di calibrazione.", en: "Thanks to 142 supporters we have ordered the first two sensors to start calibration tests." } },
        { data: "2026-09-15", titolo: { it: "Si parte con la raccolta", en: "The fundraising starts" }, testo: { it: "Abbiamo individuato i primi tre quartieri candidati e stiamo parlando con i comitati locali.", en: "We have identified the first three candidate neighbourhoods and are talking to local groups." } },
      ],
    },
    {
      slug: "diagnosi-rara", stato: "in-corso", tema: "salute",
      titolo: { it: "Una diagnosi più veloce per una malattia rara dell'infanzia", en: "Faster diagnosis for a rare childhood disease" },
      sintesi: { it: "Un test genetico più rapido per riconoscere prima una malattia rara che oggi richiede anni per essere diagnosticata.", en: "A faster genetic test to identify a rare disease earlier, which today can take years to diagnose." },
      dip: { it: "Dipartimento di Scienze Mediche", en: "Department of Medical Sciences" },
      obiettivo: 10000, raccolto: 4480, sostenitori: 203, scadenza: "2026-12-10", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof. Andrea Santoro", ruolo: { it: "Responsabile scientifico, Scienze Mediche", en: "Principal investigator, Medical Sciences" } },
        { nome: "Dott.ssa Giulia Ferrero", ruolo: { it: "Ricercatrice, genetica medica", en: "Researcher, medical genetics" } },
      ],
      descrizione: {
        it: ["Per alcune malattie rare l'iter diagnostico dura anni, con visite e analisi ripetute. Il progetto mette a punto un test che analizza insieme i geni più coinvolti e riduce i tempi di risposta.", "I fondi servono a comprare i materiali, a sequenziare i primi campioni e a pagare due mesi di un assegno di ricerca. I risultati saranno condivisi con i centri clinici piemontesi."],
        en: ["For some rare diseases the diagnostic path can take years, with repeated visits and tests. The project develops a test that analyses the most involved genes together and shortens the time to a result.", "Funds will buy materials, sequence the first samples and pay two months of a research fellowship. Results will be shared with clinical centres in Piedmont."],
      },
      fondi: [
        { voce: { it: "Reagenti e kit di laboratorio", en: "Reagents and lab kits" }, importo: 3500 },
        { voce: { it: "Sequenziamento dei primi campioni", en: "Sequencing of the first samples" }, importo: 4000 },
        { voce: { it: "Assegno di ricerca (2 mesi)", en: "Research fellowship (2 months)" }, importo: 2500 },
      ],
      aggiornamenti: [
        { data: "2026-10-12", titolo: { it: "Accordo con due centri clinici", en: "Agreement with two clinical centres" }, testo: { it: "Due ospedali piemontesi metteranno a disposizione i campioni, nel rispetto della privacy dei pazienti.", en: "Two hospitals in Piedmont will provide samples, in compliance with patient privacy." } },
      ],
    },
    {
      slug: "batteri-plastica", stato: "in-corso", tema: "ambiente",
      titolo: { it: "Batteri che mangiano plastica: dal laboratorio al fiume Po", en: "Plastic-eating bacteria: from the lab to the Po river" },
      sintesi: { it: "Verificare in natura se alcuni batteri riescono a degradare le microplastiche che arrivano nel Po.", en: "Testing in the field whether some bacteria can degrade the microplastics reaching the Po." },
      dip: { it: "Dipartimento di Scienze della Vita e Biologia dei Sistemi", en: "Department of Life Sciences and Systems Biology" },
      obiettivo: 9000, raccolto: 9350, sostenitori: 188, scadenza: "2026-11-28", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof.ssa Marta Colombo", ruolo: { it: "Responsabile scientifica, microbiologia", en: "Principal investigator, microbiology" } },
        { nome: "Dott. Davide Basso", ruolo: { it: "Dottorando", en: "PhD student" } },
      ],
      descrizione: {
        it: ["In laboratorio alcuni batteri degradano la plastica. Non sappiamo se funzionino anche nelle condizioni reali di un fiume. Il progetto raccoglie campioni in quattro punti del Po e misura la degradazione nel tempo.", "L'obiettivo è stato raggiunto: ogni euro raccolto in più finanzia punti di campionamento aggiuntivi, indicati nella tabella dei fondi."],
        en: ["In the lab some bacteria degrade plastic. We do not know if they also work in real river conditions. The project collects samples at four points on the Po and measures degradation over time.", "The goal has been reached: every extra euro raised funds additional sampling points, listed in the funds table."],
      },
      fondi: [
        { voce: { it: "Colture e terreni di crescita", en: "Cultures and growth media" }, importo: 3200 },
        { voce: { it: "Analisi chimiche dei campioni", en: "Chemical analysis of samples" }, importo: 3800 },
        { voce: { it: "Campionamenti lungo il Po", en: "Sampling along the Po" }, importo: 2000 },
      ],
      aggiornamenti: [
        { data: "2026-10-25", titolo: { it: "Obiettivo raggiunto, la raccolta continua", en: "Goal reached, fundraising continues" }, testo: { it: "Abbiamo superato i 9.000 €. Fino al 28 novembre i fondi in più finanziano due punti di campionamento aggiuntivi.", en: "We passed €9,000. Until 28 November extra funds pay for two additional sampling points." } },
      ],
    },
    {
      slug: "archivi-sonori", stato: "in-corso", tema: "cultura",
      titolo: { it: "Archivi sonori del Piemonte: digitalizzare le voci di ieri", en: "Sound archives of Piedmont: digitising the voices of the past" },
      sintesi: { it: "Salvare e rendere consultabili 400 nastri con interviste e canti raccolti in Piemonte negli anni Settanta.", en: "Saving and opening to the public 400 tapes of interviews and songs collected in Piedmont in the 1970s." },
      dip: { it: "Dipartimento di Studi Umanistici", en: "Department of Humanities" },
      obiettivo: 7500, raccolto: 2150, sostenitori: 61, scadenza: "2026-11-30", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof. Stefano Gallo", ruolo: { it: "Responsabile scientifico, etnomusicologia", en: "Principal investigator, ethnomusicology" } },
        { nome: "Dott.ssa Irene Valle", ruolo: { it: "Archivista", en: "Archivist" } },
      ],
      descrizione: {
        it: ["I nastri magnetici si deteriorano e tra pochi anni non saranno più leggibili. Il progetto li digitalizza, ne cataloga il contenuto e li rende ascoltabili online.", "Le voci registrate appartengono a comunità locali: ogni registrazione sarà pubblicata solo con il consenso delle persone o dei loro eredi."],
        en: ["Magnetic tapes deteriorate and in a few years will no longer be readable. The project digitises them, catalogues their content and makes them available online.", "The recorded voices belong to local communities: each recording will be published only with the consent of the people or their heirs."],
      },
      fondi: [
        { voce: { it: "Digitalizzazione dei nastri", en: "Tape digitisation" }, importo: 3500 },
        { voce: { it: "Catalogazione e metadati", en: "Cataloguing and metadata" }, importo: 2500 },
        { voce: { it: "Sito di consultazione", en: "Listening website" }, importo: 1500 },
      ],
      aggiornamenti: [
        { data: "2026-10-05", titolo: { it: "Primi 40 nastri catalogati", en: "First 40 tapes catalogued" }, testo: { it: "Abbiamo catalogato i primi nastri e individuato quelli più urgenti da digitalizzare.", en: "We catalogued the first tapes and identified the most urgent ones to digitise." } },
      ],
    },
    {
      slug: "robot-mano", stato: "in-corso", tema: "tecnologia",
      titolo: { it: "Un robot morbido per la riabilitazione della mano", en: "A soft robot for hand rehabilitation" },
      sintesi: { it: "Un guanto robotico leggero per aiutare le persone a recuperare il movimento della mano dopo un trauma.", en: "A lightweight robotic glove to help people regain hand movement after an injury." },
      dip: { it: "Dipartimento di Informatica", en: "Department of Computer Science" },
      obiettivo: 10000, raccolto: 3300, sostenitori: 97, scadenza: "2026-12-15", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof.ssa Federica Bruno", ruolo: { it: "Responsabile scientifica, robotica", en: "Principal investigator, robotics" } },
        { nome: "Ing. Paolo Rizzo", ruolo: { it: "Ingegnere di ricerca", en: "Research engineer" } },
      ],
      descrizione: {
        it: ["La riabilitazione della mano richiede esercizi ripetuti, spesso con strumenti rigidi e costosi. Il progetto costruisce un guanto morbido, azionato da piccoli attuatori ad aria, adatto all'uso a casa sotto controllo remoto di un fisioterapista.", "Con i fondi costruiremo il prototipo e lo proveremo con un gruppo di fisioterapisti, che ne valuteranno comodità e utilità."],
        en: ["Hand rehabilitation needs repeated exercises, often with rigid and expensive devices. The project builds a soft glove driven by small air actuators, suitable for home use under a physiotherapist's remote supervision.", "With the funds we will build the prototype and test it with a group of physiotherapists, who will assess comfort and usefulness."],
      },
      fondi: [
        { voce: { it: "Materiali morbidi e attuatori", en: "Soft materials and actuators" }, importo: 3500 },
        { voce: { it: "Elettronica e sensori", en: "Electronics and sensors" }, importo: 2500 },
        { voce: { it: "Prove con i fisioterapisti", en: "Tests with physiotherapists" }, importo: 1500 },
        { voce: { it: "Assegno di ricerca (2 mesi)", en: "Research fellowship (2 months)" }, importo: 2500 },
      ],
      aggiornamenti: [
        { data: "2026-10-18", titolo: { it: "Primo prototipo del dito", en: "First finger prototype" }, testo: { it: "Il primo dito robotico piega e distende correttamente. Prossimo passo: la mano intera.", en: "The first robotic finger bends and extends correctly. Next step: the whole hand." } },
      ],
    },
    {
      slug: "telescopio-tetto", stato: "in-corso", tema: "spazio",
      titolo: { it: "Un telescopio sul tetto per le scuole: il cielo di Torino da vicino", en: "A rooftop telescope for schools: Turin's sky up close" },
      sintesi: { it: "Installare un telescopio sul tetto del Dipartimento di Fisica e aprirlo alle classi delle scuole superiori.", en: "Installing a telescope on the roof of the Physics Department and opening it to secondary-school classes." },
      dip: { it: "Dipartimento di Fisica", en: "Department of Physics" },
      obiettivo: 6000, raccolto: 5480, sostenitori: 124, scadenza: "2026-11-18", avvio: "2026-09-15",
      proponenti: [
        { nome: "Prof. Matteo Ricci", ruolo: { it: "Responsabile scientifico, astrofisica", en: "Principal investigator, astrophysics" } },
        { nome: "Dott.ssa Sara Neri", ruolo: { it: "Responsabile divulgazione", en: "Outreach coordinator" } },
      ],
      descrizione: {
        it: ["Un telescopio di medie dimensioni permette di osservare pianeti, nebulose e galassie anche dalla città. Il progetto lo installa sul tetto e lo mette a disposizione di studenti e scuole.", "Con i fondi acquistiamo telescopio e montatura, una protezione dal meteo e le attività con le scuole: ogni classe osserverà con i ricercatori."],
        en: ["A mid-size telescope can show planets, nebulae and galaxies even from the city. The project installs it on the roof and makes it available to students and schools.", "Funds buy the telescope and mount, weather protection and the school activities: each class will observe with the researchers."],
      },
      fondi: [
        { voce: { it: "Telescopio e montatura", en: "Telescope and mount" }, importo: 3800 },
        { voce: { it: "Cupola e protezione dal meteo", en: "Dome and weather protection" }, importo: 1400 },
        { voce: { it: "Attività con le scuole", en: "School activities" }, importo: 800 },
      ],
      aggiornamenti: [
        { data: "2026-10-22", titolo: { it: "Raccolti oltre 5.000 €", en: "Over €5,000 raised" }, testo: { it: "Mancano meno di 600 € all'obiettivo: abbiamo già prenotato le prime visite delle scuole.", en: "Less than €600 to go: we have already booked the first school visits." } },
      ],
    },
    {
      slug: "compost-orti", stato: "concluso", tema: "ambiente", edizione: 2025,
      titolo: { it: "Terreni più sani: compost dagli scarti dell'università", en: "Healthier soil: compost from university waste" },
      sintesi: { it: "Trasformare gli scarti organici delle mense universitarie in compost per gli orti didattici.", en: "Turning organic waste from university canteens into compost for teaching gardens." },
      dip: { it: "Dipartimento di Scienze Agrarie, Forestali e Alimentari", en: "Department of Agricultural, Forest and Food Sciences" },
      obiettivo: 8000, raccolto: 9120, sostenitori: 176, scadenza: "2025-12-15", avvio: "2025-09-15", fine: "2025-12-15",
      proponenti: [
        { nome: "Prof. Giorgio Mancini", ruolo: { it: "Responsabile scientifico, scienze del suolo", en: "Principal investigator, soil science" } },
        { nome: "Dott.ssa Elisa Marchi", ruolo: { it: "Ricercatrice", en: "Researcher" } },
      ],
      descrizione: {
        it: ["Il progetto ha installato tre composter alimentati con gli scarti delle mense e ha misurato per dodici mesi la qualità del compost ottenuto.", "Con i fondi oltre l'obiettivo è stato avviato un quarto orto didattico."],
        en: ["The project installed three composters fed with canteen waste and measured the quality of the compost obtained for twelve months.", "With the funds above the goal a fourth teaching garden was started."],
      },
      fondi: [
        { voce: { it: "Composter e sensori", en: "Composters and sensors" }, importo: 3600 },
        { voce: { it: "Analisi del suolo", en: "Soil analysis" }, importo: 2400 },
        { voce: { it: "Formazione dei volontari", en: "Volunteer training" }, importo: 2000 },
      ],
      risultati: {
        it: ["Il compost ha raggiunto i parametri di qualità richiesti dopo 14 settimane.", "Sono stati trattati circa 6 tonnellate di scarti organici.", "I fondi oltre l'obiettivo (1.120 €) hanno finanziato un quarto orto didattico."],
        en: ["The compost met the required quality parameters after 14 weeks.", "About 6 tonnes of organic waste were processed.", "Funds beyond the goal (€1,120) paid for a fourth teaching garden."],
      },
      aggiornamenti: [
        { data: "2026-06-10", titolo: { it: "Rapporto finale pubblicato", en: "Final report published" }, testo: { it: "Il rapporto con i risultati e il rendiconto delle spese è disponibile per tutti i sostenitori.", en: "The report with results and a statement of expenses is available to all supporters." } },
        { data: "2026-03-02", titolo: { it: "Primo compost pronto", en: "First compost ready" }, testo: { it: "Il primo ciclo di compostaggio è terminato e il materiale è stato analizzato.", en: "The first composting cycle is over and the material has been analysed." } },
      ],
    },
    {
      slug: "filtri-acqua", stato: "concluso", tema: "tecnologia", edizione: 2025,
      titolo: { it: "Filtri per l'acqua a basso costo con materiali di scarto", en: "Low-cost water filters made from waste materials" },
      sintesi: { it: "Un filtro per ridurre i metalli pesanti dall'acqua usando materiali di recupero.", en: "A filter to reduce heavy metals in water using recovered materials." },
      dip: { it: "Dipartimento di Chimica", en: "Department of Chemistry" },
      obiettivo: 10000, raccolto: 4300, sostenitori: 81, scadenza: "2025-12-15", avvio: "2025-09-15", fine: "2025-12-15",
      proponenti: [
        { nome: "Prof.ssa Lucia Fontana", ruolo: { it: "Responsabile scientifica, chimica ambientale", en: "Principal investigator, environmental chemistry" } },
      ],
      descrizione: {
        it: ["Il progetto voleva costruire un filtro economico con materiali di scarto per ridurre i metalli pesanti dall'acqua.", "La raccolta non ha raggiunto l'obiettivo: secondo la regola «tutto o niente» a nessun sostenitore è stato addebitato nulla."],
        en: ["The project aimed to build a cheap filter from waste materials to reduce heavy metals in water.", "The fundraising did not reach its goal: following the “all or nothing” rule, no supporter was charged."],
      },
      fondi: [
        { voce: { it: "Materiali e prototipi", en: "Materials and prototypes" }, importo: 4000 },
        { voce: { it: "Analisi chimiche", en: "Chemical analysis" }, importo: 4000 },
        { voce: { it: "Prove sul campo", en: "Field tests" }, importo: 2000 },
      ],
      risultati: {
        it: ["Obiettivo non raggiunto: raccolti 4.300 € su 10.000 €.", "Nessun sostegno è stato addebitato.", "Il gruppo ha proseguito con un prototipo ridotto, finanziato con altri fondi."],
        en: ["Goal not reached: €4,300 raised out of €10,000.", "No pledge was charged.", "The group continued with a smaller prototype, funded from other sources."],
      },
      aggiornamenti: [
        { data: "2025-12-16", titolo: { it: "La raccolta si è chiusa senza raggiungere l'obiettivo", en: "Fundraising closed without reaching the goal" }, testo: { it: "Grazie a chi ci ha sostenuto. Nessun importo è stato addebitato, come previsto dalla regola «tutto o niente».", en: "Thank you to everyone who supported us. No amount was charged, as set by the “all or nothing” rule." } },
      ],
    },
  ];

  // ---------- funzioni di utilità ----------
  function dataDa(s) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function giorni(scadenza, rif) { return Math.round((dataDa(scadenza) - dataDa(rif || RIF)) / 86400000); }
  var MESI = {
    it: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  };
  function dataLunga(s, lang) {
    var d = dataDa(s), l = lang || "it";
    return l === "en" ? d.getUTCDate() + " " + MESI.en[d.getUTCMonth()] + " " + d.getUTCFullYear() : d.getUTCDate() + " " + MESI.it[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function num(n, lang) {
    var s = String(Math.round(n)), out = "", sep = lang === "en" ? "," : ".";
    for (var i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) out += sep; out += s[i]; }
    return out;
  }
  function eur(n, lang) {
    var neg = n < 0, v = Math.abs(n), dec = Math.round(v * 100) % 100;
    var base = num(Math.floor(v + 1e-9), lang);
    var txt = dec ? base + (lang === "en" ? "." : ",") + (dec < 10 ? "0" : "") + dec : base;
    return (neg ? "-" : "") + (lang === "en" ? "€" + txt : txt + " €");
  }
  function pct(p) { return Math.round((p.raccolto / p.obiettivo) * 100); }
  function commissione(importo, metodoId) {
    var m = METODI.filter(function (x) { return x.id === metodoId; })[0];
    if (!m) return 0;
    return Math.round((importo * m.perc / 100 + m.fisso) * 100) / 100;
  }
  function perSlug(slug) { return PROGETTI.filter(function (p) { return p.slug === slug; })[0]; }
  function inCorso() { return PROGETTI.filter(function (p) { return p.stato === "in-corso"; }); }
  function conclusi() { return PROGETTI.filter(function (p) { return p.stato === "concluso"; }); }
  function totali() {
    var c = inCorso();
    return {
      progetti: c.length,
      raccolto: c.reduce(function (a, p) { return a + p.raccolto; }, 0),
      sostenitori: c.reduce(function (a, p) { return a + p.sostenitori; }, 0),
    };
  }
  // Stato in parole, sempre con data: mai solo colore o numero negativo.
  function statoTesto(p, lang) {
    var en = lang === "en";
    if (p.stato === "concluso") {
      var ok = p.raccolto >= p.obiettivo;
      return en
        ? (ok ? "Fundraising closed on " + dataLunga(p.fine, "en") + ": goal reached" : "Fundraising closed on " + dataLunga(p.fine, "en") + ": goal not reached")
        : (ok ? "Raccolta conclusa il " + dataLunga(p.fine) + ": obiettivo raggiunto" : "Raccolta conclusa il " + dataLunga(p.fine) + ": obiettivo non raggiunto");
    }
    var g = giorni(p.scadenza);
    var quando = en ? (g === 1 ? "1 day left" : g + " days left") : (g === 1 ? "Manca 1 giorno" : "Mancano " + g + " giorni");
    var scad = en ? "ends on " + dataLunga(p.scadenza, "en") : "scade il " + dataLunga(p.scadenza);
    return quando + " · " + scad;
  }

  return {
    RIF: RIF, TEMI: TEMI, REGOLE: REGOLE, METODI: METODI, LIMITI: LIMITI, RICOMPENSE: RICOMPENSE, PROGETTI: PROGETTI,
    giorni: giorni, dataLunga: dataLunga, num: num, eur: eur, pct: pct, commissione: commissione,
    perSlug: perSlug, inCorso: inCorso, conclusi: conclusi, totali: totali, statoTesto: statoTesto,
  };
});
