// Notes for Max for Live: a text box that stays with the track. Nothing runs in the background.
autowatch = 0; inlets = 1; outlets = 7;               // 0 = text for the editors, 1 = what to save, 2 = what to draw, 3 = the Clear button's label, 4 = the strip header, 5 = the big window's toolbar labels, 6 = opens the Save dialog
var LAYERS = [];  // @LAYERS@
var cur = "", tm = null, locked = false, auto = false, ready = false, trackPath = "", myid = "", tname = "", G = null, wt = null, exportText = "", li = 0;
function later(fn, ms) { var t = new Task(fn, this); t.schedule(ms); return t; }
function take(t) { t = String(t); if (t === cur) return; if (locked) { sync(); return; } cur = t; outlet(2, "render", cur); save(); }
function symbol(s) { take(s); }
function text(s) { take(s); }
function anything() { var a = [messagename], i; for (i = 0; i < arguments.length; i++) a.push(arguments[i]); take(a.join(" ")); }
function save() {
    if (tm) tm.cancel();
    tm = later(function () { tm = null; var t = "S" + (locked ? 1 : 0) + (auto ? 1 : 0) + "%7C" + encodeURIComponent(cur), o = [], i; for (i = 0; i < t.length; i += 1000) o.push("x" + t.substring(i, i + 1000)); outlet(1, o); register(); }, 400);
}
function opened() {
    var t = "", i, a = arguments, m, lk = false, au = false; if (!a.length || String(a[0]).charAt(0) !== "x") return;
    for (i = 0; i < a.length; i++) t += String(a[i]).substring(1);
    m = /^S([01])([01])%7C/.exec(t);                 // saved settings: locked, already auto-filled (older saves have none)
    if (m) { lk = m[1] === "1"; au = m[2] === "1"; t = t.substring(m[0].length); } else au = t !== "";
    try { t = decodeURIComponent(t); } catch (e) { return; }
    auto = au; setlock(lk);
    if (t === cur) return;                           // our own text coming back: leave the box alone
    cur = t; outlet(0, "set", t); outlet(2, "render", t);
}
function clearnotes() { cur = ""; auto = true; outlet(0, "clear"); outlet(2, "render", ""); save(); }
var armed = null;
function disarm() { if (armed) armed.cancel(); armed = null; outlet(3, "text", "Clear"); outlet(3, "texton", "Clear"); outlet(2, "warn"); }
// Clear asks twice: the first press only warns, the second (within 4 seconds) deletes
function clearclick() {
    if (locked) { lockmsg(); return; }
    if (!cur) { outlet(2, "warn", "There are no notes to clear"); armed = later(disarm, 1500); return; }
    if (armed) { disarm(); clearnotes(); return; }
    outlet(3, "text", "Sure?"); outlet(3, "texton", "Sure?"); outlet(2, "warn", "Press Clear again within 4 seconds to delete ALL notes here");
    armed = later(disarm, 4000);
}
function sync() { outlet(0, "set", cur); outlet(2, "render", cur); }
// the big window: keeps the two halves sized to whatever you drag the window to. It only checks while that window is open
var winTask = null, lastSz = "";
function winSize(sp) {
    var w = sp.wind, sz = w.size, l = w.location;
    if (sz && sz.length >= 2 && sz[0] > 200 && sz[1] > 100) return [sz[0], sz[1]];
    if (l && l.length >= 4 && l[2] - l[0] > 200 && l[3] - l[1] > 100) return [l[2] - l[0], l[3] - l[1]];
    return null;
}
function fitnow(force) {
    try {
        var sp = this.patcher.getnamed("board").subpatcher(); if (!sp || !sp.wind) return false;
        var s = winSize(sp); if (!s) throw "could not read the window size";
        if (!force && s.join() === lastSz) return true; lastSz = s.join();
        var half = Math.floor((s[0] - 24) / 2);
        sp.message("script", "sendbox", "te2", "presentation_rect", 8, 54, half, s[1] - 64);
        sp.message("script", "sendbox", "vw2", "presentation_rect", 16 + half, 54, s[0] - 24 - half, s[1] - 64);
        return true;
    } catch (e) { outlet(2, "warn", "Fit failed: " + e); later(function () { outlet(2, "warn"); }, 4000); return false; }
}
function fit() { fitnow(true); }
var misses = 0;
function pollwin() { winTask = null; if (!fitnow(false)) { if (++misses > 12) return; winTask = later(pollwin, 500); return; } misses = 0; winTask = later(pollwin, 400); }
function winopen() { sync(); lastSz = ""; if (winTask) winTask.cancel(); misses = 0; winTask = later(pollwin, 500); }

