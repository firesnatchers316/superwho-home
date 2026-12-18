#!/usr/bin/env node
// Unit tests for the voice/conversation logic. No network, no audio.
var assert = require("assert");
var L = require("./sw-chat-logic.js");
var fails = 0;
var BOT = ["Window cleaning, nice. That's the kind of business that lives on word of mouth and repeat customers. What's the toughest part of your work right now?"];
function check(name, fn) { try { fn(); console.log("ok  " + name); } catch (e) { fails++; console.error("FAIL " + name + ": " + e.message); } }

// ---- Turn handling: tag parsing and fallback
check("tag is parsed and stripped", function () {
  var r = L.parseTurnTag("[[turn:side]] Yep, I'm here.");
  assert.strictEqual(r.tag, "side"); assert.strictEqual(r.text, "Yep, I'm here.");
  assert.strictEqual(L.parseTurnTag("[[turn:both]] Sure.[[panel:basics]]").tag, "both");
  assert.strictEqual(L.parseTurnTag("[[ turn : answer ]] Nice.").text, "Nice.");
  var none = L.parseTurnTag("No tag here."); assert.strictEqual(none.tag, null); assert.strictEqual(none.text, "No tag here.");
  assert.ok(L.parseTurnTag("[[turn:bogus oops").text.indexOf("[[turn") === -1);
});
check("a broken or tag-only turn tag never deletes reply text", function () {
  var t1 = L.parseTurnTag("[[turn:answer Nice, window cleaning. What's the toughest part?");
  assert.strictEqual(t1.tag, "answer"); assert.strictEqual(t1.text, "Nice, window cleaning. What's the toughest part?");
  assert.strictEqual(L.parseTurnTag("[[turn:answer]]").text, ""); assert.strictEqual(L.parseTurnTag("[[turn:answer").text, "");
  assert.strictEqual(L.parseTurnTag("[[turn:]] Hello there.").text, "Hello there.");
  assert.strictEqual(L.parseTurnTag("[[turn:both Sure [[ok]] thing").text, "Sure [[ok]] thing");
  assert.strictEqual(L.parseTurnTag("Great point [[turn:side]] and more").text, "Great point and more");
  var long = "Sure. " + "word ".repeat(80) + "[[panel:x]] end]]";
  assert.strictEqual(L.parseTurnTag("[[turn:side " + long).text, long.trim());
  assert.strictEqual(L.parseTurnTag("No tag but [[ brackets ]] stay").text, "No tag but [[ brackets ]] stay");
});
check("unclosed turn marker anywhere is removed without deleting real text", function () {
  var cases = [
    ["Window cleaning, nice. [[turn:answer What's the toughest part of your work?", "Window cleaning, nice. What's the toughest part of your work?", "answer"],
    ["Window cleaning, nice. What's the toughest part? [[turn:", "Window cleaning, nice. What's the toughest part?", null],
    ["Sure thing. [[turn:", "Sure thing.", null],
    ["ok [[turn:foo bar baz", "ok foo bar baz", null],
    ["Great [[turn:both]] point [[turn:side", "Great point", "both"],
    ["a [turn:answer] b", "a b", "answer"],
    ["The turn: of events and [[brackets]] stay", "The turn: of events and [[brackets]] stay", null]
  ];
  cases.forEach(function (c) { var r = L.parseTurnTag(c[0]); assert.strictEqual(r.text, c[1], c[0]); assert.strictEqual(r.tag, c[2], c[0]); });
  var long = "word ".repeat(400).trim();
  assert.strictEqual(L.parseTurnTag("[[turn:answer " + long + " [[turn:").text, long);
});
check("tag-only reply uses the NEXT stage's question, never the one just answered", function () {
  assert.strictEqual(L.tagOnlyFallback("pain"), "Got it. " + L.PENDING_QUESTION.pain);
  assert.strictEqual(L.tagOnlyFallback("fixed"), "Got it. " + L.PENDING_QUESTION.fixed);
  assert.strictEqual(L.tagOnlyFallback("free"), "Got it. Go ahead, I'm listening.");
  assert.ok(L.tagOnlyFallback("pain").indexOf("line of work") === -1);
});
var REQ = { name: "Dana Cole", email: "dana@example.com", phone: "", business: "Dana Windows", weeds: "Revenue", need: "follow up on estimates" };
check("receipt key covers the request details, not just the person", function () {
  assert.strictEqual(L.receiptKey(REQ), L.receiptKey(Object.assign({}, REQ, { name: " dana  COLE " })));
  assert.notStrictEqual(L.receiptKey(REQ), L.receiptKey(Object.assign({}, REQ, { need: "a different request entirely" })));
  assert.notStrictEqual(L.receiptKey(REQ), L.receiptKey(Object.assign({}, REQ, { business: "Other Co" })));
});
check("two tabs at the same instant: only one gets to send", function () {
  var store = {}, k = L.receiptKey(REQ), now = 1000000;
  var a = L.receiptGate(store, k, "tabA", now), b = L.receiptGate(store, k, "tabB", now + 300);
  assert.strictEqual(a, "send"); assert.strictEqual(b, "wait");
  assert.strictEqual(L.receiptGate(store, k, "tabA", now + 400), "send");   // the owner itself is never blocked
});
check("after success the other tab is told it is done", function () {
  var store = {}, k = L.receiptKey(REQ), now = 1000000;
  L.receiptGate(store, k, "tabA", now); L.receiptRelease(store, k, "tabA", true, "rid1", now + 500);
  assert.strictEqual(L.receiptGate(store, k, "tabB", now + 600), "done");
  assert.strictEqual(L.receiptGate(store, k, "tabB", now + 200000), "send");      // window over
});
check("after a failure the mark is cleared so a retry (either tab) can send", function () {
  var store = {}, k = L.receiptKey(REQ), now = 1000000;
  L.receiptGate(store, k, "tabA", now); L.receiptRelease(store, k, "tabA", false, "rid1", now + 500);
  assert.strictEqual(L.receiptGate(store, k, "tabB", now + 600), "send");
  var s2 = {}; L.receiptGate(s2, k, "tabA", now); L.receiptRelease(s2, k, "tabA", false, "r", now + 10);
  assert.strictEqual(L.receiptGate(s2, k, "tabA", now + 20), "send");
});
check("a stale in-flight mark (tab closed mid-send) expires", function () {
  var store = {}, k = L.receiptKey(REQ), now = 1000000;
  L.receiptGate(store, k, "tabA", now);
  assert.strictEqual(L.receiptGate(store, k, "tabB", now + 29000), "wait");
  assert.strictEqual(L.receiptGate(store, k, "tabB", now + 31000), "send");
});
check("same person with genuinely different details is never blocked", function () {
  var store = {}, now = 1000000, k1 = L.receiptKey(REQ), k2 = L.receiptKey(Object.assign({}, REQ, { need: "need help with a website" }));
  L.receiptGate(store, k1, "tabA", now); L.receiptRelease(store, k1, "tabA", true, "r1", now + 100);
  assert.strictEqual(L.receiptGate(store, k2, "tabB", now + 200), "send");
  assert.strictEqual(L.receiptGate(store, k1, "tabB", now + 200), "done");
});
check("a reply cut off inside the marker loses only the marker, never real words", function () {
  [["Hello there. [[turn", "Hello there."], ["Hello there. [[tu", "Hello there."], ["Hello there. [[t", "Hello there."], ["Hello there. [[", "Hello there."],
   ["Hello there. [[turn:", "Hello there."], ["Hi [[turn : ", "Hi"], ["Great answer here [[tur", "Great answer here"]].forEach(function (c) {
    assert.strictEqual(L.parseTurnTag(c[0]).text, c[1], c[0]);
  });
  // a marker word that merely STARTS like a tag word keeps its letters
  assert.strictEqual(L.parseTurnTag("[[turn:answered Nice work").text, "answered Nice work");
  assert.strictEqual(L.parseTurnTag("[[turn:sidekick said hi").text, "sidekick said hi");
  assert.strictEqual(L.parseTurnTag("Fine. [[turn:bothered me").text, "Fine. bothered me");
  assert.strictEqual(L.parseTurnTag("[[turn:answer What now?").text, "What now?");
  // real text containing brackets or "turn" is untouched
  assert.strictEqual(L.parseTurnTag("It is my turn [[ok]] to speak").text, "It is my turn [[ok]] to speak");
  assert.strictEqual(L.parseTurnTag("Take a [[left turn").text, "Take a [[left turn");
});
check("receiptDone: another tab's recent success only, never a stale in-flight mark", function () {
  var store = {}, k = L.receiptKey(REQ), now = 5000000;
  assert.strictEqual(L.receiptDone(store, k, "tabB", now), false);
  store.inflight = {}; store.inflight[k] = { ts: now - 100, tab: "tabA" };
  assert.strictEqual(L.receiptDone(store, k, "tabB", now), false);            // in-flight marks are the lock's job
  L.receiptRelease(store, k, "tabA", true, "r1", now);
  assert.strictEqual(L.receiptDone(store, k, "tabB", now + 1000), true);
  assert.strictEqual(L.receiptDone(store, k, "tabA", now + 1000), false);       // the sender itself
  assert.strictEqual(L.receiptDone(store, k, "tabB", now + 130000), false);     // window over
});
check("the wait cap is longer than the in-flight mark lifetime", function () {
  assert.ok(L.RECEIPT_INFLIGHT_MS >= 20000 && L.RECEIPT_INFLIGHT_MS <= 60000);
  var store = {}, k = L.receiptKey(REQ), t0 = 9000000;
  L.receiptGate(store, k, "tabA", t0);                                          // tab A dies mid-send
  var cap = L.RECEIPT_INFLIGHT_MS + 20000, waited = 0, v;
  do { v = L.receiptGate(store, k, "tabB", t0 + 1000 + waited); waited += 1200; } while (v === "wait" && waited <= cap);
  assert.strictEqual(v, "send");                                                 // the mark expired inside the cap
  assert.ok(waited - 1200 < cap);
});
// Simulates the page's Web Locks flow with a mock lock manager: one sender, the rest wait, then see "done".
check("Web Locks flow: N simultaneous tabs send exactly once", function () {
  var held = {}, queue = {}, sends = 0, store = {}, k = L.receiptKey(REQ), log = [];
  function request(name, opts, cb) { // minimal ifAvailable / exclusive semantics
    if (typeof opts === "function") { cb = opts; opts = {}; }
    if (!held[name]) { held[name] = true; return Promise.resolve(cb({})).then(rel, function (e) { rel(); throw e; }); }
    if (opts.ifAvailable) return Promise.resolve(cb(null));
    return new Promise(function (res) { (queue[name] = queue[name] || []).push(function () { Promise.resolve(cb({})).then(function (v) { rel(); res(v); }); }); });
    function rel() { held[name] = false; var q = queue[name]; if (q && q.length) { held[name] = true; q.shift()(); } }
  }
  function tab(id) {
    var name = "sw_receipt:" + k;
    function after() {
      if (L.receiptDone(store, k, id, 1e7)) { log.push(id + ":already"); return null; }
      sends++; log.push(id + ":sent");
      return new Promise(function (r) { setTimeout(function () { L.receiptRelease(store, k, id, true, "rid-" + id, 1e7); r(); }, 20); });
    }
    return request(name, { ifAvailable: true }, function (lock) { if (lock) return after(); return request(name, {}, after); });
  }
  return Promise.all(["t1", "t2", "t3", "t4", "t5", "t6"].map(tab)).then(function () {
    assert.strictEqual(sends, 1, log.join(","));
    assert.strictEqual(log.filter(function (x) { return /already/.test(x); }).length, 5);
  }).catch(function (e) { fails++; console.error("FAIL web locks flow: " + e.message); });
});
check("stop commands: bare stop/wait work, but not inside a sentence or when the bot said the word", function () {
  ["stop", "wait", "hold on", "okay stop", "stop talking", "wait a second", "Pause"].forEach(function (c) { assert.ok(L.isStopCommand(c, BOT), c); });
  ["wait I clean gutters too", "stop losing jobs", "what"].forEach(function (c) { assert.ok(!L.isStopCommand(c, BOT), c); });
  assert.ok(!L.isStopCommand("wait", ["Please wait"]));
});
check("every stage prompt carries the visitor's text and the tag instruction", function () {
  ["work", "pain", "fixed"].forEach(function (st) {
    var p = L.stagePrompt(st, "I don't know how much money I'm losing", "cleaning", "quotes", false);
    assert.ok(p.indexOf("I don't know how much money I'm losing") !== -1, st);
    assert.ok(/\[\[turn:answer\]\]/.test(p) && /\[\[turn:side\]\]/.test(p) && /\[\[turn:both\]\]/.test(p), st);
  });
});
var SIDE = ["did you hear me", "are you there", "are you real?", "how much is it", "how much does it cost", "what does it cost", "Can you hear me", "hello?",
  "what did I just say", "repeat please", "pardon", "is it expensive?", "is this free", "free?", "can you slow down", "say that again", "I didn't catch that", "who is Jim", "what's the price",
  "tell me about the price", "wait what did you say", "I'm sorry what was the question", "are you recording this", "huh?"];
