/* SuperWho home chat: opening flow, demo prompts, turn-taking, and capability panels.
   Loaded by index.html and by node sw-chat-selftest.js. */
(function (root) {
  var END_SILENCE_MS = 2300;

  var WELCOME_PARTS = [
    "Hey, welcome to SuperWho.",
    "Go ahead, put me to the test.",
    "I've just got a couple of questions I wanna ask you, and then I'll show you what's possible.",
    "So, what line of work are you in?"
  ];
  var WELCOME = WELCOME_PARTS.join(" ");

  var TOUGHEST_ASK = "What's the toughest part of your work right now?";
  var IF_FIXED_ASK = "And if that got fixed, what would change for you?";

  var PANEL_KICKER = "Your SuperWho team handles this, so you don't have to";
  var PANEL_IDS = [
    "social", "marketing", "content", "community", "calendar", "texts", "calls",
    "website", "receivables", "finance", "research", "emails", "spreadsheets", "ops",
    "basics", "coo", "ceo"
  ];
  var PACKAGE_IDS = { basics: true, coo: true, ceo: true };
  var MAX_CAPABILITY_PANELS = 4;

  var PANEL_TOPICS = {
    social: {
      title: "Social media",
      handles: [
        "Plan what gets posted",
        "Draft and refine the posts",
        "Publish on schedule",
        "Stay in the conversation"
      ],
      noLonger: "You no longer have to invent, post, and follow up every day on your own.",
      keywords: ["social media", "instagram", "facebook", "tiktok", "linkedin posting", "the posts", "social posting"]
    },
    marketing: {
      title: "Marketing",
      handles: [
        "Research the message",
        "Shape the offers",
        "Run the follow-through",
        "Keep the pipeline visible"
      ],
      noLonger: "You no longer have to carry the whole marketing load yourself.",
      keywords: ["marketing", "lead gen", "the pipeline", "the offers"]
    },
    content: {
      title: "Content creation",
      handles: [
        "Find the stories worth telling",
        "Draft the writing and scripts",
        "Edit until it's ready",
        "Package it for each channel"
      ],
      noLonger: "You no longer have to start from a blank page every time.",
      keywords: ["content creation", "creating content", "scripts", "write the content"]
    },
    community: {
      title: "Community and courses",
      handles: [
        "Stand up the community",
        "Build the modules and courses",
        "Welcome and guide members",
        "Keep the space healthy"
      ],
      noLonger: "You no longer have to build and tend every piece of the community yourself.",
      keywords: ["community building", "community management", "modules", "courses", "course and module"]
    },
    calendar: {
      title: "Calendar",
      handles: [
        "Hold your calendar",
        "Coordinate the team",
        "Set the reminders",
        "Protect the time that matters"
      ],
      noLonger: "You no longer have to be the one juggling every appointment.",
      keywords: ["calendar", "calendars", "scheduling", "appointments"]
    },
    texts: {
      title: "Texts",
      handles: [
        "Draft the texts",
        "Send them at the right time",
        "Follow up with people who reply",
        "Keep the tone in your voice"
      ],
      noLonger: "You no longer have to write and send every text yourself.",
      keywords: ["text messages", "creating and sending texts", "sending texts", "the texts"]
    },
    calls: {
      title: "Voice calls",
      handles: [
        "Prepare the call",
        "Place calls to clients and prospects",
        "Capture what was said",
        "Follow up after"
      ],
      noLonger: "You no longer have to place every client or prospect call yourself.",
      keywords: ["voice calls", "phone calls", "placing calls", "make calls", "call clients", "call prospects"]
    },
    website: {
      title: "Website",
      handles: [
        "Build and update the site",
        "Keep it current",
        "Handle the small fixes",
        "Watch how people use it"
      ],
      noLonger: "You no longer have to chase every website update yourself.",
      keywords: ["website development", "website management", "the website", "web site"]
    },
    receivables: {
      title: "Receivables",
      handles: [
        "Track what's owed",
        "Send the reminders",
        "Follow up on collections",
        "Keep a clear report"
      ],
      noLonger: "You no longer have to chase every outstanding payment on your own.",
      keywords: ["receivables", "collections", "what's owed", "invoices"]
    },
    finance: {
      title: "Finance analytics",
      handles: [
        "Show where the money is going",
        "Flag what's getting missed",
        "Tie the numbers to your objective",
        "Offer clear recommendations"
      ],
      noLonger: "You no longer have to dig through the numbers alone to see what's getting missed.",
      keywords: ["finance analytics", "financial analytics", "where the money", "where money is going", "what's getting missed"]
    },
    research: {
      title: "Research",
      handles: [
        "Gather the context",
        "Summarize what matters",
        "Keep a brief you can use",
        "Bring back recommendations"
      ],
      noLonger: "You no longer have to do all the digging before you can decide.",
      keywords: ["research"]
    },
    emails: {
      title: "Emails",
      handles: [
        "Draft the emails",
        "Keep the follow-ups moving",
        "Organize what comes in",
        "Stay on top of what needs a reply"
      ],
      noLonger: "You no longer have to live in the inbox to keep things moving.",
      keywords: ["emails", "the inbox", "email follow"]
    },
    spreadsheets: {
      title: "Books and reports",
      handles: [
        "Manage the spreadsheets",
        "Write the reports",
        "Keep the books in order",
        "Turn the numbers into a brief"
      ],
      noLonger: "You no longer have to build every spreadsheet and report by hand.",
      keywords: ["spreadsheets", "writing books", "write your books", "the reports", "books and reports"]
    },
    ops: {
      title: "Sales and operations",
      handles: [
        "Support the sales follow-through",
        "Keep the back office moving",
        "Track the details",
        "Surface what needs your eye"
      ],
      noLonger: "You no longer have to hold all of the daily ops in your head.",
      keywords: ["sales support", "daily ops", "operations", "back office"]
    },
    basics: {
      title: "The SuperWho page",
      kicker: "The essentials, and a foot in the door",
      handles: [
        "A smart page that works while you're away",
        "The first conversations, handled",
        "A clear next step for people who reach out",
        "The basics, covered"
      ],
      noLonger: "You no longer have to be the only one watching the door.",
      stillGet: "You still get those first results, and a way in. For more of the work, there is a fuller team.",
      keywords: ["smart page", "superwho page", "basic package", "the essentials", "foot in the door"]
    },
    coo: {
      title: "The COO package",
      kicker: "A full SuperWho team, so you don't have to carry the How",
      note: "For serious business owners doing at least $10k to $20k a month, who want to reach 10x.",
      handles: [
        "Social, marketing, and sales support",
        "Content, community, and daily ops",
        "Receivables and finance analytics",
        "Calendar, calls, and texts"
      ],
      noLonger: "You no longer run the daily operation yourself: chasing posts, follow-ups, invoices and calendars.",
      stillGet: "Your desire to get to 10x, and your ability to move toward it, can both grow, because the team is on the Hows.",
      keywords: ["coo package", "the coo", "coo package"]
    },
    ceo: {
      title: "The CEO multiple-teams package",
      kicker: "Several SuperWho teams, reporting to you",
      note: "For serious owners ready to oversee more than one team.",
      handles: [
        "Multiple SuperWho teams on the work",
        "Each team reports to you and to your lead SuperWho",
        "You oversee the operation",
        "The teams handle the Hows day to day"
      ],
      noLonger: "You no longer manage every team and moving part; you set the direction and your SuperWho teams carry it out.",
      stillGet: "You still set the direction, and the teams carry the work, so your ability to reach for 10x can grow with you.",
      keywords: ["ceo package", "multiple-teams", "multiple teams", "the ceo"]
    }
  };

  function clipText(s, n) {
    s = String(s || "").replace(/\s+/g, " ").trim();
    if (s.length <= n) return s;
    return s.slice(0, n).replace(/\s+\S*$/, "") + "...";
  }

  function stillGetDefault(work) {
    var w = clipText(work, 48);
    if (w) return "You still get the results you're working toward in " + w + ", without doing this the old way.";
    return "You still get the results, without you having to do what you used to do.";
  }

  function decapPhrase(s) {
    s = String(s || "");
    if (!s) return s;
    if (/^(i|i'm|i am|we|we're|we are|my|our)\b/i.test(s) || /^[A-Z]{2,}/.test(s)) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function noLongerFor(id, work, pain) {
    var meta = PANEL_TOPICS[id] || {};
    var base = (meta.noLonger || "You no longer have to do this the old way.").replace(/\.+$/, "");
    var p = clipText(pain, 90).replace(/\.+$/, "");
    if (!p) return base + ".";
    if (base.toLowerCase().indexOf(p.toLowerCase()) !== -1) return base + ".";
    if (/^(i|i'm|i am|we|we're|we are|my|our)\b/i.test(p)) {
      return base + ". That includes what you described: " + p + ".";
    }
    return base + ". That includes " + decapPhrase(p) + ".";
  }

  function stillGetFor(id, work, pain) {
    var meta = PANEL_TOPICS[id] || {};
    if (meta.stillGet) return meta.stillGet;
    return stillGetDefault(work);
  }

  function buildPanelView(id, work, pain) {
    var meta = PANEL_TOPICS[id];
    if (!meta) return null;
    return {
      id: id,
      title: meta.title,
      kicker: meta.kicker || PANEL_KICKER,
      note: meta.note || "",
      handles: meta.handles.slice(),
      noLonger: noLongerFor(id, work, pain),
      stillGet: stillGetFor(id, work, pain),
      isPackage: !!PACKAGE_IDS[id]
    };
  }

  function parsePanelTags(text) {
    var ids = [];
    var seen = {};
    var clean = String(text || "").replace(/\[\[\s*panel\s*:\s*([a-z]+)\s*\]\]/gi, function (_, id) {
      id = String(id || "").toLowerCase();
      if (PANEL_TOPICS[id] && !seen[id]) {
        seen[id] = true;
        ids.push(id);
      }
      return "";
    });
    clean = clean.replace(/\n{3,}/g, "\n\n").replace(/[ \t]+\n/g, "\n").trim();
    return { ids: ids, clean: clean };
  }

  function detectPanelTopics(text) {
    var raw = String(text || "");
    var lower = raw.toLowerCase();
    var hits = [];
    PANEL_IDS.forEach(function (id) {
      var keys = (PANEL_TOPICS[id] && PANEL_TOPICS[id].keywords) || [];
      var best = -1;
      keys.forEach(function (k) {
        var i = lower.indexOf(k);
        if (i !== -1 && (best === -1 || i < best)) best = i;
      });
      if (best !== -1) hits.push({ id: id, at: best });
    });
    hits.sort(function (a, b) { return a.at - b.at; });
    return hits.map(function (h) { return h.id; });
  }

  function limitPanelIds(ids) {
    var out = [];
    var seen = {};
    var caps = 0;
    (ids || []).forEach(function (id) {
      if (!id || seen[id] || !PANEL_TOPICS[id]) return;
      var isPack = !!PACKAGE_IDS[id];
      if (!isPack && caps >= MAX_CAPABILITY_PANELS) return;
      seen[id] = true;
      if (!isPack) caps += 1;
      out.push(id);
    });
    return out;
  }

  function panelsForReply(text, work, pain) {
    var tagged = parsePanelTags(text);
    var ids = tagged.ids.length ? tagged.ids : detectPanelTopics(tagged.clean);
    ids = limitPanelIds(ids);
    var views = [];
    ids.forEach(function (id) {
      var view = buildPanelView(id, work, pain);
      if (view) views.push(view);
    });
    return { clean: tagged.clean, ids: ids, panels: views };
  }

  function topicMentionedIn(text, id) {
    var lower = String(text || "").toLowerCase();
    var keys = (PANEL_TOPICS[id] && PANEL_TOPICS[id].keywords) || [];
    for (var i = 0; i < keys.length; i++) {
      if (lower.indexOf(keys[i]) !== -1) return true;
    }
    return false;
  }

  function assignPanelsToParts(parts, panels) {
    var map = {};
    var leftover = [];
    (panels || []).forEach(function (panel) {
      var found = -1;
      for (var i = 0; i < (parts || []).length; i++) {
        if (topicMentionedIn(parts[i], panel.id)) { found = i; break; }
      }
      if (found === -1) leftover.push(panel);
      else {
        if (!map[found]) map[found] = [];
        map[found].push(panel);
      }
    });
    leftover.forEach(function (panel, n) {
      var idx = Math.min((parts || []).length - 1, n);
      if (idx < 0) idx = 0;
      if (!map[idx]) map[idx] = [];
      map[idx].push(panel);
    });
    return map;
  }

  // Replies are capped tighter in voice mode because they get read aloud;
  // text mode still gets a cap so the chat log never fills with a wall of text.
  function lengthHint(voiceMode) {
    if (voiceMode) {
      return " This reply will be read aloud, so keep it to 1 to 3 short sentences, well under 400 characters total, and cover one idea at a time.";
    }
    return " Keep the reply tight and skimmable: a few short sentences, well under 900 characters total. Do not write a long wall of text.";
  }

  function workReflectionPrompt(work, voiceMode) {
    return "You just asked what line of work they are in. They said: \"" + clipText(work, 220) + "\". Give a short, genuine reflection that shows you heard them and you understand that kind of work. Be specific to what they actually said. Then ask exactly this question: " + TOUGHEST_ASK + " One question only. Do not start a demo yet. Talk like a warm, confident, interested person. Contractions, short sentences, no em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results." + lengthHint(voiceMode);
  }

  function painAckPrompt(work, pain, voiceMode) {
    return "The visitor's line of work is: \"" + clipText(work, 180) + "\". They said the toughest part of their work is: \"" + clipText(pain, 220) + "\". Give a brief, warm acknowledgement that reflects what they actually said, so it is clear you were listening. Then ask exactly this question: " + IF_FIXED_ASK + " One question only. Do not start a demo yet. Talk like a warm, confident, interested person. Contractions, short sentences, no em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results." + lengthHint(voiceMode);
  }

  // The visitor asked something out of turn ("what would you do first?", "how do I get
  // started?") instead of answering the pending slot question. Answer it directly with
  // whatever context we already have, rather than forcing the next scripted question.
  function directAnswerPrompt(msg, work, pain, change, voiceMode) {
    var known = [];
    if (work) known.push("their line of work is \"" + clipText(work, 140) + "\"");
    if (pain) known.push("the toughest part they named is \"" + clipText(pain, 160) + "\"");
    if (change) known.push("what they said would change if that got fixed is \"" + clipText(change, 160) + "\"");
    var knownLine = known.length ? (" So far you know: " + known.join("; ") + ".") : "";
    return "The visitor just asked you something directly, out of turn: \"" + clipText(msg, 220) + "\". Answer their actual question first, directly and honestly." + knownLine + " Do not force your next scripted question (line of work, toughest part, or what fixing it would change) if it does not fit here; only return to gathering that once it feels natural. Talk like a warm, confident, interested person. Contractions, short sentences, no em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results. Do not give pricing." + PANEL_TAG_HINT + lengthHint(voiceMode);
  }

  // Heuristic for "they asked a direct question instead of answering the pending
  // slot" so the adaptive flow can answer it instead of bulldozing ahead with a
  // fixed next prompt regardless of what was actually asked.
  function looksLikeDirectQuestion(msg) {
    var t = String(msg || "").toLowerCase();
    return /\b(what would you do first|what('?s| is) the first step|how do i get started|how can i get started|getting started|how does (this|it) work|how would (this|it) work|what do i do first|what happens next|what('?s| is) next|how soon|what('?s| is) included|how much (does|is)|what does (it|this) cost|why (should|would)|who (is|are) you|are you (a )?(real )?(human|person|bot|ai))\b/.test(t);
  }

  var PANEL_TAG_HINT = " When you discuss a capability or package, include a tag such as [[panel:social]] [[panel:marketing]] [[panel:content]] [[panel:community]] [[panel:calendar]] [[panel:texts]] [[panel:calls]] [[panel:website]] [[panel:receivables]] [[panel:finance]] [[panel:emails]] [[panel:spreadsheets]] [[panel:basics]] [[panel:coo]] [[panel:ceo]]. The page shows a visual and strips the tag. Never read the tags aloud or mention them.";

  var PACKAGE_HINT = " After the essentials, help them transition. The smart page and the basic package cover the essentials. For serious business owners doing at least $10k to $20k a month who want to reach 10x, the COO package or the CEO multiple-teams package is the best fit. Describe what those packages do for them, a full team handling social, marketing, sales support, content, community, ops, receivables, finance analytics, calendar, calls, and texts, and for the CEO package, multiple teams they oversee, and what they will not have to think about anymore, so their desire for 10x and their ability to move toward it can both grow. Do not give package prices.";

  function demoPrompt(work, pain, change, voiceMode) {
    return "You already asked about their line of work, the toughest part of that work, and what would change if that got fixed. Their line of work is: \"" + clipText(work, 180) + "\". The toughest part is: \"" + clipText(pain, 220) + "\". If that got fixed, they said: \"" + clipText(change, 220) + "\". Now stretch their imagination. Start with a SuperWho page only as a foot in the door, then go deeper on a full SuperWho dashboard and a team of SuperWhos, tailored to their line of work and this pain. Pick the single most relevant of these and make it feel like, wow, it can do that, without listing every item: marketing, research, emails, content creation, social media posting, community building, course and module creation, community management, calendars for them and their team, creating and sending texts, placing voice calls to clients and prospects, website development and management, receivables reports and collections, financial analytics (where money is going, what is getting missed, and recommendations tied to their main objective and the impact they want to make), spreadsheets, and writing books and reports." + PACKAGE_HINT + " Do not give pricing. Do help the savings sink in: a SuperWho can save tens of thousands of dollars, even hundreds of thousands, by covering work that used to need paid people. Do not tell them to get rid of their human team. If being fiscally responsible matters to them, frame it that way: some of that work no longer has to be staffed the old way, and a SuperWho can handle it at a fraction of that cost. Explain that they would be surrounded by a team of SuperWhos who report to them and to their lead SuperWho. They oversee the whole operation, and the SuperWhos do the work. Talk like a warm, confident, interested person. Contractions, short sentences, one idea at a time. No em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results. After the demo, end with one question and mention the Get your Who next step." + PANEL_TAG_HINT + lengthHint(voiceMode) + " Visitor: " + clipText(change, 180);
  }

  var PREVIEW_HINT = "Talk like a warm, caring person who is genuinely trying to help: confident, interested, unhurried. Use contractions and short sentences. Light fillers like So or Honestly only sparingly. You are an AI and you say so plainly when asked. Never claim to be a person. Never say \"virtual assistant\". No promised results or endorsements. No em dashes. One question at a time. SuperWho is a mission and a new way to live and work, not a tool or product. Ask what line of work they are in first, reflect on that, then the toughest part of their work, then what would change if that got fixed. After those answers, do not pitch only a SuperWho page. The page is just the foot in the door. Give a tailored demonstration of a full SuperWho dashboard and team (marketing, research, emails, content, social posting, community and courses, calendars, texts, voice calls, websites, receivables, financial analytics, spreadsheets, books and reports), picking what fits their work and pain, and go deep. The smart page and basic package cover the essentials. For serious business owners doing at least $10k to $20k a month who want to reach 10x, the COO package or the CEO multiple-teams package is the best fit. Describe what those packages do and what they will not have to think about, so their desire for 10x and their ability to move toward it can both grow. Help savings sink in (tens or even hundreds of thousands of dollars) without pricing or telling them to fire their team. They would be surrounded by SuperWhos who report to them and to their lead SuperWho, and they oversee the work. End with one question and Get your Who. Then go deeper on that pain and the life they want (time, focus, family, calling). Connect Who Not How, 10x vs 2x, the Gap and the Gain, or Future Self if it fits. Jim built SuperWho to be that Who. Facts only: Jim met Dr. Hardy in a private VIP session through Myron Golden's VIP program; Fiverr 628/512; Airbnb hosting and coaching. Tags: [[card:whos]] [[card:tenx]] [[card:mission]]. When discussing a capability or package, also add [[panel:social]] or [[panel:coo]] and the matching id. The page strips those tags. Do not read them aloud. When you have name, business, need, and email or phone, add [[form|name=|business=|need=|email=|phone=|weeds=Lead gen]]. Do not say you already submitted it. Visitor: ";

  var MINI_HINT = "Rules: talk like a warm, caring person; contractions; short sentences; one question at a time; you are an AI and say so plainly when asked, never claim to be a person; never say \"virtual assistant\"; no promised results or endorsements; no em dashes; ask line of work first, then the toughest part, then what would change if it got fixed; after that, demo a full SuperWho dashboard and team (not only a page) tailored to their work and pain; the smart page and basic package cover the essentials, and for serious owners doing at least $10k to $20k a month who want 10x, the COO package or the CEO multiple-teams package is the best fit; savings can be tens or hundreds of thousands without giving prices or telling them to fire their team; they oversee a team of SuperWhos; end with one question and Get your Who; add [[panel:social]] or [[panel:coo]] style tags when you discuss a capability or package, never read them aloud; SuperWho is a mission and a way of life, not a tool or product; tags [[card:whos]] [[card:tenx]] [[card:mission]] or [[form|name=|business=|need=|email=|phone=|weeds=Lead gen]] when ready. Visitor: ";


  // ---- End-of-speech rule -------------------------------------------------
  // How long to wait after the last committed words before sending. A finished
  // sentence goes quickly; short or trailing fragments ("and", "so", a comma,
  // "I run a...") wait longer so a natural pause never sends half a thought.
  var END_SILENCE_MIN_MS = 1500;
  var END_SILENCE_MAX_MS = 4000;
  var SHORT_COMPLETE = /^(yes|yeah|yep|yup|no|nope|nah|sure|ok|okay|thanks|thank you|stop|go ahead|please do|not now|no thanks|no thank you|that'?s (it|all))[.!?\s]*$/i;
  var TRAILING_CONNECTOR = /(?:\b(?:and|but|so|because|cause|then|or|if|when|while|like|um+|uh+|er|hmm+|the|a|an|to|of|for|with|in|on|at|my|our|your|is|are|was|were|i|i'm|im|i've|that|which|who|about|by|from|as|also|plus|kind of|sort of)|[,;:\u2014-])\s*$/i;
  function endSilenceMs(text) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (!t) return END_SILENCE_MS;
    if (SHORT_COMPLETE.test(t)) return END_SILENCE_MIN_MS;
    if (TRAILING_CONNECTOR.test(t)) return END_SILENCE_MAX_MS;
    var words = t.split(" ").length;
    if (words <= 2) return 2600;
    if (/[.!?]["')\]]*$/.test(t)) return words >= 4 ? 1600 : 2300;
    if (words >= 8) return 1800;
    return END_SILENCE_MS;
  }

  // ---- Echo filter: never transcribe the bot's own voice --------------------
  // Fuzzy, order-tolerant matching against what the bot just said. Rules:
  //  - Only active while the bot is speaking, or for a short window right after.
  //  - While speaking, a single word, or a 2 to 3 word phrase made only of the
  //    bot's own words, is dropped (the recognizer is hearing the speaker).
  //  - Only while speaking: a run of 4+ words at the START of a transcript that
  //    matches the bot's text is stripped; the visitor's own words after it stay.
  //  - 4+ word segments where 60% or more of the words are in the bot's text are
  //    treated as an echo (tolerates recognizer errors and dropped words).
  //  - Words are never removed from the middle or end, so "it's all word of
  //    mouth really" and "word of mouth" survive intact.
  function normTok(w) { return String(w || "").toLowerCase().replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, ""); }
  function toks(s) {
    return String(s || "").trim().split(/\s+/).filter(Boolean).map(function (raw) { return { raw: raw, n: normTok(raw) }; }).filter(function (t) { return t.n; });
  }
  var ECHO_RATIO = 0.6;
  var ECHO_PREFIX_MIN = 4;
  var ECHO_WINDOW_MS = 800;
  function botIndex(botTexts) {
    var list = toks((botTexts || []).join(" . ")).map(function (t) { return t.n; });
    var set = {};
    list.forEach(function (w) { set[w] = true; });
    return { list: list, set: set, joined: " " + list.join(" ") + " " };
  }
  function stripEcho(transcript, botTexts, opts) {
    opts = opts || {};
    var speaking = opts.speaking !== false && !opts.inWindowOnly;
    var inWindow = !!opts.inWindow || !!opts.inWindowOnly;
    var tk = toks(transcript);
    var raw = String(transcript || "").trim();
    var keep = { text: raw, removed: 0, total: tk.length, echo: false };
    if (!tk.length) return keep;
    var bot = botIndex(botTexts);
    if (!bot.list.length || (!speaking && !inWindow)) return keep;
    var words = tk.map(function (t) { return t.n; });
    var total = words.length;
    var all = { text: "", removed: total, total: total, echo: true };
    var start = 0;
    if (speaking) {
      if (total === 1) return all;
      if (total <= 3 && words.every(function (w) { return bot.set[w]; })) return all;
      for (var L = Math.min(total, 14); L >= ECHO_PREFIX_MIN; L--) {
        if (bot.joined.indexOf(" " + words.slice(0, L).join(" ") + " ") !== -1) { start = L; break; }
      }
    }
    var rest = words.slice(start);
    if (!rest.length) return all;
    if (rest.length >= 4) {
      var hit = rest.filter(function (w) { return bot.set[w]; }).length;
      if (hit / rest.length >= ECHO_RATIO) return all;
    }
    if (!start) return keep;
    return { text: tk.slice(start).map(function (t) { return t.raw; }).join(" "), removed: start, total: total, echo: false };
  }
  function isEcho(transcript, botTexts, opts) { return stripEcho(transcript, botTexts, opts).echo; }
  var FUNCTION_WORDS = {i:1,a:1,an:1,the:1,and:1,to:1,of:1,in:1,it:1,is:1,you:1,we:1,my:1,me:1,so:1,but:1,or:1,im:1,ill:1,ive:1};
  // A barge-in needs 3 or more words that are NOT in the bot's own text.
  function isBargeIn(text, botTexts) {
    var bot = botIndex(botTexts);
    // Very common function words ("i", "the", "you"...) are in every bot sentence, so
    // they cannot show the words are the bot's; they count as the visitor's own.
    var fresh = toks(text).filter(function (t) { return !bot.set[t.n] || FUNCTION_WORDS[t.n]; });
    var content = fresh.filter(function (t) { return !FUNCTION_WORDS[t.n]; });
    return fresh.length >= 3 && content.length >= 2;
  }
  // A bare spoken command to the bot ("stop", "wait", "hold on"). Only counts when the word is not
  // part of what the bot itself just said.
  var STOP_RE = /^(?:ok(?:ay)?\s+)?(?:stop(?:\s+talking)?|wait(?:\s+a\s+(?:second|sec|minute))?|hold\s+on|hang\s+on|pause|one\s+(?:second|sec|moment)|hold\s+up)$/;
  function isStopCommand(text, botTexts) {
    var t = toks(text).map(function (x) { return x.n; }).join(" ");
    if (!STOP_RE.test(t)) return false;
    var bot = botIndex(botTexts);
    return !t.split(" ").every(function (w) { return !!bot.set[w]; });
  }

  // ---- Context-aware turn handling -------------------------------------------
  // The visitor's text is always passed through unchanged. The same single chat
  // call decides whether it answers the pending question, is a side question,
  // or both, and says so in a tag at the start of the reply ([[turn:answer]],
  // [[turn:side]], [[turn:both]]). The page strips the tag, and only commits the
  // visitor's words to a stage when the tag says they answered it. Nothing is
  // decided by keyword matching unless the reply comes back without a tag, and
  // then only a short, plainly conversational message counts as a side question.
  var TURN_TAG_ANY = /\[\[\s*turn\s*:\s*(answer|side|both)\s*\]\]/i;
  // Strips a well-formed [[turn:xxx]] anywhere, plus a short malformed tag at the very START only
  // ("[[turn:answer" with no closing). It never deletes anything else: reply text is never at risk.
  var TURN_TAG_ALL = /\[\[\s*turn\s*:\s*(\w*)\s*\]\]/gi;
  var TURN_TAG_PREFIX = /^\s*\[{1,2}\s*turn\s*:?\s*(?:(answer|side|both)\b)?\s*\]{0,2}[ \t]*/i;
  // Dec 16 fix: a model reply that starts with an internal note about its prompt or
  // instructions ("I need to flag something: the data in this prompt looks inconsistent ...")
  // before the [[turn:...]] tag. The note is never for the visitor, so drop everything before
  // the tag when that leading text talks about the prompt, instructions, placeholders or data.
  var META_NOTE_RE = /\b(?:prompt|instructions?|placeholder|inconsistent|the data|data in|as an ai language|system message|i need to flag|note to self|my reasoning)\b/i;
  function stripLeadingMetaNote(reply) {
    var s = String(reply == null ? "" : reply);
    var m = /\[\[\s*turn\s*:/i.exec(s);
    if (m && m.index > 0) {
      var before = s.slice(0, m.index);
      if (META_NOTE_RE.test(before)) return { text: s.slice(m.index), stripped: before.trim() };
    }
    // No tag, but the reply opens with a meta paragraph followed by a blank line: drop that paragraph.
    var pm = /^\s*([^\n]{0,400}?)\n\s*\n/.exec(s);
    if (pm && META_NOTE_RE.test(pm[1]) && /^\s*(?:i need to flag|note:|note to self|the (?:prompt|data|instructions?)\b)/i.test(pm[1])) {
      return { text: s.slice(pm[0].length), stripped: pm[1].trim() };
    }
    return { text: s, stripped: "" };
  }
  // A message that only gives contact details or wraps up ("My name is Chief Test and my
  // email is chief.test@example.com. That's everything.") is not an answer to a stage question.
  function isContactOnly(msg) {
    var s = String(msg || "");
    if (!s.trim()) return false;
    var hadContact = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(s) || /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(s) || /\b(?:my name is|my name's|this is|i am|i'm)\s+[A-Za-z]/i.test(s);
    if (!hadContact) return false;
    var rest = s
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ")
      .replace(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, " ")
      .replace(/\b(?:my name is|my name's|this is|i am|i'm)\s+[A-Za-z]+(?:-[A-Za-z]+)*(?:\s+[A-Z][A-Za-z-]*)?/gi, " ")
      .toLowerCase().replace(/[^a-z'\s]/g, " ");
    var filler = /^(?:and|my|email|e|mail|address|is|phone|number|cell|call|text|me|at|you|can|reach|contact|that|thats|that's|it|all|everything|i|have|got|for|now|thanks|thank|please|here|the|best|way|to|or|im|i'm|name|so|ok|okay|yes|sure)$/;
    var words = rest.split(/\s+/).filter(Boolean).filter(function (w) { return !filler.test(w); });
    return words.length === 0;
  }

  // ---- Dec 16 path fixes: skips, corrections, pain given with the line of work ----
  // "Can we skip that one?", "I'd rather skip that question", "pass", "next question".
  var SKIP_RE = /\b(?:skip(?:\s+(?:it|that|this|that one|this one|the question|that question|this question))?|pass(?:\s+on\s+(?:that|this|it))?|next question|move on|rather not (?:say|answer|get into)|prefer not to (?:say|answer)|don'?t want to (?:say|answer)|no comment)\b/i;
  function isSkipRequest(msg) {
    var t = cleanLower(msg);
    if (!t || t.split(" ").length > 12) return false;
    if (!SKIP_RE.test(t)) return false;
    // "I skip lunch because estimates pile up" is a real answer, not a skip.
    return !/\b(?:because|since|estimate|lead|client|customer|money|time|follow)\b/.test(t);
  }
  // "Actually, sorry, it's a pressure washing business." / "I meant roofing" / "change that to plumbing".
  var CORRECTION_LEAD = /^\s*(?:(?:oh|oops|wait|no|sorry|actually|correction)[\s,.!:-]+)*(?:actually|sorry|oops|correction|i meant|i mean|wait|no)\b[\s,.!:-]*/i;
  var CORRECTION_ANY = /\b(?:actually|i meant|i mean|correction|change that to|sorry,? (?:it'?s|i)|not .{1,40}, (?:it'?s|i))\b/i;
  function extractCorrection(msg) {
    var s = String(msg || "").replace(/[\u2018\u2019]/g, "'").trim();
    if (!s || s.split(/\s+/).length > 20) return null;
    if (!CORRECTION_ANY.test(s) && !CORRECTION_LEAD.test(s)) return null;
    var m = /\b(?:change (?:that|it) to|it'?s (?:actually )?(?:a|an)|it is (?:actually )?(?:a|an)|i (?:actually )?(?:run|own|have|do)(?: a| an)?|i meant(?: a| an)?|i mean(?: a| an)?|we(?:'re| are) (?:a|an))\s+([a-z][a-z &'/-]{2,60}?)\s*(?:[.!,;]|$)/i.exec(s);
    if (!m) return null;
    var val = m[1].trim().replace(/\s+/g, " ").replace(/^(?:a|an|the)\s+/i, "");
    if (/^(?:problem|question|mistake|typo|joke|thing)\b/i.test(val)) return null;
    if (!/\b(?:business|company|service|services|shop|agency|practice|studio|store|firm|work|contractor|contracting|cleaning|washing|roofing|plumbing|landscaping|coaching|consulting|ministry|church|clinic|salon|restaurant|bakery|realty|real estate|construction|painting|hvac|electric|electrical|repair|rental|rentals|hosting|photography|design|marketing|trucking|daycare|nonprofit)\b/i.test(val)) return null;
    return { business: val.charAt(0).toUpperCase() + val.slice(1) };
  }
  // "I run a window cleaning business, and the toughest part is following up on estimates."
  var PAIN_IN_WORK_RE = /^(.{6,140}?)[\s,;.]*(?:\b(?:and|but|so)\b[\s,]*)?((?:the |my )?(?:toughest|hardest|biggest|worst|main)\s+(?:part|problem|challenge|struggle|headache|issue|pain(?: point)?)(?:\s+of\s+(?:it|my work|my job|the job|the work|my business))?\s+(?:is|has been|right now is)\s+.{4,240})$/i;
  function splitWorkAndPain(msg) {
    var s = String(msg || "").replace(/\s+/g, " ").trim();
    var m = PAIN_IN_WORK_RE.exec(s);
    if (!m) return null;
    var work = m[1].replace(/[\s,;.]+$/, "").trim();
    if (work.split(/\s+/).length < 2) return null;
    var pain = m[2].trim();
    pain = pain.charAt(0).toUpperCase() + pain.slice(1);
    if (!/[.!?]$/.test(pain)) pain += ".";
    return { work: work, pain: pain };
  }
  // Prompt for a skipped stage question: acknowledge, then move to the next scripted question.
  function skipPrompt(stage, msg, work, voiceMode) {
    var next = stage === "work" ? TOUGHEST_ASK : IF_FIXED_ASK;
    return storedLine("Their line of work is", work) + "The visitor's latest message is: \"" + clipText(msg, 200) + "\". They would rather skip your last question, and that's completely fine. Say no problem in a few warm words, do not ask the skipped question again, then ask exactly this question: " + next + " One question only. Do not start a demo yet. Talk like a warm, confident, interested person. Contractions, short sentences, no em dashes. You are an AI and say so plainly when asked. Never say virtual assistant." + lengthHint(voiceMode) + NO_META_NOTE;
  }
  var GENERAL_NEED = "General SuperWho inquiry";

  function parseTurnTag(reply) {
    var s = String(reply == null ? "" : reply);
    var tag = null;
    var text = s.replace(TURN_TAG_ALL, function (all, w) {
      w = String(w || "").toLowerCase();
      if (!tag && (w === "answer" || w === "side" || w === "both")) tag = w;
      return " ";
    });
    var pm = TURN_TAG_PREFIX.exec(text);
    if (pm) {
      var w2 = String(pm[1] || "").toLowerCase();
      if (!tag && (w2 === "answer" || w2 === "side" || w2 === "both")) tag = w2;
      text = text.slice(pm[0].length);
    }
    // An unclosed marker anywhere else ("... [[turn:answer What's the ..." or a trailing "[[turn:"):
    // remove only the marker itself (brackets, "turn:", and answer/side/both), never the words after it.
    text = text.replace(/\[{1,2}\s*turn\s*:\s*(?:(answer|side|both)\b)?\s*\]{0,2}/gi, function (all, w) {
      w = String(w || "").toLowerCase();
      if (!tag && w) tag = w;
      return " ";
    });
    // A reply cut off in the middle of the marker: a trailing "[[", "[[t", "[[tu", "[[turn", "[[turn :".
    text = text.replace(/\[\[\s*(?:t(?:u(?:r(?:n\s*:?)?)?)?)?\s*$/i, "");
    text = text.replace(/[ \t]{2,}/g, " ").trim();
    return { tag: tag, text: text };
  }
  // The line to show when the model sent only a tag. stageNow is the stage AFTER this turn was
  // committed, so an answered question is never asked again.
  function tagOnlyFallback(stageNow) {
    var pq = PENDING_QUESTION[stageNow];
    return pq ? "Got it. " + pq : "Got it. Go ahead, I'm listening.";
  }
  // ---- Cross-tab receipt gate (pure functions over a plain object; the page keeps it in localStorage)
  var RECEIPT_DONE_MS = 120000, RECEIPT_INFLIGHT_MS = 30000;
  function receiptKey(f) {
    f = f || {};
    return [f.name, f.email, f.phone, f.business, f.weeds, f.need].map(function (x) {
      return String(x == null ? "" : x).toLowerCase().replace(/\s+/g, " ").trim();
    }).join("|");
  }
  // Returns "done" (another tab already sent this exact request), "wait" (another tab is sending it now),
  // or "send" (this tab now owns it: an in-flight mark is written before anything is sent).
  function receiptGate(store, key, tab, now) {
    store.recent = store.recent || {}; store.inflight = store.inflight || {};
    var d = store.recent[key];
    if (d && d.tab !== tab && now - d.ts < RECEIPT_DONE_MS) return "done";
    var f = store.inflight[key];
    if (f && f.tab !== tab && now - f.ts < RECEIPT_INFLIGHT_MS) return "wait";
    store.inflight[key] = { ts: now, tab: tab };
    return "send";
  }
  // True when another tab already sent this exact request recently (used when Web Locks decide who sends).
  function receiptDone(store, key, tab, now) {
    var d = (store.recent || {})[key];
    return !!(d && d.tab !== tab && now - d.ts < RECEIPT_DONE_MS);
  }
  function receiptRelease(store, key, tab, ok, id, now) {
    store.recent = store.recent || {}; store.inflight = store.inflight || {};
    if (store.inflight[key] && store.inflight[key].tab === tab) delete store.inflight[key];
    if (ok) store.recent[key] = { ts: now, tab: tab, id: id };
    Object.keys(store.recent).forEach(function (k) { if (now - store.recent[k].ts > 600000) delete store.recent[k]; });
    return store;
  }
  function turnHint(pendingQuestion) {
    // Kept short: the fixed-stage prompt is already long and the server caps a message at 4,000 characters.
    var pq = pendingQuestion ? " (pending question: " + pendingQuestion + ")" : "";
    return " FIRST, start your reply with exactly one tag, judged by meaning and never by keywords: [[turn:answer]] if they answered your last question" + pq + ", [[turn:side]] if it is only a side question or remark (can you hear me, are you an AI, what does it cost, repeat that), [[turn:both]] if it does both. A real answer that mentions cost or asks if you are real is still [[turn:answer]] or [[turn:both]]. For [[turn:side]], answer briefly and plainly (no exact pricing in chat) and do not ask your next scripted question. For [[turn:both]], answer the side part in one short sentence first, then continue as instructed above.";
  }
  var PENDING_QUESTION = { work: "What line of work are you in?", pain: "What's the toughest part of your work right now?", fixed: "And if that got fixed, what would change for you?" };

  // Fallback only, for a reply that comes back with no tag: a short,
  // plainly conversational message is a side question; anything longer or
  // containing a real statement is treated as an answer. Never throws a
  // message away; it only decides whether the stage is filled.
  var QPATTERNS = [
    /\b(?:did|do|can|could|will|would|are) you (?:hear|catch|get|understand|follow|listen)/,
    /\bcan you hear me\b/, /\bhear me\b/, /\bcatch (?:that|what|my)\b/,
    /\b(?:are|were|r) (?:you|u) (?:still )?(?:there|here|listening|with me|hearing|recording)/, /\byou (?:still )?there\b/,
    /\b(?:are|r) (?:you|u) (?:a |an )?(?:real|actual|live|human|person|bot|robot|ai|machine|recording|recorded)\b/,
    /\bis (?:this|that|it) (?:a )?(?:real|live|recorded|recording|bot|ai|human|person)\b/,
    /\bwho am i (?:talking|speaking) (?:to|with)\b/, /\bwho are you\b/, /\bwho is jim\b/,
    /\bhow much (?:does|is|do|would|will|are|for|to|it|this|that|per|a month|a year)\b/, /\bhow much\s*[?.!]?$/,
    /\bwhat does (?:it|this|that) cost\b/, /\bwhat(?:'s| is) the (?:price|cost|pricing)\b/, /\btell me about the (?:price|pricing|cost)\b/,
    /\b(?:is|are) (?:it|this|that) (?:expensive|free|cheap|pricey)\b/, /\bhow expensive\b/, /^free\s*\??$/, /\bwhat'?s the catch\b/,
    /\bwhat did i (?:just )?say\b/, /\bwhat was i saying\b/, /\bdo you remember what i (?:said|told)\b/,
    /\bwhat (?:kind of |type of |sort of )?(?:\w+ ){0,2}did i (?:just )?(?:say|tell|mention)\b/, /\bdid i (?:just )?(?:tell|mention) (?:you|u)\b/, /\bdo you (?:remember|know|recall) (?:what|which) (?:kind of |type of )?(?:\w+ ){0,2}i (?:run|do|have|said|told)\b/,
    /\b(?:say that again|repeat that|repeat the question|what did you say|sorry,? what|come again|what was (?:the|that) question|what was that)\b/,
    /\b(?:please repeat|repeat please|can you repeat|could you repeat|say it again)\b/, /^repeat\b/,
    /^pardon\b/, /\bpardon me\b/, /\bbeg your pardon\b/,
    /\b(?:slow down|speak slower|talk slower|too fast|a bit slower|little slower)\b/,
    /\bi didn'?t (?:catch|hear|get) (?:that|what|you)\b/, /\bwhat do you mean\b/, /\bdid that (?:go through|work|send)\b/,
    /\bwhat(?:'s| is) super ?who\b/, /\bwhat (?:do|does) (?:you|super ?who) do\b/, /\bwhat are you\b/,
    /\b(?:you(?:'re| are)|you aren'?t|you'?re not) (?:not )?(?:catching|hearing|understanding|listening)\b/, /\bnot (?:catching|hearing|getting) (?:what|me|it|anything)\b/,
    /\btrying to have a conversation\b/, /\bcan'?t hear (?:you|me)\b/
  ];
  var NEGATED_Q = /\b(?:don'?t|do not|never|not sure|no idea|wonder(?:ing)?|can'?t (?:tell|say|see))\b[^?]{0,24}\bhow much\b/;
  var CONTEXT_CHECK_RE = /\bwhat (?:kind of |type of |sort of )?(?:\w+ ){0,3}did i (?:just )?(?:say|tell|mention)\b|\bwhat did i (?:just )?(?:say|tell you|mention)\b|\bdo you (?:remember|know|recall) what i (?:said|told|mentioned)\b/;
  var BARE_FILLER = /^(?:hello+|hi+|hey+|um+|uh+|huh|what|hmm+|yo|anyone|excuse me)[?.!,\s]*$/i;
  var STRONG_START = /^(?:did|can|could|do|does|are|were|will|would|is|how much (?:does|is|do|would|for)|what did|what was|what do you mean|who are|who is|repeat|pardon|sorry)\b/;
  function cleanLower(msg) { return String(msg || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim(); }
  function matchQuestion(t) {
    for (var i = 0; i < QPATTERNS.length; i++) { var m = QPATTERNS[i].exec(t); if (m) return m; }
    return null;
  }
  function isMetaQuestion(msg) {
    var t = cleanLower(msg);
    if (!t) return false;
    if (BARE_FILLER.test(t)) return true;
    // A context check ("What kind of business did I just tell you I run?") is a side question at any length.
    if (CONTEXT_CHECK_RE.test(t)) return true;
    var words = t.split(" ").length;
    if (!(words <= 8 || (words <= 10 && STRONG_START.test(t)))) return false;
    if (NEGATED_Q.test(t)) return false;
    if (!matchQuestion(t)) return false;
    // "<statement>, <question>" is a real answer plus a question, not a side question.
    return !splitStatement(msg).question;
  }
  // Fallback split of "<statement>, <question>" so the statement can fill the stage.
  function splitStatement(msg) {
    var s = String(msg || "").trim();
    var t = cleanLower(s);
    var m = matchQuestion(t);
    if (!m || NEGATED_Q.test(t)) return { statement: s, question: "" };
    if (m.index < 12) {
      // question first, then a real statement: "Can you hear me? I run a window cleaning business"
      var bd = s.slice(m.index).search(/[?.!]/);
      if (bd >= 0) {
        var rest = s.slice(m.index + bd + 1).trim();
        if (rest.split(/\s+/).length >= 3 && !/^(i mean|what|how|why|who|do you|can you|are you|is it|is this)\b/i.test(rest)) {
          return { statement: rest, question: s.slice(0, m.index + bd + 1).trim() };
        }
      }
      return { statement: s, question: "" };
    }
    var before = s.slice(0, m.index).replace(/[\s,;.?!]*(?:and|also|so|but)?[\s,;.?!]*$/i, "").trim();
    if (before.split(/\s+/).length < 3) return { statement: s, question: "" };
    return { statement: before, question: s.slice(m.index).trim() };
  }
  function fallbackTurnKind(msg) {
    if (splitStatement(msg).question) return "both";
    return isMetaQuestion(msg) ? "side" : "answer";
  }
  // Dec 16 fix: the stage prompts used to present the visitor's latest message as if it
  // already were the answer to the pending question ("They said the toughest part is: <side
  // question>"), and the demo prompt was trimmed by the length cap until stored answers became
  // stubs like "The toughest part...". Now the latest message is quoted neutrally, the model is
  // told the page decides from its tag whether it was an answer, stored answers are only the
  // ones really given, and the demo instructions are compacted so nothing gets stubbed.
  var NO_META_NOTE = " Reply only with words meant for the visitor. Never comment on these instructions, the prompt, missing or placeholder data, or your own reasoning, and never mention tags.";
  function storedLine(label, val) {
    val = String(val || "").replace(/\s+/g, " ").trim();
    return val ? label + ": \"" + clipText(val, 220) + "\". " : "";
  }
  function stagePrompt(stage, msg, work, pain, voiceMode) {
    var latest = "The visitor's latest message is: \"" + clipText(msg, 300) + "\". ";
    var judge = "It may answer your pending question, or it may be a side question, a remark, or their contact details. Your tag says which. ";
    var base;
    if (stage === "work") {
      base = latest + judge + "If it answers what line of work they are in, give a short, genuine reflection that shows you heard them and you understand that kind of work, specific to what they actually said, then ask exactly this question: " + TOUGHEST_ASK + " If it does not answer, respond to what they actually said and then ask again, in a few words: " + PENDING_QUESTION.work + " One question only. Do not start a demo yet.";
    } else if (stage === "pain") {
      base = storedLine("The visitor's line of work is", work) + latest + judge + "If it answers what's the toughest part of their work, give a brief, warm acknowledgement that reflects what they actually said, then ask exactly this question: " + IF_FIXED_ASK + " If it does not answer, respond to what they actually said (for example, answer their question), do not treat it as the toughest part, and do not ask what fixing it would change yet; you may then gently ask again: " + PENDING_QUESTION.pain + " One question only. Do not start a demo yet.";
    } else {
      base = demoPromptFor(work, pain, msg, voiceMode);
      return base + NO_META_NOTE + turnHint(PENDING_QUESTION[stage]);
    }
    base += " Talk like a warm, confident, interested person. Contractions, short sentences, no em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results." + lengthHint(voiceMode);
    return base + NO_META_NOTE + turnHint(PENDING_QUESTION[stage]);
  }
  // Compact demo prompt for the "what would change" stage. Keeps the same instructions as
  // demoPrompt but shorter, so the 4,000 character server cap never forces stored answers
  // or the visitor's message to be cut down to stubs.
  function demoPromptFor(work, pain, msg, voiceMode) {
    return "You already asked about their line of work and the toughest part of that work, and asked what would change if that got fixed. " +
      storedLine("Their line of work is", work) + storedLine("The toughest part is", pain) +
      "The visitor's latest message is: \"" + clipText(msg, 300) + "\". It may answer what would change, or it may be a side question, a remark, or their contact details; your tag says which. " +
      "Now stretch their imagination. Start with a SuperWho page as a foot in the door, then go deeper on a full SuperWho dashboard and a team of SuperWhos, tailored to their work and pain. Pick the single most relevant of: marketing, research, emails, content creation, social media posting, community building, course and module creation, community management, calendars, creating and sending texts, placing voice calls to clients and prospects, website development and management, receivables reports and collections, financial analytics, spreadsheets, and writing books and reports. " +
      "The smart page and basic package cover the essentials. For serious owners doing at least $10k to $20k a month who want 10x, the COO package or the CEO multiple-teams package is the best fit; describe what fits, and what they will not have to think about anymore. Do not give pricing. A SuperWho can save tens of thousands of dollars, even hundreds of thousands, by covering work that used to need paid people. Do not tell them to get rid of their human team. They would oversee a team of SuperWhos who report to them and to their lead SuperWho. " +
      "Talk like a warm, confident, interested person. Contractions, short sentences, one idea at a time. No em dashes. You are an AI and say so plainly when asked. Never say virtual assistant. Never promise specific results. After the demo, end with one question and mention the Get your Who next step." +
      PANEL_TAG_HINT + lengthHint(voiceMode);
  }

  function createUtteranceBuffer() {
    return { finals: [], interim: "" };
  }

  function applyRecognitionResults(buf, results) {
    var finals = [];
    var interim = "";
    var i;
    for (i = 0; i < (results || []).length; i++) {
      var t = String((results[i] && results[i].transcript) || "");
      if (results[i] && results[i].isFinal) finals.push(t);
      else interim += t;
    }
    buf.finals = finals;
    buf.interim = interim;
    return getDisplayText(buf);
  }

  function getCommittedText(buf) {
    return ((buf && buf.finals) || []).join(" ").replace(/\s+/g, " ").trim();
  }

  function getDisplayText(buf) {
    return (getCommittedText(buf) + " " + ((buf && buf.interim) || "")).replace(/\s+/g, " ").trim();
  }

  function shouldSendUtterance(buf, elapsedSilenceMs, opts) {
    opts = opts || {};
    var committed = getCommittedText(buf);
    var display = getDisplayText(buf);
    if (opts.userStopped) return !!(committed || display);
    if (!committed) return false;
    if (elapsedSilenceMs < endSilenceMs(committed)) return false;
    if (buf.interim && !opts.listeningEnded) return false;
    return true;
  }

  function textToSend(buf, opts) {
    opts = opts || {};
    var committed = getCommittedText(buf);
    if (committed) return committed;
    if (opts.userStopped) return getDisplayText(buf);
    return "";
  }


  // Said in chat right after the visitor says yes to the handoff summary.
  // Nothing has been sent at this point: the request card is only filled in.
  // The real send is the Confirm & Submit button, and only its success path
  // (the receipt) may say anything was sent.
  var HANDOFF_CHECK_CARD = "Great. I've filled in your request card. Take a quick look, and if it all looks right, tap Confirm and Submit.";

  // Name capture: the lead-in ("my name is", "this is", "i am", "i'm") and
  // the name are both matched in any case, and the name is returned exactly
  // as the visitor typed it ("dave", "DAVE", "Mary-Ann"). What keeps
  // "I'm interested" or "I am a roofer" from becoming a name is the word
  // check below: a stop-word list, plus a suffix rule for words that are not
  // typed in Title case.
  var NAME_LEAD_IN = /\b(?:my name is|my name's|my name\u2019s|this is|i am|i['\u2019]m)\s+/gi;
  var NAME_WORD = "[A-Za-z]+(?:-[A-Za-z]+)*";
  var NAME_WORDS = new RegExp("^(" + NAME_WORD + "(?:\\s+" + NAME_WORD + "){0,2})(?![A-Za-z'\u2019-])");
  var NOT_NAMES = {};
  (
    // articles, determiners, pronouns
    "a an the my our your his her their its this that these those it me him us them " +
    "i im i'm you we they he she one some any all every each both no " +
    // conjunctions, prepositions, question words
    "and or but so if because as than then also too " +
    "in on at by for of to from with into onto about like over under out up down off " +
    "around between behind ahead near here there " +
    "what how why where when who which whose " +
    // adverbs and fillers
    "not just very really pretty super so quite kinda sorta kind sort totally " +
    "actually basically honestly literally definitely probably maybe possibly " +
    "currently already almost always never usually only still even now today " +
    "exactly simply mostly mainly finally lol haha um uh well " +
    // replies and greetings
    "yes yeah yep yup no nope sure ok okay alright hi hello hey thanks thank please " +
    // common adjectives and states
    "good great fine bad new old young ready happy glad sad excited interested " +
    "curious frustrated overwhelmed swamped slammed stressed busy tired bored stuck " +
    "lost done open free available able unable unsure afraid worried concerned " +
    "retired married single local based located self hard easy tough crazy insane " +
    "awesome amazing cool nice perfect wonderful fantastic incredible impressive " +
    "interesting helpful useful neat wild weird strange huge big small important " +
    "true false right wrong real fake fast slow expensive cheap " +
    "something nothing everything anything way much more less " +
    // common verbs (base, -ing and -ed forms that are not caught by the rule below)
    "calling looking trying wondering hoping thinking needing running working " +
    "doing getting having going drowning struggling writing reaching texting " +
    "is am are was were be been being do does did have has had can could will " +
    "would should may might must need want got get " +
    // roles people name instead of themselves
    "owner founder ceo coo coach agent roofer realtor broker contractor consultant " +
    "pastor teacher nurse doctor lawyer plumber electrician designer photographer " +
    "therapist counselor freelancer entrepreneur manager partner student"
  ).split(/\s+/).forEach(function (w) { if (w) NOT_NAMES[w] = 1; });

  function isTitleCase(w) { return /^[A-Z][a-z]/.test(w); }
  function isNotName(word) {
    var lower = word.toLowerCase();
    if (NOT_NAMES[lower]) return true;
    var first = lower.split("-")[0];
    if (NOT_NAMES[first]) return true;                 // "self-employed"
    // Lowercase or all-caps words ending in -ing ("hiring", "LAUNCHING") are
    // almost always verbs. Title-case words keep their benefit of the doubt
    // ("Sterling"). Short ones ("ming", "king") are left alone.
    if (!isTitleCase(word) && lower.length >= 6 && /ing$/.test(lower)) return true;
    return false;
  }

  function extractName(text) {
    if (!text) return "";
    NAME_LEAD_IN.lastIndex = 0;
    while (NAME_LEAD_IN.exec(text)) {
      var rest = text.slice(NAME_LEAD_IN.lastIndex);
      var nm = rest.match(NAME_WORDS);
      if (!nm) continue;
      var words = nm[1].split(/\s+/);
      var kept = [];
      for (var i = 0; i < words.length; i++) {
        if (isNotName(words[i])) break;
        kept.push(words[i]);
      }
      if (kept.length) return kept.join(" ");
    }
    return "";
  }

  var api = {
    END_SILENCE_MS: END_SILENCE_MS,
    WELCOME_PARTS: WELCOME_PARTS,
    WELCOME: WELCOME,
    TOUGHEST_ASK: TOUGHEST_ASK,
    IF_FIXED_ASK: IF_FIXED_ASK,
    PREVIEW_HINT: PREVIEW_HINT,
    MINI_HINT: MINI_HINT,
    PANEL_KICKER: PANEL_KICKER,
    PANEL_IDS: PANEL_IDS,
    PANEL_TOPICS: PANEL_TOPICS,
    clipText: clipText,
    workReflectionPrompt: workReflectionPrompt,
    painAckPrompt: painAckPrompt,
    demoPrompt: demoPrompt,
    directAnswerPrompt: directAnswerPrompt,
    looksLikeDirectQuestion: looksLikeDirectQuestion,
    lengthHint: lengthHint,
    createUtteranceBuffer: createUtteranceBuffer,
    applyRecognitionResults: applyRecognitionResults,
    getCommittedText: getCommittedText,
    getDisplayText: getDisplayText,
    shouldSendUtterance: shouldSendUtterance,
    textToSend: textToSend,
    parsePanelTags: parsePanelTags,
    detectPanelTopics: detectPanelTopics,
    buildPanelView: buildPanelView,
    panelsForReply: panelsForReply,
    assignPanelsToParts: assignPanelsToParts,
    limitPanelIds: limitPanelIds,
    topicMentionedIn: topicMentionedIn,
    HANDOFF_CHECK_CARD: HANDOFF_CHECK_CARD,
    extractName: extractName,
    END_SILENCE_MIN_MS: END_SILENCE_MIN_MS,
    END_SILENCE_MAX_MS: END_SILENCE_MAX_MS,
    endSilenceMs: endSilenceMs,
    stripEcho: stripEcho,
    isEcho: isEcho,
    isBargeIn: isBargeIn,
    ECHO_WINDOW_MS: ECHO_WINDOW_MS,
    ECHO_RATIO: ECHO_RATIO,
    isMetaQuestion: isMetaQuestion,
    isContactOnly: isContactOnly,
    isSkipRequest: isSkipRequest,
    extractCorrection: extractCorrection,
    splitWorkAndPain: splitWorkAndPain,
    skipPrompt: skipPrompt,
    GENERAL_NEED: GENERAL_NEED,
    stripLeadingMetaNote: stripLeadingMetaNote,
    splitStatement: splitStatement,
    fallbackTurnKind: fallbackTurnKind,
    parseTurnTag: parseTurnTag,
    isStopCommand: isStopCommand,
    tagOnlyFallback: tagOnlyFallback,
    receiptKey: receiptKey,
    receiptGate: receiptGate,
    receiptDone: receiptDone,
    RECEIPT_INFLIGHT_MS: RECEIPT_INFLIGHT_MS,
    receiptRelease: receiptRelease,
    turnHint: turnHint,
    stagePrompt: stagePrompt,
    PENDING_QUESTION: PENDING_QUESTION
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SuperWhoChatLogic = api;
})(typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : this);
