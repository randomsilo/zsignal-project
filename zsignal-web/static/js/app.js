function $(sel) { return document.querySelector(sel); }
function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

// ---- Navigation -------------------------------------------------------------

function showScreen(name) {
  $all(".nav-btn[data-screen]").forEach(function (b) {
    b.classList.toggle("is-active", b.dataset.screen === name);
  });
  $all(".screen").forEach(function (s) {
    s.classList.toggle("is-active", s.id === "screen-" + name);
  });
}

function setupNav() {
  $all(".nav-btn[data-screen]").forEach(function (b) {
    b.addEventListener("click", function () { showScreen(b.dataset.screen); });
  });
}

// ---- Helpers ----------------------------------------------------------------

function fmtTime(ts) {
  var d = new Date(ts * 1000);
  try { return d.toLocaleTimeString(currentLocale, { hour12: false }); }
  catch (e) { return d.toLocaleTimeString([], { hour12: false }); }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getJson(url) {
  return fetch(url).then(function (r) { return r.json(); });
}

function postJson(url, body) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {})
  }).then(function (r) { return r.json(); });
}

function normCall(s) { return (s || "").trim().replace(/\s+/g, " ").toUpperCase(); }

// "KJ5EZH /HOME" -> "KJ5EZH"
function baseCall(s) { return normCall(s).split(/[\s\/]+/)[0] || ""; }

function myCall() { return normCall($("#sc-from").value); }

// A message is for us if it's to CQ, to our full From ("WSAR737 /TANGO1"),
// or to our bare callsign ("WSAR737"). "WSAR737 /TANGO2" is someone else.
function addressedToMe(to) {
  var me = myCall(), dest = normCall(to);
  return dest === "CQ" || dest === me || (dest === baseCall(me) && dest.indexOf("/") < 0);
}

// ---- Message wire format ------------------------------------------------------
// One CSV record (RFC 4180), five fields:
//
//   From,To,Optional,Structure,Message
//   KJ5EZH /HOME,WSAR737 /TANGO1,,Neighborhood|Checkpoints|Main Road,This is a test
//
// Fields are quoted only when they have to be (a comma, quote or newline in
// them), since every byte costs airtime. Structure is a "|"-separated path.
// Older stations sent "SENDER>RECEIVER:MESSAGE"; those still parse, with no
// Optional or Structure. Anything else is shown as raw text.

var FIELDS = ["from", "to", "optional", "structure", "message"];