// the format buttons in the big window act on your last line (a text box can't tell me where your cursor is)
function blank(t) { return !String(t).replace(/\s/g, ""); }
function fmt(kind) {
    if (locked) { lockmsg(); return; }
    var L = cur.split(/\r\n|\r|\n/), i = L.length - 1, block = { h1: "# ", h2: "## ", li: "- ", box: "- [ ] ", plain: "" }, wrap = { b: "**", code: "`", hl: "==" };
    if (!block.hasOwnProperty(kind) && !wrap.hasOwnProperty(kind)) return;
    if (wrap.hasOwnProperty(kind)) while (i > 0 && blank(L[i])) i--;
    var m = /^(\s*(?:#{1,3}\s+|[-*]\s+(?:\[[ xX]\]\s+)?)?)(.*)$/.exec(L[i]), pre = m[1], body = m[2];
    if (block.hasOwnProperty(kind)) { pre = (pre.replace(/\s+$/, "") + " ").replace(/^\s+$/, "") === block[kind].replace(/\s+$/, "") + " " && block[kind] ? "" : block[kind]; }
    else {
        var k = wrap[kind], n = k.length; if (blank(body)) return;
        if (body.length >= 2 * n + 1 && body.substr(0, n) === k && body.substr(body.length - n) === k) body = body.substring(n, body.length - n); else body = k + body + k;
    }
    L[i] = pre + body; cur = L.join("\n"); outlet(0, "set", cur); outlet(2, "render", cur); save();
}

// the track's name goes in the strip's header. Live tells us if you rename the track, so nothing runs in between
var obs = null, cobs = null;
function gv(api, prop) { var v = api.get(prop); return v instanceof Array ? v.join(" ") : String(v); }
function init() {
    outlet(4, "header", 22); layershow();
    try {
        var me = new LiveAPI("this_device"), p = String(me.path).replace(/"/g, ""), m = /^(live_set (?:tracks|return_tracks) \d+|live_set master_track)/.exec(p);
        myid = String(me.id).replace(/\D/g, "");
        if (m) { trackPath = m[1]; var t = new LiveAPI(trackPath); tname = gv(t, "name"); var id = "id " + String(t.id).replace(/\D/g, ""); obs = new LiveAPI(onname, id); obs.property = "name"; cobs = new LiveAPI(oncolor, id); cobs.property = "color"; }
    } catch (e) { }
    try { G = new Global("ableton_notes_rack_all"); } catch (e) { G = null; }
    later(function () { ready = true; autofill(); register(); }, 600);
}
function onname(a) { if (a && a[0] === "name") { tname = a.slice(1).join(" "); outlet(4, "settitle", tname); if (ready) autofill(); } }

// the track's colour drives the headers, bullets and lines. Dark colours are lightened so they stay readable on the black
function oncolor(a) {
    if (!a || a[0] !== "color") return; var c = Number(a[1]), r = ((c >> 16) & 255) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255, lum = .299 * r + .587 * g + .114 * b;
    if (lum < .55) { var t = Math.min(.7, (.55 - lum) * 1.4); r += (1 - r) * t; g += (1 - g) * t; b += (1 - b) * t; }
    outlet(2, "accent", Math.round(r * 1000) / 1000, Math.round(g * 1000) / 1000, Math.round(b * 1000) / 1000);
}


// ---- messages and the lock
function note(msg, ms) { outlet(2, "warn", msg); if (wt) wt.cancel(); wt = later(function () { wt = null; if (!armed) outlet(2, "warn"); }, ms || 3000); }
function lockmsg() { note("Locked. Press Unlock in the big window to edit"); }
function setlock(v) { if (v === locked) return; locked = v; outlet(0, "readonly", v ? 1 : 0); outlet(5, "lock", v ? "Unlock" : "Lock"); outlet(4, "lock", v ? 1 : 0); }
function locktoggle() { setlock(!locked); save(); }
function apply() { outlet(0, "set", cur); outlet(2, "render", cur); save(); }
function add(text, gap) { var s = cur.replace(/\s+$/, ""); cur = s ? s + (gap ? "\n\n" : "\n") + text : text; apply(); }

// ---- tick boxes you click in the strip: the viewer sends the line number
function toggle(n) {
    if (locked) { lockmsg(); return; }
    var L = cur.split(/\r\n|\r|\n/), k = Number(n), m = /^(\s*[-*]\s+\[)( |x|X)(\].*)$/.exec(L[k] || ""); if (!m) return;
    L[k] = m[1] + (m[2] === " " ? "x" : " ") + m[3]; cur = L.join("\n"); apply();
}

// ---- layer notes: the track's name picks them (auto-fill once, when the notes are empty), or pick one in the big window
var RULES = [[/mastering/, "Mastering checklist"], [/^mix$|mixing|mix check/, "Mixing checklist"], [/^tops\b|tops group/, "Tops group"], [/top\s*kick|kick\s*top|^top$/, "Top kick"], [/punch/, "Punch"], [/rumble/, "Rumble"], [/grit/, "Grit"], [/closed|clsd|c\.?\s?hat|^ch\b/, "Closed Hat"], [/open|o\.?\s?hat|^oh\b/, "Open Hat"], [/clap/, "Clap"], [/perc/, "Percs"], [/ride\s*2|ride2/, "Ride 2"], [/ride/, "Ride 1"], [/synth/, "Synths group"], [/^fx\b|fx group|^effects?$/, "FX group"], [/kick/, "Kick group"], [/drums?\b/, "Drums group"], [/master/, "Master"]];
function find(name) { var i; for (i = 0; i < LAYERS.length; i++) if (LAYERS[i][0] === name) return i; return -1; }
function guess(n) { var i; n = String(n).toLowerCase(); for (i = 0; i < RULES.length; i++) if (RULES[i][0].test(n)) return find(RULES[i][1]); return -1; }
function autofill() {
    if (auto || cur || locked || !LAYERS.length) return; var k = guess(tname); if (k < 0) return;
    auto = true; li = k; layershow(); cur = LAYERS[k][1]; apply();
}
function layershow() { if (LAYERS.length) outlet(5, "layer", LAYERS[li][0].replace(/ /g, String.fromCharCode(160))); }
function layerstep(d) { if (!LAYERS.length) return; li = (li + Number(d) + LAYERS.length) % LAYERS.length; layershow(); }
function layerinsert() { if (locked) { lockmsg(); return; } if (LAYERS.length) add(LAYERS[li][1], true); }

// ---- stamp: date, tempo and (if Live's scale is on) the key
function stamp() {
    if (locked) { lockmsg(); return; }
    var d = new Date(), MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], KN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], tempo = "", key = "";
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    try {
        var s = new LiveAPI("live_set"); tempo = " - " + (Math.round(Number(gv(s, "tempo")) * 100) / 100) + " BPM";
        if (Number(gv(s, "scale_mode")) === 1) key = " - " + KN[Number(gv(s, "root_note")) % 12] + " " + gv(s, "scale_name");
    } catch (e) { }
    add("**" + d.getDate() + " " + MN[d.getMonth()] + " " + d.getFullYear() + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()) + "**" + tempo + key, false);
}

