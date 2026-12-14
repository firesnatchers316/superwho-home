#!/usr/bin/env node
var assert = require("assert");
var logic = require("./sw-chat-logic.js");
var fails = 0;
function check(name, fn) {
  try { fn(); console.log("ok  " + name); }
  catch (err) { fails += 1; console.error("FAIL " + name + ": " + err.message); }
}

check("silence threshold is 1.8s to 2.5s", function () {
  assert.ok(logic.END_SILENCE_MS >= 1800 && logic.END_SILENCE_MS <= 2500);
  assert.strictEqual(logic.END_SILENCE_MS, 2300);
});

check("opening asks line of work, not the toughest part first", function () {
  var parts = logic.WELCOME_PARTS;
  assert.strictEqual(parts[0], "Hey, welcome to SuperWho.");
  assert.strictEqual(parts[1], "Go ahead, put me to the test.");
  assert.ok(parts[2].indexOf("couple of questions I wanna ask you") !== -1);
  assert.strictEqual(parts[3], "So, what line of work are you in?");
  assert.ok(logic.WELCOME.indexOf("toughest part") === -1);
  assert.ok(logic.WELCOME.indexOf("\u2014") === -1);
});

check("later questions are exact", function () {
  assert.strictEqual(logic.TOUGHEST_ASK, "What's the toughest part of your work right now?");
  assert.strictEqual(logic.IF_FIXED_ASK, "And if that got fixed, what would change for you?");
});

check("work reflection prompt waits and then asks the toughest part", function () {
  var p = logic.workReflectionPrompt("I coach church planters");
  assert.ok(p.indexOf("I coach church planters") !== -1);
  assert.ok(p.indexOf(logic.TOUGHEST_ASK) !== -1);
  assert.ok(p.indexOf("Do not start a demo yet") !== -1);
  assert.ok(p.indexOf("\u2014") === -1);
});

check("pain acknowledgement reflects their words, then asks if-fixed", function () {
  var p = logic.painAckPrompt("coaching", "I can't keep up with follow-up");
  assert.ok(p.indexOf("I can't keep up with follow-up") !== -1);
  assert.ok(p.indexOf("coaching") !== -1);
  assert.ok(p.indexOf(logic.IF_FIXED_ASK) !== -1);
  assert.ok(p.indexOf("acknowledgement") !== -1 || p.indexOf("reflects what they actually said") !== -1);
});

check("demo prompt covers the full dashboard, not only a page", function () {
  var p = logic.demoPrompt("real estate", "I lose leads", "I'd have evenings back");
  var needed = [
    "foot in the door",
    "marketing", "research", "emails", "content creation", "social media posting",
    "community building", "course and module", "community management",
    "calendars", "texts", "voice calls",
    "website development", "receivables", "financial analytics",
    "spreadsheets", "books and reports",
    "tens of thousands", "hundreds of thousands",
    "human team", "fiscally",
    "team of SuperWhos", "oversee",
    "Get your Who",
    "Never promise specific results",
    "real estate", "I lose leads", "I'd have evenings back"
  ];
  needed.forEach(function (s) {
    assert.ok(p.toLowerCase().indexOf(s.toLowerCase()) !== -1, "missing " + s);
  });
  assert.ok(p.indexOf("\u2014") === -1);
  assert.ok(!/\$9|\$10,000|100,000 dollars a year/.test(p));
});

check("does not send partial transcripts or mid-thought pauses", function () {
  var buf = logic.createUtteranceBuffer();
  logic.applyRecognitionResults(buf, [{ transcript: "I think the", isFinal: false }]);
  assert.strictEqual(logic.getCommittedText(buf), "");
  assert.strictEqual(logic.getDisplayText(buf), "I think the");
  assert.strictEqual(logic.shouldSendUtterance(buf, 500, {}), false);
  assert.strictEqual(logic.shouldSendUtterance(buf, 2500, {}), false, "partial only must not send after silence");

  logic.applyRecognitionResults(buf, [
    { transcript: "I think the hardest part is leads", isFinal: true }
  ]);
  assert.strictEqual(logic.getCommittedText(buf), "I think the hardest part is leads");
  assert.strictEqual(logic.shouldSendUtterance(buf, 1000, {}), false, "must wait the full silence window");
  assert.strictEqual(logic.shouldSendUtterance(buf, 2299, {}), false);
  assert.strictEqual(logic.shouldSendUtterance(buf, 2300, {}), true);

  // mid-thought: a final, then more interim speech before the pause ends
  logic.applyRecognitionResults(buf, [
    { transcript: "I think the hardest part is leads", isFinal: true },
    { transcript: " and also hiring", isFinal: false }
  ]);
  assert.strictEqual(logic.shouldSendUtterance(buf, 2300, {}), false, "interim after a final means they are still talking");
  logic.applyRecognitionResults(buf, [
    { transcript: "I think the hardest part is leads", isFinal: true },
    { transcript: " and also hiring", isFinal: true }
  ]);
  assert.ok(logic.getCommittedText(buf).indexOf("hiring") !== -1);
  assert.strictEqual(logic.shouldSendUtterance(buf, 2300, {}), true);
  assert.ok(logic.textToSend(buf).indexOf("hiring") !== -1);
});