function csvField(s) {
  s = String(s == null ? "" : s);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function encodeMessage(m) {
  return FIELDS.map(function (f) { return csvField(m[f]); }).join(",");
}

// Parse one CSV record; null on an unterminated quote.
function parseCsvRecord(s) {
  var fields = [], cur = "", i = 0, inQ = false;
  while (i < s.length) {
    var c = s[i];
    if (inQ) {
      if (c === '"') {
        if (s[i + 1] === '"') { cur += '"'; i += 2; continue; }
        inQ = false; i++; continue;
      }
      cur += c; i++; continue;
    }
    if (c === '"' && cur === "") { inQ = true; i++; continue; }
    if (c === ",") { fields.push(cur); cur = ""; i++; continue; }
    cur += c; i++;
  }
  if (inQ) return null;
  fields.push(cur);
  return fields;
}

function normPath(s) {
  return String(s || "").split("|").map(function (p) { return p.trim(); })
    .filter(function (p) { return p; }).join("|");
}

function parseMessage(text) {
  var f = parseCsvRecord(text);
  if (f && f.length >= 5) {
    // A sender that didn't quote a comma in the message: keep the rest whole.
    return { format: "csv", from: f[0], to: f[1], optional: f[2],
             structure: normPath(f[3]), message: f.slice(4).join(",") };
  }
  var gt = text.indexOf(">");
  if (gt > 0) {
    var rest = text.slice(gt + 1), colon = rest.indexOf(":");
    if (colon > 0) {
      return { format: "legacy", from: text.slice(0, gt), to: rest.slice(0, colon),
               optional: "", structure: "", message: rest.slice(colon + 1) };
    }
  }
  return null;
}

// ---- Airtime estimate -------------------------------------------------------
// Mirrors zsignal's framing: 300 ms lead + 200 ms trail silence, 6 preamble
// chords, a data chord per byte with a spacer between bytes, an end chord,
// 30 ms per chord -- plus the PTT lead/tail delays. live_listen.py gives up
// on a segment after 30 s, so warn well before that.

var CHORD_S = 0.03, MAX_AIR_S = 25;
var pttDelays = 1.0;

function utf8Length(s) {
  try { return new TextEncoder().encode(s).length; }
  catch (e) { return unescape(encodeURIComponent(s)).length; }
}

function airtimeSeconds(nBytes) {
  return 0.5 + CHORD_S * (2 * nBytes + 6) + pttDelays;
}

function updateAirtime() {
  var payload = encodeMessage(stationFields());
  var n = utf8Length(payload);
  var secs = airtimeSeconds(n);
  var el = $("#sc-airtime");
  el.textContent = n + " B · ~" + secs.toFixed(1) + " s";
  el.classList.toggle("warn", secs > MAX_AIR_S);
}

// ---- Listening state ----------------------------------------------------------
// One physical receiver, so one shared boolean; every RX toggle reflects it.

var isListening = false;

function setListeningUI(listening) {
  isListening = listening;
  $all(".listen-toggle").forEach(function (btn) {
    btn.textContent = listening ? "RX OFF" : "RX ON";
    btn.classList.toggle("is-on", listening);
  });
  var st = $("#status-rx");
  st.textContent = listening ? "RX" : "RX OFF";
  st.classList.toggle("on", listening);
}

function startListening() {
  return postJson("/api/listen/start").then(function (r) {
    if (r.error && r.error !== "already listening") throw new Error(r.error);
    setListeningUI(true);
  });
}

function stopListening() {
  return postJson("/api/listen/stop").then(function () { setListeningUI(false); });
}

function toggleListen() {
  (isListening ? stopListening() : startListening()).catch(function (err) {
    alert(tf("action_failed", lbl("listen"), err.message));
  });
}

// ---- Transmit queue -----------------------------------------------------------
// Every transmission (Transmit, Promote, Echo Mode replies) goes through one
// queue so two sends never overlap. Each one stops the receiver, sends, and
// restarts the receiver if it was on (or if `keepListening` is set), so the
// transmitter and receiver never fight over the sound card. `extra` is stored
// with the sent-log entry (e.g. promoted_of).

var txChain = Promise.resolve();

function setTxUI(on) { $("#status-tx").hidden = !on; }

function queueTx(text, keepListening, extra) {
  var job = txChain.then(function () {
    var resume = isListening || keepListening;
    var body = Object.assign({ text: text }, extra || {});
    setTxUI(true);
    return postJson("/api/listen/stop")
      .then(function () { return postJson("/api/send", body); })
      .then(function (result) {
        var after = resume ? startListening() : (setListeningUI(false), Promise.resolve());
        return after.then(function () { return result; });
      })
      .finally(function () { setTxUI(false); pollLogs(); });
  });
  txChain = job.catch(function () {}); // keep the queue alive after a failure
  return job;
}

// ---- Echo Mode --------------------------------------------------------------
// While on, each received message addressed to us (or CQ) is sent back to
// whoever sent it, same Optional and Structure, message prefixed "ECHO: ",
// after a short pause. That includes decodes with flagged ("corrupted") bits:
// the decoder still picks each bit from the louder tone, so a flag means low
// confidence, not wrong, and echoing exactly what was heard is the point of a
// link test. Never echoes our own messages or anything already starting
// "ECHO: ", so two stations both in Echo Mode can't bounce forever.

var ECHO_PREFIX = "ECHO: ";
var ECHO_DELAY_MS = 2000;   // give the other station time to drop PTT
var echoOn = false;
var echoTimers = [];

function setEchoUI(on) {
  echoOn = on;
  $("#echo-btn").setAttribute("aria-pressed", on ? "true" : "false");  // amber when on
}

function toggleEcho() {
  if (echoOn) {
    echoTimers.forEach(clearTimeout);
    echoTimers = [];
    setEchoUI(false);
    return;
  }
  if (!myCall()) {
    alert(tf("echo_need_from", lbl("from"), lbl("echo_mode")));
    showScreen("station");
    $("#sc-from").focus();
    return;
  }
  saveStationFields();
  setEchoUI(true);
  if (!isListening) {
    startListening().catch(function (err) {
      setEchoUI(false);
      alert(tf("echo_need_rx", lbl("echo_mode"), err.message));
    });
  }
}

function echoReplyFor(e) {
  if (!e.ok || e.imported) return null;   // never answer a log imported from CSV
  var text = e.result.text;
  var p = parseMessage(text);
  if (!p) {
    // A raw (unstructured) payload: echo it as-is with the prefix.
    return text.indexOf(ECHO_PREFIX) === 0 ? null : ECHO_PREFIX + text;
  }
  if (normCall(p.from) === myCall()) return null;
  if (!addressedToMe(p.to)) return null;
  if (p.message.indexOf(ECHO_PREFIX) === 0) return null;
  if (p.format === "legacy") return myCall() + ">" + p.from + ":" + ECHO_PREFIX + p.message;
  return encodeMessage({ from: myCall(), to: p.from, optional: p.optional,
                         structure: p.structure, message: ECHO_PREFIX + p.message });
}

function handleEcho(e) {
  if (!echoOn) return;
  var reply = echoReplyFor(e);
  if (!reply) return;
  var timer = setTimeout(function () {
    echoTimers = echoTimers.filter(function (x) { return x !== timer; });
    if (!echoOn) return;
    queueTx(reply, true).then(function (r) {
      if (r && r.error) console.warn("echo failed:", r.error);
    });
  }, ECHO_DELAY_MS);
  echoTimers.push(timer);
}

// ---- Overwatch & Promote ----------------------------------------------------
// Overwatch is the neighborhood's net control. Client stations transmit to
// Overwatch's receive frequency and listen on its transmit frequency, so they
// can't hear each other directly; Overwatch PROMOTEs a received message by
// re-transmitting it unchanged, so every station hears it. See NETWORK.md.

var overwatchOn = false;

function setOverwatchUI(on) {
  overwatchOn = on;
  $("#overwatch-btn").setAttribute("aria-pressed", on ? "true" : "false");
  document.body.classList.toggle("overwatch", on);
}

function toggleOverwatch() {
  setOverwatchUI(!overwatchOn);
  postJson("/api/settings", { overwatch: overwatchOn });
  lastStationHtml = "";
  renderAll();
}

function promote(rxTs) {
  var item = lastReceived.filter(function (e) { return e.ts === rxTs && e.ok; })[0];
  if (!item) return;
  var btn = document.querySelector('.promote-btn[data-ts="' + rxTs + '"]');
  if (btn) busy(btn, true);
  queueTx(item.result.text, true, { promoted_of: rxTs }).then(function (r) {
    if (r && r.error) alert(tf("action_failed", lbl("promote"), r.error));
  }).catch(function (err) {
    alert(tf("action_failed", lbl("promote"), err.message));
  }).finally(function () { if (btn) busy(btn, false); });
}

// ---- USB Auto ---------------------------------------------------------------
// While on, the server finds the USB sound card and PTT serial port (and sets
// the mixer) before every transmit. If there's none, the message is logged
// with a NO DEVICE chip instead of the send failing. Turning it on checks
// right away; the button goes red if nothing was found.

var usbAutoOn = false;

function setUsbAutoUI(on, noDevice) {
  usbAutoOn = on;
  var btn = $("#usb-auto-btn");
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.classList.toggle("no-device", !!(on && noDevice));
}

function toggleUsbAuto() {
  var btn = $("#usb-auto-btn");
  busy(btn, true);
  postJson("/api/usb-auto", { on: !usbAutoOn }).then(function (r) {
    var d = r.detect;
    setUsbAutoUI(!!r.settings.usb_auto, d && !d.ok);
    loadSettingsIntoForm(r.settings);
    var label = { audio: t("audio_device"), serial: t("ptt_serial") };
    btn.title = !d ? t("usb_off")
      : d.ok ? tf("usb_using", d.device, d.ptt_serial) + (d.mixer.length ? " · " + d.mixer.join(", ") : "")
      : tf("usb_none", d.missing.map(function (m) { return label[m] || m; }).join(", "));
  }).catch(function (err) {
    alert(tf("action_failed", lbl("usb_auto"), err.message));
  }).finally(function () { busy(btn, false); });
}

// ---- Structure tree ---------------------------------------------------------
// Left of the station screen. "Unfiltered" shows everything; below it, every
// Structure path seen on a message, as a tree. Selecting a node shows the
// messages filed at that node or anywhere under it. The tree remembers paths
// after their messages are cleared from the log; its CLEAR rebuilds it from
// the messages currently in the log. Kept per browser (localStorage).

var TREE_KEY = "zsignal.treePaths";
var TREE_SEL_KEY = "zsignal.treeSelected";
var treePaths = {};
var treeSelected = "";

function storeGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }

(function loadTree() {
  try { JSON.parse(storeGet(TREE_KEY, "[]")).forEach(function (p) { treePaths[p] = true; }); }
  catch (e) { treePaths = {}; }
  treeSelected = storeGet(TREE_SEL_KEY, "");
})();

function saveTree() {
  storeSet(TREE_KEY, JSON.stringify(Object.keys(treePaths)));
  storeSet(TREE_SEL_KEY, treeSelected);
}

function underPath(structure, node) {
  return !node || structure === node || structure.indexOf(node + "|") === 0;
}

// Every path plus all of its ancestors ("A|B|C" -> "A", "A|B", "A|B|C").
function allNodes() {
  var nodes = {};
  Object.keys(treePaths).forEach(function (p) {
    var parts = p.split("|");
    for (var i = 1; i <= parts.length; i++) nodes[parts.slice(0, i).join("|")] = true;
  });
  return Object.keys(nodes).sort(function (a, b) {
    // Sort segment by segment so children stay right under their parent.
    var pa = a.split("|"), pb = b.split("|");
    for (var i = 0; i < Math.min(pa.length, pb.length); i++) {
      var c = pa[i].localeCompare(pb[i], currentLocale);
      if (c) return c;
    }
    return pa.length - pb.length;
  });
}

function nodeExists(path) { return !path || allNodes().indexOf(path) >= 0; }

