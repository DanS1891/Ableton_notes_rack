// Notes for Max for Live: a text box that stays with the track. Nothing runs in the background.
autowatch = 0; inlets = 1; outlets = 5;               // 0 = text for the editors, 1 = what to save, 2 = what to draw, 3 = the Clear button's label, 4 = the strip header
var cur = "", tm = null;
function later(fn, ms) { var t = new Task(fn, this); t.schedule(ms); return t; }
function take(t) { t = String(t); if (t === cur) return; cur = t; outlet(2, "render", cur); save(); }
function symbol(s) { take(s); }
function text(s) { take(s); }
function anything() { var a = [messagename], i; for (i = 0; i < arguments.length; i++) a.push(arguments[i]); take(a.join(" ")); }
function save() {
    if (tm) tm.cancel();
    tm = later(function () { tm = null; var t = encodeURIComponent(cur), o = [], i; for (i = 0; i < t.length; i += 1000) o.push("x" + t.substring(i, i + 1000)); if (!o.length) o.push("x"); outlet(1, o); }, 400);
}
function opened() {
    var t = "", i, a = arguments; if (!a.length || String(a[0]).charAt(0) !== "x") return;
    for (i = 0; i < a.length; i++) t += String(a[i]).substring(1);
    try { t = decodeURIComponent(t); } catch (e) { return; }
    if (t === cur) return;                           // our own text coming back: leave the box alone
    cur = t; outlet(0, "set", t); outlet(2, "render", t);
}
function clearnotes() { cur = ""; outlet(0, "clear"); outlet(2, "render", ""); save(); }
var armed = null;
function disarm() { if (armed) armed.cancel(); armed = null; outlet(3, "text", "Clear"); outlet(3, "texton", "Clear"); outlet(2, "warn"); }
// Clear asks twice: the first press only warns, the second (within 4 seconds) deletes
function clearclick() {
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
        sp.message("script", "sendbox", "te2", "presentation_rect", 8, 34, half, s[1] - 44);
        sp.message("script", "sendbox", "vw2", "presentation_rect", 16 + half, 34, s[0] - 24 - half, s[1] - 44);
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
function init() {
    outlet(4, "header", 22);
    try {
        var p = String(new LiveAPI("this_device").path).replace(/"/g, ""), m = /^(live_set (?:tracks|return_tracks) \d+|live_set master_track)/.exec(p);
        if (!m) return; var t = new LiveAPI(m[1]); var id = "id " + String(t.id).replace(/\D/g, ""); obs = new LiveAPI(onname, id); obs.property = "name"; cobs = new LiveAPI(oncolor, id); cobs.property = "color";
    } catch (e) { }
}
function onname(a) { if (a && a[0] === "name") outlet(4, "settitle", a.slice(1).join(" ")); }

// the track's colour drives the headers, bullets and lines. Dark colours are lightened so they stay readable on the black
function oncolor(a) {
    if (!a || a[0] !== "color") return; var c = Number(a[1]), r = ((c >> 16) & 255) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255, lum = .299 * r + .587 * g + .114 * b;
    if (lum < .55) { var t = Math.min(.7, (.55 - lum) * 1.4); r += (1 - r) * t; g += (1 - g) * t; b += (1 - b) * t; }
    outlet(2, "accent", Math.round(r * 1000) / 1000, Math.round(g * 1000) / 1000, Math.round(b * 1000) / 1000);
}