check("user stop may send the accumulated utterance, including last words", function () {
  var buf = logic.createUtteranceBuffer();
  logic.applyRecognitionResults(buf, [{ transcript: "I'm in insurance", isFinal: false }]);
  assert.strictEqual(logic.shouldSendUtterance(buf, 0, { userStopped: true }), true);
  assert.strictEqual(logic.textToSend(buf, { userStopped: true }), "I'm in insurance");
});

check("preview and mini hints have no em dashes and mention the full scope", function () {
  [logic.PREVIEW_HINT, logic.MINI_HINT].forEach(function (s) {
    assert.ok(s.indexOf("\u2014") === -1);
    assert.ok(/line of work/i.test(s));
    assert.ok(/Get your Who/.test(s));
    assert.ok(/dashboard/.test(s));
  });
});


check("panel catalog covers capabilities and packages", function () {
  var needed = ["social","marketing","content","community","calendar","texts","calls","website","receivables","finance","research","emails","spreadsheets","ops","basics","coo","ceo"];
  needed.forEach(function (id) {
    assert.ok(logic.PANEL_TOPICS[id], "missing panel " + id);
    var v = logic.buildPanelView(id, "coaching", "keeping up with posting and follow-up");
    assert.ok(v && v.title);
    assert.ok(v.handles.length >= 3 && v.handles.length <= 4);
    assert.ok(v.kicker);
    var topicDefault = logic.PANEL_TOPICS[id].noLonger;
    assert.ok(topicDefault && topicDefault.length > 10, "missing default for " + id);
    assert.ok(v.noLonger.indexOf(topicDefault.replace(/\.+$/, "")) === 0, id + " should start with its topic default");
    if (id !== "social") {
      assert.ok(topicDefault.indexOf("keeping up with posting and follow-up") === -1, id + " default should not be the posting line");
    }
    assert.ok(v.noLonger.indexOf("keeping up with posting and follow-up") !== -1, id + " should tie in the known pain");
    assert.ok(v.noLonger.indexOf("You no longer have to carry this yourself:") === -1);
    assert.ok(v.stillGet.length > 10);
    assert.ok((v.title + v.kicker + v.handles.join(" ") + v.noLonger + v.stillGet + (v.note || "")).indexOf("\u2014") === -1);
  });
  assert.strictEqual(logic.PANEL_KICKER, "Your SuperWho team handles this, so you don't have to");
  var social = logic.buildPanelView("social", "coaching", "keeping up with posting");
  assert.strictEqual(social.kicker, logic.PANEL_KICKER);
  assert.ok(social.noLonger.indexOf("invent, post, and follow up") !== -1);
  assert.ok(social.noLonger.indexOf("keeping up with posting") !== -1);
  assert.ok(social.stillGet.indexOf("coaching") !== -1);
  var coo = logic.buildPanelView("coo");
  assert.strictEqual(coo.noLonger, "You no longer run the daily operation yourself: chasing posts, follow-ups, invoices and calendars.");
  assert.ok(/\$10k to \$20k/.test(coo.note));
  assert.ok(/10x/.test(coo.stillGet));
  var cooPain = logic.buildPanelView("coo", "coaching", "keeping up with posting and follow-up");
  assert.ok(cooPain.noLonger.indexOf("run the daily operation yourself") === 0 || cooPain.noLonger.indexOf("You no longer run the daily operation yourself") === 0);
  assert.ok(cooPain.noLonger.indexOf("chasing posts, follow-ups, invoices and calendars") !== -1);
  assert.ok(cooPain.noLonger.indexOf("keeping up with posting and follow-up") !== -1);
  assert.ok(cooPain.noLonger.indexOf("You no longer have to carry this yourself:") === -1);
  var ceo = logic.buildPanelView("ceo");
  assert.strictEqual(ceo.noLonger, "You no longer manage every team and moving part; you set the direction and your SuperWho teams carry it out.");
  assert.ok(/multiple/i.test(ceo.title));
  assert.ok(/oversee/.test(ceo.handles.join(" ")));
  var ceoPain = logic.buildPanelView("ceo", "coaching", "I can't keep up with follow-up");
  assert.ok(ceoPain.noLonger.indexOf("You no longer manage every team and moving part") === 0);
  assert.ok(ceoPain.noLonger.indexOf("I can't keep up with follow-up") !== -1);
});