function selectNode(path) {
  treeSelected = path;
  saveTree();
  // File the next message where you're looking; "Unfiltered" clears it.
  $("#sc-structure").value = path;
  saveStationFields();
  updateAirtime();
  renderAll();
}

function rebuildTree(items) {
  treePaths = {};
  items.forEach(function (i) { if (i.msg && i.msg.structure) treePaths[i.msg.structure] = true; });
  if (!nodeExists(treeSelected)) treeSelected = "";
  saveTree();
}

var lastTreeHtml = "";

function renderTree(items) {
  var nodes = allNodes();
  var counts = {};
  items.forEach(function (i) {
    var s = i.msg && i.msg.structure;
    if (!s) return;
    nodes.forEach(function (n) { if (underPath(s, n)) counts[n] = (counts[n] || 0) + 1; });
  });
  var html = '<button class="tree-node' + (treeSelected ? "" : " is-selected") + '" data-path="">' +
             '<span class="tree-name">' + escapeHtml(t("unfiltered")) + '</span>' +
             '<span class="tree-count">' + items.length + "</span></button>";
  nodes.forEach(function (n) {
    var parts = n.split("|");
    html += '<button class="tree-node' + (n === treeSelected ? " is-selected" : "") +
            '" data-path="' + escapeHtml(n) + '" style="padding-inline-start:' + (6 + 12 * parts.length) + 'px" title="' + escapeHtml(n) + '">' +
            '<span class="tree-name">' + escapeHtml(parts[parts.length - 1]) + "</span>" +
            '<span class="tree-count">' + (counts[n] || "") + "</span></button>";
  });
  if (html !== lastTreeHtml) {
    $("#tree").innerHTML = html;
    lastTreeHtml = html;
    $("#structure-list").innerHTML = nodes.map(function (n) {
      return '<option value="' + escapeHtml(n) + '"></option>';
    }).join("");
  }
  $("#sc-filter-label").textContent = treeSelected ? "// " + treeSelected.split("|").join(" › ") : "";
}