var ANSWERS = [
  "I run a small landscaping business in Ohio", "I do pricing consulting for restaurants", "Following up on quotes is the hardest part", "window cleaning",
  "I don't know how much money I'm losing on missed estimates", "how much time I waste following up is the hardest part", "We lose so much, I just don't know how much",
  "I own a hearing aid clinic and the hardest part is I can't hear my customers on the phone", "my cost of materials is the hardest part",
  "I'm a real estate agent and people ask are you real all the time", "yes please do", "my name is Dana Cole and my email is a@b.co", "I have a bakery and I hear customers want custom cakes"];
SIDE.forEach(function (m) { check("fallback: short side message is not an answer: " + m.slice(0, 40), function () { assert.strictEqual(L.fallbackTurnKind(m), "side"); }); });
ANSWERS.forEach(function (m) { check("fallback: real answer is kept: " + m.slice(0, 40), function () { assert.notStrictEqual(L.fallbackTurnKind(m), "side"); assert.strictEqual(L.isMetaQuestion(m), false); }); });
check("fallback: statement plus question = both, and the statement fills the slot", function () {
  [["I run a window cleaning business, how much does it cost?", "I run a window cleaning business"],
   ["I clean windows, are you real?", "I clean windows"],
   ["The hardest part is estimates. Can you hear me okay?", "The hardest part is estimates"],
   ["Can you hear me? I run a window cleaning business", "I run a window cleaning business"],
   ["I own a hearing aid clinic, can you hear me", "I own a hearing aid clinic"]].forEach(function (c) {
    assert.strictEqual(L.fallbackTurnKind(c[0]), "both", c[0]);
    assert.strictEqual(L.splitStatement(c[0]).statement, c[1], c[0]);
  });
});

