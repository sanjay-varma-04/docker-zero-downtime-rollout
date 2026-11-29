// Each scene = one part of the video.
// caption: what students read on screen
// say:     what the voice says (spelled for the speech engine)
// cues:    when (0 = start, 1 = end of the voice) to trigger an animation
var SCENES = [
  {
    id: "title", layout: "title",
    caption: "How do apps like YouTube update without ever going down? Let's find out, using Docker.",
    say: "Have you ever wondered how apps like YouTube or Instagram get updated, without ever shutting down? In the next few minutes, you will learn exactly how. And you can try it yourself, with Docker.",
    cues: [[0.35, "sub"], [0.7, "tag"]]
  },
  {
    id: "problem", layout: "problem",
    caption: "The usual way to update: stop the old app, then start the new one. In the gap, users get errors. This is called DOWNTIME.",
    say: "Most people update an app in two steps. First, they stop the old version. Then, they start the new one. But in between, nothing is running. Every user who visits in that gap gets an error, like bad gateway. This is called downtime. Let's see how to update with zero downtime.",
    cues: [[0.12, "stop"], [0.32, "gap"], [0.5, "go2"], [0.68, "label"]]
  },
  {
    id: "plan", layout: "plan",
    caption: "The fix uses 4 parts: Nginx at the front door, two app containers, a Docker HEALTHCHECK, and a script called deploy.sh.",
    say: "The fix uses four parts. Engine X stands at the front door, and sends every user to a working app. Two Docker containers hold the old version and the new version, side by side. Docker's health check proves that the new version really works. And a small script, called deploy dot S H, runs the update in a safe order. Let's see it, step by step.",
    cues: [[0.08, "p1"], [0.32, "p2"], [0.55, "p3"], [0.75, "p4"]]
  },
  {
    id: "s1", layout: "diagram", step: 1,
    caption: "Step 1: The user opens the website. The request goes to Nginx first, never straight to the app.",
    say: "Step one. The user opens the website. The request goes to Engine X first, never straight to the app.",
    cues: []
  },
  {
    id: "s2", layout: "diagram", step: 2,
    caption: "Step 2: Nginx sends the request to app_v1 (version 1.0). Everything works normally.",
    say: "Step two. Engine X sends the request to version one. Everything works normally.",
    cues: []
  },
  {
    id: "s3", layout: "diagram", step: 3,
    caption: "Step 3: We run deploy.sh. It starts app_v2 next to app_v1. Version 1 keeps serving users the whole time.",
    say: "Step three. We run deploy dot S H. It starts version two, right next to version one. Version one keeps serving users the whole time.",
    cues: []
  },
  {
    id: "s4", layout: "diagram", step: 4,
    caption: "Step 4: Every 5 seconds Docker asks app_v2: \"Are you healthy?\" It answers 200 OK, so it is marked healthy.",
    say: "Step four. Every five seconds, Docker asks version two: are you healthy? When version two answers, yes, two hundred O K, it is marked as healthy.",
    cues: [[0.65, "v2ok"]]
  },
  {
    id: "s5", layout: "diagram", step: 5,
    caption: "Step 5: Only now does deploy.sh remove app_v1.",
    say: "Step five. Only now, deploy dot S H removes version one.",
    cues: []
  },
  {
    id: "s6", layout: "diagram", step: 6,
    caption: "Step 6: Nginx sees app_v1 is gone and automatically sends users to app_v2.",
    say: "Step six. Engine X notices that version one is gone, and automatically sends users to version two.",
    cues: []
  },
  {
    id: "s7", layout: "diagram", step: 7,
    caption: "Step 7: The user still gets a normal answer. No errors. ZERO DOWNTIME.",
    say: "Step seven. The user still gets a normal answer. No errors. Zero downtime!",
    cues: [[0.5, "win"]]
  },
  {
    id: "proof", layout: "terminal",
    caption: "Proof: test.sh acts like a user, sends 5 requests every second during the update, and counts failures. 0 failed = PASS.",
    say: "But how do we prove it? A second script, test dot S H, acts like a user. It sends five requests every second, during the whole update, and counts the failures. The result: two hundred and seventy requests. Zero failed. Pass!",
    cues: [[0.3, "run"], [0.86, "pass"]]
  },
  {
    id: "broken", layout: "diagram", step: "broken",
    caption: "What if version 2 is broken? It never passes the health check, deploy.sh stops safely, and users stay on version 1.",
    say: "And what if the new version is broken? Then it never passes the health check. Deploy dot S H waits, and then stops safely. Version one is never removed, so users stay on the working version.",
    cues: [[0.4, "fail"], [0.65, "stopped"]]
  },
  {
    id: "recap", layout: "recap",
    caption: "Remember: 1) Never stop the old version first. 2) Check the new one is healthy. 3) Let Nginx switch the traffic.",
    say: "So, remember three things. One: never stop the old version first. Two: check that the new version is healthy. Three: let Engine X switch the traffic. The full project is free on GitHub. Clone it, run it, and see zero downtime with your own eyes!",
    cues: [[0.15, "c1"], [0.32, "c2"], [0.5, "c3"], [0.72, "gh"]]
  }
];

if (typeof module !== "undefined") module.exports = SCENES;