check("panel tags are stripped and drive the panel list", function () {
  var raw = "For social media, my team will handle the posts. [[panel:social]] And if you want 10x, the COO package is the better fit. [[panel:coo]]";
  var out = logic.panelsForReply(raw, "insurance", "I lose leads");
  assert.deepStrictEqual(out.ids, ["social", "coo"]);
  assert.ok(out.clean.indexOf("[[panel:") === -1);
  assert.ok(out.clean.indexOf("social media") !== -1);
  assert.strictEqual(out.panels[0].id, "social");
  assert.ok(out.panels[0].noLonger.indexOf("I lose leads") !== -1);
});

check("keyword detection finds topics in order and keeps package panels", function () {
  var text = "We start with a smart page as a foot in the door. Then social media posting, the calendar, and finance analytics. For serious owners, the COO package or the CEO multiple-teams package is the best fit.";
  var ids = logic.detectPanelTopics(text);
  assert.ok(ids.indexOf("basics") !== -1);
  assert.ok(ids.indexOf("social") !== -1);
  assert.ok(ids.indexOf("calendar") !== -1);
  assert.ok(ids.indexOf("finance") !== -1);
  assert.ok(ids.indexOf("coo") !== -1);
  assert.ok(ids.indexOf("ceo") !== -1);
  assert.ok(ids.indexOf("basics") < ids.indexOf("social"));
  assert.ok(ids.indexOf("social") < ids.indexOf("coo"));
  var limited = logic.limitPanelIds(ids.concat(["texts","calls","website","emails","research"]));
  var caps = limited.filter(function (id) { return id !== "basics" && id !== "coo" && id !== "ceo"; });
  assert.ok(caps.length <= 4);
  assert.ok(limited.indexOf("coo") !== -1);
  assert.ok(limited.indexOf("ceo") !== -1);
});

check("panels are timed to the sentence that mentions them", function () {
  var parts = [
    "A SuperWho page is just the foot in the door.",
    "For social media, the team can plan and publish so you don't have to.",
    "And for serious owners, the COO package puts a full team on the Hows."
  ];
  var planned = logic.panelsForReply(parts.join(" "), "", "");
  var map = logic.assignPanelsToParts(parts, planned.panels);
  var ids0 = (map[0] || []).map(function (p) { return p.id; });
  var ids1 = (map[1] || []).map(function (p) { return p.id; });
  var ids2 = (map[2] || []).map(function (p) { return p.id; });
  assert.ok(ids0.indexOf("basics") !== -1);
  assert.ok(ids1.indexOf("social") !== -1);
  assert.ok(ids2.indexOf("coo") !== -1);
});