// ---- Check 2: smart end-of-speech
check("complete sentence sends quickly (<= 1.8s)", function () { assert.ok(L.endSilenceMs("Our estimates go quiet after I send them.") <= 1800); });
check("short yes/no stays responsive", function () { assert.ok(L.endSilenceMs("yes") <= 1600); assert.ok(L.endSilenceMs("No thanks") <= 1600); });
check("trailing connector waits the longest", function () {
  ["I run a window cleaning and", "the hardest part is", "I run a window cleaning business, ", "so", "I want to get my weekends back because"].forEach(function (t) { assert.strictEqual(L.endSilenceMs(t), L.END_SILENCE_MAX_MS, t); });
});
check("one or two word answers wait a bit longer than a full sentence, but not 3s+", function () {
  assert.ok(L.endSilenceMs("Dana") > L.endSilenceMs("I run a window cleaning business in Ohio.")); assert.ok(L.endSilenceMs("Dana") <= 2700);
});
check("shouldSendUtterance honours the dynamic wait", function () {
  var buf = { finals: ["I run a window cleaning and"], interim: "" };
  assert.strictEqual(L.shouldSendUtterance(buf, 2400, {}), false); assert.strictEqual(L.shouldSendUtterance(buf, 4000, {}), true);
  var buf2 = { finals: ["Our estimates go quiet after I send them."], interim: "" };
  assert.strictEqual(L.shouldSendUtterance(buf2, 1700, {}), true); assert.strictEqual(L.shouldSendUtterance(buf2, 1000, {}), false);
});

