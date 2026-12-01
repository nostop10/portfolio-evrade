/* ============================================================
   Chatbot Halo Technology — bot scripté FAQ (assistance générale)
   Aucun backend : réponses basées sur le contenu du site.
   Widget flottant injecté en JS, accessible, responsive.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Base de connaissances ---------- */
  var KB = [
    {
      keys: ["bonjour", "salut", "hello", "bonsoir", "coucou", "hi"],
      answer:
        "Bonjour et bienvenue chez Halo Technology Gabon ! 👋\nJe suis l'assistant virtuel du site. Je peux vous renseigner sur nos services (télécommunications, IT & cybersécurité, énergie solaire), demander un devis ou vous orienter vers notre équipe. Comment puis-je vous aider ?"
    },
    {
      keys: ["service", "telecom", "télécom", "radiocom", "radio", "vhf", "uhf", "tetra", "ptt", "dmr", "fibre", "4g", "5g", "voip", "telephonie", "téléphonie", "ipbx", "satellite", "satellitaire", "thuraya", "iridium", "connectivite", "connectivité", "reseau", "réseau"],
      answer:
        "Nos services Télécommunications & Connectivité incluent :\n• Téléphonie d'entreprise : VoIP, IPBX, communications unifiées\n• Radiocommunications professionnelles (VHF, UHF, PTT, TETRA, DMR)\n• Solutions satellitaires (Thuraya, Iridium) et fibre optique très haut débit\n• Interconnexion de sites, réseaux d'entreprise\nSouhaitez-vous un devis sur l'un de ces services ?"
    },
    {
      keys: ["sécurité", "securite", "cyber", "cybersécurité", "video", "vidéo", "surveillance", "videovigilance", "contrôle", "controle", "acces", "accès", "protection", "protection des donnees", "données"],
      answer:
        "Côté Sécurité & Contrôle, nous proposons :\n• Vidéosurveillance IP et contrôle d'accès\n• Sécurisation des systèmes et audit cybersécurité\n• Protection des données professionnelles\nVoulez-vous plus de détails ou un devis ?"
    },
    {
      keys: ["it", "informatique", "réseaux", "reseau", "cloud", "hebergement", "hébergement", "site web", "site internet", "web", "support", "maintenance informatique", "datacenter", "data center"],
      answer:
        "Pour l'Infrastructure IT & Réseaux :\n• Cloud & hébergement, création de sites web\n• Interconnexion de sites, réseaux d'entreprise\n• Support IT 24/7\nPod-nous aider sur un projet en particulier ?"
    },
    {
      keys: ["énergie", "energie", "solaire", "solaire", "panneau", "panneaux", "photovoltaïque", "photovoltaique", "onduleur", "stockage", "groupe", "électrogène", "electrogene", "electricite", "électricité", "consommation"],
      answer:
        "En Énergie & Solaire, nous installons :\n• Panneaux solaires, onduleurs et systèmes de stockage\n• Groupes électrogènes et infrastructure critique\n• Optimisation du suivi de consommation pour vos baies IT\nUn besoin précis en tête ?"
    },
    {
      keys: ["devis", "quote", "prix", "tarif", "cout", "coût", "combien", "budget", "devis gratuit"],
      answer:
        "Bonne idée ! Le devis est gratuit et sans engagement.\nPour le recevoir sous 24 h, le plus simple est de remplir le formulaire de contact en bas de la page (section « Contact »), ou de nous appeler directement au +241 11 72 53 31.\nNous étudions votre demande et revenons vers vous rapidement."
    },
    {
      keys: ["contact", "contacter", "téléphone", "telephone", "numéro", "numero", "appeler", "email", "e-mail", "mail", "adresse", "libreville", "ou", "où", "localiser", "situation", "horaires", "heure", "horaire"],
      answer:
        "Voici nos coordonnées :\n📍 Libreville, 80 rue de la Plénitude, Bellevue 1\n📞 +241 11 72 53 31 / +241 66 87 90 90\n✉️ halocontact.info@gmail.com\nNous intervenons sur tout le territoire gabonais."
    },
    {
      keys: ["maintenance", "support", "24/7", "247", "intervention", "après-vente", "apres vente", "sav"],
      answer:
        "Nous offrons des contrats de maintenance préventive et corrective pour tous nos équipements installés, avec un support disponible 24/7. Chaque intervention est encadrée par un Bon d'Intervention (BI) pour une traçabilité complète."
    },
    {
      keys: ["formation", "former", "apprendre", "stage", "atelier", "formez"],
      answer:
        "Oui, nous proposons des formations basiques et professionnelles dans tous nos domaines d'expertise : télécommunications, IT & cybersécurité, et énergie solaire."
    },
    {
      keys: ["partenaire", "partenaires", "marque", "marques", "cisco", "dahua", "motorola", "lenovo", "hp", "kenwood", "toshiba", "dinstar", "fanvil", "openvox"],
      answer:
        "Nous collaborons avec des marques reconnues : Cisco, Dahua, Dinstar, Fanvil, OpenVox, Lenovo, Motorola, HP, Toshiba, Kenwood… Ces alliances garantissent des solutions fiables et durables."
    },
    {
      keys: ["entreprise", "société", "societe", "administration", "organisation", "b2b", "professionnel", "grand compte", "qui êtes-vous", "qui etes vous", "qui est", "a propos", "à propos", "qui", "experience", "expérience", "ans", "expertise"],
      answer:
        "Halo Technology Gabon accompagne depuis plus de 15 ans les entreprises, institutions et organisations de sécurité sur tout le territoire gabonais.\nNotre métier : des solutions fiables de télécommunications, IT & cybersécurité, et énergie solaire, adaptées aux environnements les plus exigeants."
    },
    {
      keys: ["merci", "thanks", "ok", "super", "parfait", "top", "génial", "genial", "cool", "parfait"],
      answer:
        "Avec plaisir ! N'hésitez pas en cas d'autre question. Si vous souhaitez un devis, le formulaire de contact est disponible en bas de page. 😊"
    },
    {
      keys: ["humain", "être humain", "etre humain", "agent", "conseiller", "équipe", "equipe", "vrai", "personne", "parler a", "parler à"],
      answer:
        "Je suis un assistant automatisé, mais une équipe humaine vous répond vite ! Pour être recontacté, remplissez le formulaire de contact en bas de page, ou appelez le +241 11 72 53 31."
    }
  ];

  var FALLBACK =
    "Je n'ai pas encore de réponse précise à cette question. 🤔\nEn revanche, je peux vous renseigner sur :\n• Nos services (télécom, IT, énergie)\n• La demande de devis\n• Les coordonnées / contact\nPour tout autre sujet, notre équipe est joignable via le formulaire de contact en bas de page.";

  /* ---------- Construction du widget ---------- */
  function normalize(text) {
    return String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  function findAnswer(text) {
    var t = normalize(text);
    for (var i = 0; i < KB.length; i++) {
      var entry = KB[i];
      for (var j = 0; j < entry.keys.length; j++) {
        if (t.indexOf(normalize(entry.keys[j])) !== -1) return entry.answer;
      }
    }
    return FALLBACK;
  }

  function buildWidget() {
    /* Conteneur racine */
    var root = document.createElement("div");
    root.className = "chat-widget";
    root.setAttribute("data-chat", "");
    root.setAttribute("aria-label", "Chatbot Halo Technology");

    /* Position initiale : en bas à droite */
    var MARGIN = 16;
    function applyInitialPos() {
      var w = root.offsetWidth || 58;
      var h = root.offsetHeight || 58;
      root.style.left = Math.max(MARGIN, window.innerWidth - w - 22) + "px";
      root.style.top = Math.max(MARGIN, window.innerHeight - h - 22) + "px";
    }

    /* Bouton d'ouverture */
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "chat-fab";
    fab.setAttribute("aria-label", "Ouvrir le chat");
    fab.innerHTML =
      '<svg class="chat-fab-icon" viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">' +
      '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M9 10h6 M9 13.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      "</svg>" +
      '<svg class="chat-fab-close" viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">' +
      '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      "</svg>";
    root.appendChild(fab);

    /* Fenêtre de discussion */
    var panel = document.createElement("div");
    panel.className = "chat-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-label", "Discussion avec l'assistant Halo Technology");
    panel.hidden = true;

    var header = document.createElement("div");
    header.className = "chat-header";
    header.innerHTML =
      '<div class="chat-header-avatar" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      "</div>" +
      '<div class="chat-header-text">' +
      '<strong>Assistant Halo Technology</strong>' +
      '<span class="chat-status"><i aria-hidden="true"></i>En ligne</span>' +
      "</div>" +
      '<button type="button" class="chat-close" aria-label="Fermer le chat">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      "</button>";
    panel.appendChild(header);

    var messages = document.createElement("div");
    messages.className = "chat-messages";
    messages.setAttribute("aria-live", "polite");
    panel.appendChild(messages);

    var quick = document.createElement("div");
    quick.className = "chat-quick";
    quick.setAttribute("aria-label", "Questions rapides");
    var quickItems = [
      "Quels sont vos services ?",
      "Demander un devis",
      "Vos coordonnées",
      "Proposez-vous des formations ?"
    ];
    quickItems.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chat-quick-btn";
      b.textContent = q;
      b.addEventListener("click", function () { send(q); });
      quick.appendChild(b);
    });

    var inputRow = document.createElement("form");
    inputRow.className = "chat-inputrow";
    inputRow.setAttribute("data-chat-form", "");
    var input = document.createElement("input");
    input.type = "text";
    input.className = "chat-input";
    input.setAttribute("placeholder", "Écrivez votre message…");
    input.setAttribute("aria-label", "Votre message");
    input.setAttribute("autocomplete", "off");
    var sendBtn = document.createElement("button");
    sendBtn.type = "submit";
    sendBtn.className = "chat-send";
    sendBtn.setAttribute("aria-label", "Envoyer");
    sendBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
      '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
      "</svg>";
    inputRow.appendChild(input);
    inputRow.appendChild(sendBtn);

    panel.appendChild(quick);
    panel.appendChild(inputRow);
    root.appendChild(panel);

    document.body.appendChild(root);

    root._applyInitialPos = applyInitialPos;

    return { root: root, fab: fab, panel: panel, messages: messages, quick: quick, input: input, form: inputRow };
  }

  /* ---------- Glisser-déposer du widget ---------- */
  function enableDrag(handle, root) {
    handle.style.cursor = "grab";
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var startLeft = 0;
    var startTop = 0;

    function onStart(e) {
      // On ne déplace que d'un seul doigt (évite les conflits avec le scroll)
      if (e.type === "touchstart" && e.touches.length > 1) return;
      // Ignorer les éléments interactifs (croix de fermeture, etc.)
      var target = e.target;
      if (target && target.closest && target.closest(".chat-close")) return;
      e.preventDefault();
      dragging = true;
      var pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX;
      startY = pt.clientY;
      startLeft = parseInt(root.style.left, 10) || 0;
      startTop = parseInt(root.style.top, 10) || 0;
      handle.setPointerCapture(e.pointerId);
      root.classList.add("is-dragging");
    }

    function onMove(e) {
      if (!dragging) return;
      var pt = e.touches ? e.touches[0] : e;
      var dx = pt.clientX - startX;
      var dy = pt.clientY - startY;
      var newLeft = startLeft + dx;
      var newTop = startTop + dy;
      // Contraintes : garder le widget à l'écran
      var w = root.offsetWidth || 58;
      var h = root.offsetHeight || 58;
      var MARGIN = 8;
      newLeft = Math.max(MARGIN, Math.min(window.innerWidth - w - MARGIN, newLeft));
      newTop = Math.max(MARGIN, Math.min(window.innerHeight - h - MARGIN, newTop));
      root.style.left = newLeft + "px";
      root.style.top = newTop + "px";
    }

    function onEnd(e) {
      if (!dragging) return;
      dragging = false;
      root.classList.remove("is-dragging");
      handle.style.cursor = "grab";
      // marque qu'un glisser vient d'avoir lieu (pour ignorer le clic suivant)
      if (Math.abs(parseInt(root.style.left, 10) - startLeft) > 3 ||
          Math.abs(parseInt(root.style.top, 10) - startTop) > 3) {
        root._dragEndTime = Date.now();
      }
      try { handle.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
    }

    handle.addEventListener("pointerdown", onStart);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
  }

  /* ---------- Logique de conversation ---------- */
  var state = null;

  function addMessage(text, from) {
    if (!state) return;
    var row = document.createElement("div");
    row.className = "chat-msg chat-msg--" + from;

    if (from === "bot") {
      var avatar = document.createElement("span");
      avatar.className = "chat-bot-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.innerHTML =
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      row.appendChild(avatar);
    }

    var bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    text.split("\n").forEach(function (line, i) {
      if (i > 0) bubble.appendChild(document.createElement("br"));
      bubble.appendChild(document.createTextNode(line));
    });
    row.appendChild(bubble);

    state.messages.appendChild(row);
    state.messages.scrollTop = state.messages.scrollHeight;
  }

  function showTyping() {
    if (!state) return;
    var row = document.createElement("div");
    row.className = "chat-msg chat-msg--bot";
    var avatar = document.createElement("span");
    avatar.className = "chat-bot-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    row.appendChild(avatar);
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble chat-bubble--typing";
    bubble.setAttribute("aria-label", "L'assistant écrit…");
    bubble.innerHTML = '<span></span><span></span><span></span>';
    row.appendChild(bubble);
    state.messages.appendChild(row);
    state.messages.scrollTop = state.messages.scrollHeight;
    state.typingRow = row;
  }

  function removeTyping() {
    if (state && state.typingRow) {
      if (state.typingRow.parentNode) state.typingRow.parentNode.removeChild(state.typingRow);
      state.typingRow = null;
    }
  }

  function send(raw) {
    if (!state) return;
    var text = (raw || state.input.value).trim();
    if (!text) return;
    state.input.value = "";
    addMessage(text, "user");
    showTyping();

    var reply = findAnswer(text);
    var delay = reduceMotion ? 120 : 500 + Math.min(reply.length * 3, 900);

    state.timer = setTimeout(function () {
      removeTyping();
      addMessage(reply, "bot");
      /* restaurer les questions rapides après réponse */
      state.quick.hidden = false;
    }, delay);
  }

  /* ---------- Initialisation ---------- */
  function init() {
    state = buildWidget();

    /* Position initiale + glisser-déposer */
    var applyPos = state.root._applyInitialPos;
    applyPos();

    enableDrag(state.fab, state.root);
    var chatHeader = state.root.querySelector(".chat-header");
    if (chatHeader) enableDrag(chatHeader, state.root);

    state.fab.addEventListener("click", function () {
      // Ignorer le clic qui suit immédiatement un glisser
      if (state.root._dragEndTime && Date.now() - state.root._dragEndTime < 250) return;
      var open = !state.panel.hidden;
      state.panel.hidden = open;
      state.root.classList.toggle("is-open", !open);
      state.fab.setAttribute("aria-expanded", !open ? "true" : "false");
      state.fab.setAttribute("aria-label", open ? "Ouvrir le chat" : "Fermer le chat");
      if (!open) {
        state.input.focus();
        /* premier message de bienvenue */
        if (!state.greeted) {
          state.greeted = true;
          addMessage("Bonjour ! Je suis l'assistant de Halo Technology. Comment puis-je vous aider ? 😊", "bot");
        }
      }
    });

    state.root.querySelector(".chat-close").addEventListener("click", function () {
      // Camouflé entièrement le widget (bouton compris) sur le site
      state.panel.hidden = true;
      state.root.classList.remove("is-open");
      state.root.classList.add("is-camouflaged");
      state.fab.setAttribute("aria-expanded", "false");
      state.fab.setAttribute("aria-label", "Ouvrir le chat");
    });

    state.form.addEventListener("submit", function (e) {
      e.preventDefault();
      send();
    });

    state.input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        state.panel.hidden = true;
        state.root.classList.remove("is-open");
        state.fab.focus();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
