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

if (fails) {
  console.error("\n" + fails + " failed");
  process.exit(1);
}
console.log("\nAll self-tests passed.");