// ---- Station log ------------------------------------------------------------
// One merged log: sent (orange) and received (green) messages, newest on
// top, filtered by the tree selection. Built from the server's sent and
// received logs, so it survives a page reload. CLEAR deletes every sent and
// received message on the server (after asking), for every browser.
var lastSent = [], lastReceived = [];

function stationItems() {
  var items = [];
  lastSent.forEach(function (e) {
    items.push({ kind: "tx", ts: e.ts, text: e.text, promotedOf: e.promoted_of,
                 promoted: e.promoted_of !== undefined || !!e.promoted, noDevice: !!e.no_device });
  });
  lastReceived.forEach(function (e) {
    // Any decoded message, even one with flagged bytes (details are on the
    // LISTEN screen); outright decode failures are just noise.
    if (e.ok) items.push({ kind: "rx", ts: e.ts, text: e.result.text, promoted: !!e.promoted });
  });
  items.forEach(function (i) { i.msg = parseMessage(i.text); });
  items.sort(function (a, b) { return b.ts - a.ts; });
  return items;
}

function logLineHtml(item, promotedSet) {
  var m = item.msg;
  var html = '<div class="log-line ' + item.kind + '">';
  // PROMOTE leads the line so it lines up down the log, whatever the length.
  if (item.kind === "rx") {
    var done = promotedSet[item.ts] || item.promoted;
    html += '<button class="btn btn-sm promote-btn' + (done ? " is-done" : "") + '" data-ts="' + item.ts + '">' +
            escapeHtml(done ? t("promoted") : t("promote")) + "</button>";
  }
  html += '<span class="ts">' + fmtTime(item.ts) + "</span> ";
  if (item.noDevice) html += '<span class="chip-no-device">' + escapeHtml(t("no_device")) + "</span>";
  html += '<span class="tag">' + item.kind.toUpperCase() + "</span> ";
  if (item.kind === "tx" && item.promoted) html += '<span class="tag tag-promoted">' + escapeHtml(t("promoted")) + "</span> ";
  if (m) {
    html += '<span class="tag"><bdi>' + escapeHtml(m.from) + "</bdi> &gt; <bdi>" + escapeHtml(m.to) + "</bdi></span> ";
    if (m.structure) html += '<bdi class="path">[' + escapeHtml(m.structure.split("|").join(" › ")) + "]</bdi> ";
    if (m.optional) html += '<bdi class="opt">(' + escapeHtml(m.optional) + ")</bdi> ";
    html += '<bdi class="body">' + escapeHtml(m.message) + "</bdi>";
  } else {
    html += '<bdi class="body">' + escapeHtml(item.text) + "</bdi>";
  }
  return html + "</div>";
}

var lastStationHtml = "";

function renderStationLog(items) {
  var promotedSet = {};
  lastSent.forEach(function (e) { if (e.promoted_of !== undefined) promotedSet[e.promoted_of] = true; });
  var shown = items.filter(function (i) { return underPath((i.msg && i.msg.structure) || "", treeSelected); });
  var html = shown.length
    ? shown.map(function (i) { return logLineHtml(i, promotedSet); }).join("")
    : '<div class="log-empty">' + escapeHtml(t("no_traffic")) + "</div>";
  if (html === lastStationHtml) return;   // unchanged -- don't disturb scroll position
  lastStationHtml = html;
  $("#sc-log").innerHTML = html;
}

function renderAll() {
  var items = stationItems();
  var added = false;
  items.forEach(function (i) {
    var s = i.msg && i.msg.structure;
    if (s && !treePaths[s]) { treePaths[s] = true; added = true; }
  });
  if (added) saveTree();
  if (!nodeExists(treeSelected)) { treeSelected = ""; saveTree(); }
  renderTree(items);
  renderStationLog(items);
}