check("demo and hints include the package transition and panel tags, with no prices or em dashes", function () {
  var p = logic.demoPrompt("real estate", "I lose leads", "I'd have evenings back");
  ["COO package", "CEO multiple-teams", "$10k to $20k", "10x", "[[panel:coo]]", "Get your Who", "foot in the door"].forEach(function (s) {
    assert.ok(p.indexOf(s) !== -1, "demo missing " + s);
  });
  assert.ok(!/\$9|\$10,000 a month|100,000 dollars a year/.test(p));
  assert.ok(p.indexOf("\u2014") === -1);
  [logic.PREVIEW_HINT, logic.MINI_HINT].forEach(function (s) {
    assert.ok(/COO package/.test(s));
    assert.ok(/\$10k to \$20k/.test(s));
    assert.ok(/\[\[panel:/.test(s));
    assert.ok(s.indexOf("\u2014") === -1);
  });
});


check("handoff yes never says sent: it asks them to check the card and tap Confirm and Submit", function () {
  var msg = logic.HANDOFF_CHECK_CARD;
  assert.ok(msg && msg.length > 0);
  assert.ok(!/\bsent\b|\bsubmitted\b|\bon its way\b|\bwill follow up\b/i.test(msg), "must not claim anything was sent");
  assert.ok(/request card/i.test(msg));
  assert.ok(/Confirm and Submit/.test(msg));
  assert.ok(!/[—–]|\s-\s/.test(msg), "no dashes");
  assert.ok(msg.length <= 160, "keep it short and speakable");

  var fs = require("fs");
  var html = fs.readFileSync(require("path").join(__dirname, "index.html"), "utf8");
  var start = html.indexOf("if (awaitingHandoffConsent) {");
  var end = html.indexOf("declineHandoff();\n    }", start);
  assert.ok(start !== -1 && end > start, "consent branch found");
  var branch = html.slice(start, end);
  assert.ok(branch.indexOf("confirmHandoff()") !== -1);
  assert.ok(branch.indexOf("HANDOFF_CHECK_CARD") !== -1, "uses the check-card line");
  assert.ok(!/I've sent|sent that|sent it|will follow up soon/i.test(branch), "consent branch must not claim a send");
  assert.ok(branch.indexOf('"' + msg + '"') !== -1, "inline fallback matches the logic copy");

  var conf = html.slice(html.indexOf("function confirmHandoff()"), html.indexOf("function declineHandoff()"));
  assert.ok(conf.indexOf("swTalk") === -1, "confirmHandoff must not send");

  var talk = html.indexOf("window.swTalk({");
  var receiptLine = html.indexOf("receiptText.textContent = \"We got your request.");
  var thenIdx = html.indexOf(".then(function (res)", talk);
  assert.ok(talk !== -1 && thenIdx > talk && receiptLine > thenIdx, "success copy only after a successful submit response");
  assert.ok(html.slice(thenIdx, receiptLine).indexOf("res.ok === false") !== -1, "failed response throws before the success copy");
});

check("name capture: lead-in is case-insensitive and keeps their spelling", function () {
  var cases = [
    ["My name is Jim", "Jim"],
    ["my name is Jim Smith", "Jim Smith"],
    ["MY NAME IS Sarah", "Sarah"],
    ["I'm Dana and I run a bakery", "Dana"],
    ["I’m Dana", "Dana"],
    ["Hi, I am Marcus Lee.", "Marcus Lee"],
    ["This is Rosa from the salon", "Rosa"],
    ["Hey there. this is Grace", "Grace"],
    ["My name's Kofi", "Kofi"],
    ["I'm a roofer and my name is Dave", "Dave"],
    ["I'm interested, my name is Ana", "Ana"]
  ];
  cases.forEach(function (c) {
    assert.strictEqual(logic.extractName(c[0]), c[1], JSON.stringify(c[0]));
  });
});

check("name capture: lead-ins followed by non-names capture nothing", function () {
  [
    "I'm interested",
    "I'm Interested in the COO package",
    "I am a roofer",
    "I am A roofer",
    "I'm an insurance agent",
    "I'm the owner",
    "I'm The Owner",
    "I'm not sure",
    "I'm just looking",
    "I'm Just looking",
    "I'm looking for help",
    "This is hard",
    "This is Really hard",
    "I am in real estate",
    "i'm drowning in follow-ups",
    "I'm so busy",
    "I'm",
    ""
  ].forEach(function (t) {
    assert.strictEqual(logic.extractName(t), "", JSON.stringify(t));
  });
  assert.strictEqual(logic.extractName("I'm Jim Really"), "Jim", "trailing non-name words are dropped");
});

check("name capture: lowercase and all-caps names are kept exactly as typed", function () {
  [
    ["my name is dave", "dave"],
    ["my name is jim", "jim"],
    ["MY NAME IS dave", "dave"],
    ["MY NAME IS DAVE", "DAVE"],
    ["Hi, i am sarah", "sarah"],
    ["i'm dana", "dana"],
    ["I’M KOFI", "KOFI"],
    ["this is rosa from the salon", "rosa"],
    ["my name is dave smith", "dave smith"],
    ["my name is dave and i run a shop", "dave"],
    ["i am sarah, i coach church planters", "sarah"],
    ["I'm Sterling", "Sterling"]
  ].forEach(function (c) {
    assert.strictEqual(logic.extractName(c[0]), c[1], JSON.stringify(c[0]));
  });
});

check("name capture: hyphenated names are captured whole", function () {
  [
    ["I am Mary-Ann", "Mary-Ann"],
    ["my name is mary-ann", "mary-ann"],
    ["MY NAME IS MARY-ANN", "MARY-ANN"],
    ["This is Jean-Luc Picard", "Jean-Luc Picard"],
    ["i'm anne-marie and i run a bakery", "anne-marie"]
  ].forEach(function (c) {
    assert.strictEqual(logic.extractName(c[0]), c[1], JSON.stringify(c[0]));
  });
});

check("name capture: non-names stay rejected in any case", function () {
  [
    "i'm interested",
    "I'M INTERESTED",
    "i am a roofer",
    "I AM A ROOFER",
    "i'm looking for help",
    "I'M LOOKING",
    "i'm not sure",
    "I'M NOT SURE",
    "i'm just curious",
    "i'm here",
    "i'm calling about the coo package",
    "i'm from texas",
    "i'm with a small agency",
    "i'm good",
    "i'm ready",
    "i'm new to this",
    "i am the owner",
    "i'm the CEO",
    "i'm hiring",
    "I'M LAUNCHING A COURSE",
    "i'm self-employed",
    "i'm excited",
    "i'm frustrated with follow-ups",
    "this is awesome",
    "this is exactly what i need",
    "this is my business",
    "i'm a realtor",
    "i'm in real estate",
    "i'm so overwhelmed"
  ].forEach(function (t) {
    assert.strictEqual(logic.extractName(t), "", JSON.stringify(t));
  });
});

if (fails) {
  console.error("\n" + fails + " failed");
  process.exit(1);
}
console.log("\nAll self-tests passed.");