// ---- sample log: the file name of every Simpler sample on this track (including inside racks)
function scan(path, depth, out) {
    var api = new LiveAPI(path), n = Number(api.getcount("devices")), i, j;
    for (i = 0; i < n; i++) {
        var dp = path + " devices " + i, d = new LiveAPI(dp);
        if (gv(d, "class_name") === "OriginalSimpler") {
            var sm = new LiveAPI(dp + " sample");
            if (Number(sm.id) > 0) out.push(gv(sm, "file_path").replace(/\\/g, "/").split("/").pop().replace(/\.[A-Za-z0-9]+$/, ""));
        }
        if (depth < 3 && Number(gv(d, "can_have_chains")) === 1) { var nc = Number(d.getcount("chains")); for (j = 0; j < nc; j++) scan(dp + " chains " + j, depth + 1, out); }
    }
}
function samples() {
    if (locked) { lockmsg(); return; }
    var out = [], i, L = [];
    if (!trackPath) { note("Can't find this device's track"); return; }
    try { scan(trackPath, 0, out); } catch (e) { note("Could not read the samples: " + e, 5000); return; }
    if (!out.length) { note("No Simpler samples found on this track"); return; }
    for (i = 0; i < out.length; i++) L.push("- Sample: " + out[i]);
    add(L.join("\n"), false);
}