// ---- Send screen log --------------------------------------------------------

var lastSentCount = -1;

function renderSentLog(entries) {
  if (entries.length === lastSentCount) return;
  lastSentCount = entries.length;
  $("#sent-log").textContent = entries.slice().reverse().map(function (e) {
    return fmtTime(e.ts) + (e.no_device ? " [" + t("no_device") + "]" : " (" + e.duration.toFixed(2) + "s)") + " " + e.text;
  }).join("\n") || "--";
}

// ---- Listen screen hex dump -------------------------------------------------
// Mainframe-style 3-line dump per message: text row, high-nibble row,
// low-nibble row, one column per byte; green if the byte decoded cleanly,
// red if decoder.py flagged a mismatch on it. Newest on top. Bytes outside
// printable ASCII (including every byte of a multi-byte UTF-8 character)
// show as "." -- the Station log shows the decoded text.

function hexNibbleRows(hexStr) {
  var hi = "", lo = "";
  for (var i = 0; i < hexStr.length; i += 2) {
    hi += hexStr[i].toUpperCase();
    lo += hexStr[i + 1].toUpperCase();
  }
  return [hi, lo];
}

function textRow(hexStr) {
  var out = "";
  for (var i = 0; i < hexStr.length; i += 2) {
    var b = parseInt(hexStr.substr(i, 2), 16);
    out += (b >= 32 && b <= 126) ? String.fromCharCode(b) : ".";
  }
  return out;
}

function corruptedByteSet(corrupted) {
  var s = {};
  (corrupted || []).forEach(function (pair) { s[pair[0]] = true; });
  return s;
}

function coloredRowHtml(rowStr, badSet) {
  var out = "";
  for (var i = 0; i < rowStr.length; i++) {
    out += '<span class="' + (badSet[i] ? "tone-bad" : "tone-ok") + '">' + escapeHtml(rowStr[i]) + "</span>";
  }
  return out;
}

var lastListenCount = -1;

function renderListenLog(entries) {
  if (entries.length === lastListenCount) return;
  lastListenCount = entries.length;
  var html = "";
  entries.slice().reverse().forEach(function (e) {
    html += '<span class="ts">' + fmtTime(e.ts) + "</span>\n";
    if (e.ok) {
      var hex = e.result.hex;
      var badSet = corruptedByteSet(e.result.corrupted);
      var rows = hexNibbleRows(hex);
      html += coloredRowHtml(textRow(hex), badSet) + "\n";
      html += coloredRowHtml(rows[0], badSet) + "\n";
      html += coloredRowHtml(rows[1], badSet) + "\n";
      if (e.result.corrupted && e.result.corrupted.length) {
        html += '<span class="tone-bad">  (corrupted bits: ' + escapeHtml(JSON.stringify(e.result.corrupted)) + ")</span>\n";
      }
      if (!e.result.found_end) {
        html += '<span class="tone-bad">  (no end-of-frame marker -- possibly truncated)</span>\n';
      }
    } else {
      html += '<span class="tone-bad">  DECODE FAILED: ' + escapeHtml(e.error) + "</span>\n";
    }
    html += "\n";
  });
  $("#listen-log").innerHTML = html || '<span class="log-empty">--</span>';
}

// ---- Shared poll ------------------------------------------------------------
// One poll feeds every view and Echo Mode, whichever screen is showing.

var rxSeen = null;   // index into the received log already handled by Echo Mode
var polling = false;

function pollLogs() {
  if (polling) return;
  polling = true;
  Promise.all([getJson("/api/sent-log"), getJson("/api/listen/log")]).then(function (res) {
    lastSent = res[0];
    lastReceived = res[1];
    // Only react to messages that arrive after the page loaded.
    if (rxSeen === null) rxSeen = lastReceived.length;
    // The log was cleared (here or in another browser): start over from 0.
    if (lastReceived.length < rxSeen) rxSeen = 0;
    for (; rxSeen < lastReceived.length; rxSeen++) handleEcho(lastReceived[rxSeen]);
    renderAll();
    renderSentLog(lastSent);
    renderListenLog(lastReceived);
  }).catch(function () { /* server restarting -- try again next tick */ })
    .finally(function () { polling = false; });
}