// ---- Check 1: echo filter + barge-in

var SP = { speaking: true }, WIN = { speaking: false, inWindow: true };
check("single words are dropped while the bot speaks", function () { assert.ok(L.isEcho("customers", BOT, SP)); assert.ok(L.isEcho("yes", BOT, SP)); });
check("2-3 word phrases made of the bot's words are dropped while it speaks", function () { assert.ok(L.isEcho("repeat customers", BOT, SP)); assert.ok(L.isEcho("toughest part of", BOT, SP)); });
check("exact and partial echoes are dropped", function () { assert.ok(L.isEcho("what's the toughest part of your work right now", BOT, SP)); assert.ok(L.isEcho("toughest part of your work right now", BOT, SP)); });
check("garbled echo (60%+ of words are the bot's) is dropped", function () {
  assert.ok(L.isEcho("window cleaning nights the kind of business that lived on word of mouth", BOT, SP));
  assert.ok(L.isEcho("whats the tough us part of you're work right now", BOT, SP));
  assert.ok(L.isEcho("window cleaning nights the kind", BOT, SP));
});
check("echo is stripped only from the START; the visitor's words after it stay", function () {
  var r = L.stripEcho("what's the toughest part of your work wait I would stop losing jobs", BOT, SP);
  assert.strictEqual(r.text, "wait I would stop losing jobs");
});
check("answers that reuse the bot's phrases survive intact", function () {
  assert.strictEqual(L.stripEcho("it's all word of mouth really", BOT, SP).text, "it's all word of mouth really");
  assert.strictEqual(L.stripEcho("mostly repeat customers honestly", BOT, SP).text, "mostly repeat customers honestly");
  assert.strictEqual(L.stripEcho("word of mouth", BOT, WIN).text, "word of mouth");
  assert.strictEqual(L.stripEcho("it's all word of mouth really", BOT, WIN).text, "it's all word of mouth really");
  assert.strictEqual(L.stripEcho("the toughest part of my work is following up on estimates", BOT, WIN).text, "the toughest part of my work is following up on estimates");
});
check("real answers that overlap the last bot line survive the echo window", function () {
  var LAST = ["Window cleaning, nice. What's the toughest part of your work right now?"];
  ["I'm in the window cleaning business and it's hard work right now", "the toughest part of my work right now is following up on estimates",
   "it's hard work, window cleaning is mostly about the weather and the schedule", "window cleaning and gutter cleaning and pressure washing"].forEach(function (t) {
    assert.strictEqual(L.stripEcho(t, LAST, WIN).text, t, t);
  });
});
check("nothing is stripped outside the speaking / short-window", function () { assert.strictEqual(L.stripEcho("customers", BOT, { speaking: false, inWindow: false }).text, "customers"); assert.strictEqual(L.ECHO_WINDOW_MS, 800); });
check("barge-in needs 3+ words that are not the bot's", function () {
  assert.ok(!L.isBargeIn("wait", BOT)); assert.ok(!L.isBargeIn("repeat customers", BOT)); assert.ok(!L.isBargeIn("toughest part of your work", BOT));
  assert.ok(L.isBargeIn("wait I actually", BOT)); assert.ok(L.isBargeIn("I clean gutters too", BOT));
  assert.ok(!L.isBargeIn("I a the", BOT) && !L.isBargeIn("I and my", BOT));  // function words alone never count
});

setTimeout(function () {
  if (fails) { console.error("\n" + fails + " FAILED"); process.exit(1); }
  console.log("\nAll voice-fix unit tests passed.");
}, 300);