// ---- export: every Notes device in the set writes its text to a shared store; Export all joins them into one text file
function register() {
    try { if (!G || !myid) return; G["t" + myid] = cur; var l = String(G.ids || "").split(","); if (l.indexOf(myid) < 0) { l.push(myid); G.ids = l.join(","); } } catch (e) { }
}
function unregister() { try { if (!G || !myid) return; var l = String(G.ids || "").split(","), k = l.indexOf(myid); if (k >= 0) { l.splice(k, 1); G.ids = l.join(","); G["t" + myid] = ""; } } catch (e) { } }
function notifydeleted() { unregister(); }
function freebang() { unregister(); }
function exportall() {
    register(); if (!G) { note("Export is not available here"); return; }
    var ids = String(G.ids || "").split(","), keep = [], items = [], i, out = [];
    for (i = 0; i < ids.length; i++) {
        if (!ids[i]) continue;
        try {
            var p = String(new LiveAPI("id " + ids[i]).path).replace(/"/g, ""); if (!p) continue; keep.push(ids[i]);
            var m = /^live_set (?:(tracks|return_tracks) (\d+)|(master_track))/.exec(p), nm = "Notes", k = 9999;
            if (m) { var tp = m[3] ? "live_set master_track" : "live_set " + m[1] + " " + m[2]; nm = gv(new LiveAPI(tp), "name"); k = (m[3] ? 2 : m[1] === "tracks" ? 0 : 1) * 1000 + Number(m[2] || 0); }
            items.push({ k: k, n: nm, t: String(G["t" + ids[i]] || "") });
        } catch (e) { }
    }
    G.ids = keep.join(",");
    items.sort(function (a, b) { return a.k - b.k; });
    for (i = 0; i < items.length; i++) if (!blank(items[i].t)) out.push("=== " + items[i].n + "\n" + items[i].t.replace(/\s+$/, "") + "\n");
    if (!out.length) { note("There are no notes to export"); return; }
    exportText = out.join("\n"); outlet(6, "bang");
}
function savepath() {
    var a = [], i, p; for (i = 0; i < arguments.length; i++) a.push(String(arguments[i])); p = a.join(" ");
    if (!p || p === "cancel") return; if (!/\.[A-Za-z0-9]+$/.test(p)) p += ".txt";
    try { var f = new File(p, "write", "TEXT"); if (!f.isopen) throw "could not open the file"; f.eof = 0; f.writestring(exportText); f.close(); note("Saved " + p.replace(/\\/g, "/").split("/").pop(), 5000); } catch (e) { note("Export failed: " + e, 6000); }
}