// ---- Settings ---------------------------------------------------------------

var STATION_INPUTS = { from: "sc-from", to: "sc-to", optional: "sc-optional", structure: "sc-structure" };

function stationFields() {
  return {
    from: normCall($("#sc-from").value),
    to: normCall($("#sc-to").value),
    optional: $("#sc-optional").value.trim(),
    structure: normPath($("#sc-structure").value),
    message: $("#sc-message").value
  };
}

function loadSettingsIntoForm(s) {
  var num = function (v, d) { return (v === null || v === undefined) ? d : v; };
  $("#set-device").value = s.device || "";
  $("#set-ptt-serial").value = s.ptt_serial || "";
  $("#set-ptt-pin").value = num(s.ptt_pin, "");
  $("#set-ptt-delay").value = num(s.ptt_delay, 0.5);
  $("#set-ptt-tail-delay").value = num(s.ptt_tail_delay, 0.5);
  pttDelays = (parseFloat(num(s.ptt_delay, 0.5)) || 0) + (parseFloat(num(s.ptt_tail_delay, 0.5)) || 0);
  Object.keys(STATION_INPUTS).forEach(function (k) {
    var el = document.getElementById(STATION_INPUTS[k]);
    if (document.activeElement !== el) el.value = s["station_" + k] || "";
  });
  setOverwatchUI(!!s.overwatch);
  if (!!s.usb_auto !== usbAutoOn) setUsbAutoUI(!!s.usb_auto, false);
  updateAirtime();
}

function saveStationFields() {
  var f = stationFields();
  return postJson("/api/settings", {
    station_from: f.from, station_to: f.to,
    station_optional: f.optional, station_structure: f.structure
  });
}

function forceUppercase(el) {
  el.addEventListener("input", function () {
    var pos = el.selectionStart;
    el.value = el.value.toUpperCase();
    el.selectionStart = el.selectionEnd = pos;
  });
}

function busy(btn, on) {
  btn.classList.toggle("is-busy", on);
  btn.disabled = on;
}

// ---- Collapsible transmit card ------------------------------------------------
// Clicking the TRANSMIT header folds the card to a thin strip, giving the
// message log the room. Remembered per browser.

var TX_COLLAPSED_KEY = "zsignal.txCollapsed";

function setTxCollapsed(on) {
  var card = $("#tx-card");
  card.classList.toggle("is-collapsed", on);
  $("#tx-collapse-btn").setAttribute("aria-expanded", on ? "false" : "true");
  storeSet(TX_COLLAPSED_KEY, on ? "1" : "0");
}

// ---- Wire up ----------------------------------------------------------------

document.addEventListener("DOMContentLoaded", function () {
  setupNav();
  setupLanguageSelect($("#lang-select"), function () {
    lastStationHtml = lastTreeHtml = "";
    lastSentCount = lastListenCount = -1;   // re-render times in the new locale
    pollLogs();
  });
  getJson("/api/settings").then(loadSettingsIntoForm);
  getJson("/api/listen/status").then(function (s) { setListeningUI(!!s.listening); });
  pollLogs();
  setInterval(pollLogs, 1000);

  forceUppercase($("#sc-from"));
  forceUppercase($("#sc-to"));
  Object.keys(STATION_INPUTS).forEach(function (k) {
    document.getElementById(STATION_INPUTS[k]).addEventListener("change", saveStationFields);
  });
  ["sc-from", "sc-to", "sc-optional", "sc-structure", "sc-message"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateAirtime);
  });

  $all(".listen-toggle").forEach(function (b) { b.addEventListener("click", toggleListen); });
  $("#echo-btn").addEventListener("click", toggleEcho);
  $("#overwatch-btn").addEventListener("click", toggleOverwatch);
  $("#usb-auto-btn").addEventListener("click", toggleUsbAuto);

  setTxCollapsed(storeGet(TX_COLLAPSED_KEY, "0") === "1");
  $("#tx-collapse-btn").addEventListener("click", function () {
    setTxCollapsed(!$("#tx-card").classList.contains("is-collapsed"));
  });

  $("#tree").addEventListener("click", function (ev) {
    var node = ev.target.closest(".tree-node");
    if (node) selectNode(node.getAttribute("data-path"));
  });
  $("#tree-clear-btn").addEventListener("click", function () {
    rebuildTree(stationItems());
    renderAll();
  });

  $("#sc-log").addEventListener("click", function (ev) {
    var btn = ev.target.closest(".promote-btn");
    if (btn && !btn.disabled) promote(parseFloat(btn.getAttribute("data-ts")));
  });

  // IMPORT: merge a station log CSV (see log_csv.py) into the server's logs.
  $("#sc-import-btn").addEventListener("click", function () { $("#sc-import-file").click(); });
  $("#sc-import-file").addEventListener("change", function () {
    var input = this, file = input.files[0];
    if (!file) return;
    var btn = $("#sc-import-btn"), form = new FormData();
    form.append("file", file);
    busy(btn, true);
    fetch("/api/log/import", { method: "POST", body: form })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r.error) throw new Error(r.error);
        var msg = tf("import_done", r.added, r.skipped);
        if (r.errors.length) msg += "\n\n" + tf("import_rows_skipped", r.errors.length) + "\n" + r.errors.slice(0, 10).join("\n");
        alert(msg);
        pollLogs();
      })
      .catch(function (err) { alert(tf("action_failed", lbl("import"), err.message)); })
      .finally(function () { busy(btn, false); input.value = ""; });
  });

  $("#sc-clear-btn").addEventListener("click", function () {
    if (!confirm(tf("clear_confirm", lbl("export")))) return;
    var btn = $("#sc-clear-btn");
    busy(btn, true);
    postJson("/api/log/clear").then(function (r) {
      if (r.error) throw new Error(r.error);
      pollLogs();
    }).catch(function (err) {
      alert(tf("action_failed", lbl("clear"), err.message));
    }).finally(function () { busy(btn, false); });
  });

  $("#sc-transmit-btn").addEventListener("click", function () {
    var f = stationFields();
    if (!f.from || !f.to || !f.message.trim()) {
      alert(t("required"));
      return;
    }
    saveStationFields();
    var btn = $("#sc-transmit-btn");
    busy(btn, true);
    queueTx(encodeMessage(f), true).then(function (r) {
      if (r && r.error) alert(tf("action_failed", lbl("transmit"), r.error));
      else { $("#sc-message").value = ""; updateAirtime(); }
    }).catch(function (err) {
      alert(tf("action_failed", lbl("transmit"), err.message));
    }).finally(function () { busy(btn, false); });
  });

  $("#send-btn").addEventListener("click", function () {
    var text = $("#send-text").value;
    if (!text) return;
    var btn = $("#send-btn");
    busy(btn, true);
    queueTx(text, false).then(function (r) {
      if (r && r.error) alert(tf("action_failed", lbl("send"), r.error));
    }).catch(function (err) {
      alert(tf("action_failed", lbl("send"), err.message));
    }).finally(function () { busy(btn, false); });
  });

  $("#save-settings-btn").addEventListener("click", function () {
    var body = {
      device: $("#set-device").value || null,
      ptt_serial: $("#set-ptt-serial").value || null,
      ptt_pin: $("#set-ptt-pin").value ? parseInt($("#set-ptt-pin").value, 10) : null,
      ptt_delay: parseFloat($("#set-ptt-delay").value) || 0.5,
      ptt_tail_delay: parseFloat($("#set-ptt-tail-delay").value) || 0.5
    };
    postJson("/api/settings", body).then(function (s) {
      loadSettingsIntoForm(s);
      var msg = $("#settings-saved");
      msg.hidden = false;
      setTimeout(function () { msg.hidden = true; }, 1500);
    });
  });
});
