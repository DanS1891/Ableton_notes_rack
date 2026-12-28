// Notes viewer: draws your notes with headers, bold, bullets and tick boxes. Nothing runs in the background.
// Write: # header, ## smaller header, **bold**, ==highlight==, `words to type`, - bullet, - [ ] tick box. Drag up and down to scroll.
autowatch = 0; inlets = 1; outlets = 1;
mgraphics.init(); mgraphics.relative_coords = 0; mgraphics.autofill = 0;
var banner = "", title = "", locked = false, topY = 0, M = mgraphics, src = "", rows = [], total = 0, scroll = 0, sy = 0, s0 = 0, laid = -1, dragging = false;
var BG = [.055, .055, .055], INK = [.94, .93, .90], DIM = [.66, .65, .62], HOT = [1, .30, .43], ACC = [.78, .09, .24], CODE = [.97, .78, .42];
function render(s) { src = String(arguments.length > 1 ? Array.prototype.slice.call(arguments).join(" ") : s); laid = -1; mgraphics.redraw(); }
function clear() { render(""); }
function header(n) { topY = Number(n) || 0; laid = -1; mgraphics.redraw(); }
function lock(n) { locked = Number(n) > 0; mgraphics.redraw(); }
function settitle() { title = Array.prototype.slice.call(arguments).join(" "); mgraphics.redraw(); }
function vis() { return mgraphics.size[1] - topY; }
function accent(r, g, b) { HOT = [r, g, b]; ACC = [r * .8, g * .8, b * .8]; mgraphics.redraw(); }
function warn() { banner = arguments.length ? Array.prototype.slice.call(arguments).join(" ") : ""; mgraphics.redraw(); }
function onresize() { laid = -1; mgraphics.redraw(); }
function font(z, b) { M.select_font_face("Arial", "normal", b ? "bold" : "normal"); M.set_font_size(z); }
function width(t, z, b) { font(z, b); return M.text_measure(t)[0]; }
function inline(t) {                                  // splits **bold** and `code` into styled pieces
    var out = [], b = false, c = false, h = false, cur = "", i = 0;
    function push() { if (cur) out.push({ t: cur, b: b, c: c, h: h }); cur = ""; }
    while (i < t.length) {
        if (t.substr(i, 2) === "**") { push(); b = !b; i += 2; } else if (t.substr(i, 2) === "==") { push(); h = !h; i += 2; } else if (t.charAt(i) === "`") { push(); c = !c; i++; } else { cur += t.charAt(i); i++; }
    }
    push(); return out;
}
function layout() {
    var W = mgraphics.size[0] - 20, lines = src.split(/\r\n|\r|\n/), y = 4, i, j, k; rows = [];
    for (i = 0; i < lines.length; i++) {
        var ln = lines[i].replace(/\s+$/, ""), z = 10.5, ind = 0, kind = "p", mark = "", body = ln, m;
        if (!ln) { y += 5; continue; }
        if ((m = /^(#{1,3})\s+(.*)$/.exec(ln))) { kind = "h" + m[1].length; body = m[2]; z = m[1].length === 1 ? 13.5 : m[1].length === 2 ? 11.5 : 10.5; if (rows.length) y += 3; }
        else if ((m = /^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/.exec(ln))) { kind = "box"; mark = m[1] === " " ? "o" : "x"; body = m[2]; ind = 14; }
        else if ((m = /^\s*[-*]\s+(.*)$/.exec(ln))) { kind = "li"; mark = "b"; body = m[1]; ind = 12; if (/^\s{2,}/.test(ln)) ind = 24; }
        var pieces = inline(body), words = [], p;
        for (p = 0; p < pieces.length; p++) { var ws = pieces[p].t.split(/(\s+)/); for (k = 0; k < ws.length; k++) if (ws[k]) words.push({ t: ws[k], b: pieces[p].b || kind.charAt(0) === "h", c: pieces[p].c, h: pieces[p].h }); }
        var lh = z + 4, x = ind, row = { y: y, z: z, kind: kind, mark: mark, ind: ind, items: [], line: i }, first = true;
        for (j = 0; j < words.length; j++) {
            var wd = words[j], w = width(wd.t, z, wd.b);
            if (/^\s+$/.test(wd.t)) { if (x > ind) { x += w; if (row.items.length && row.items[row.items.length - 1].h && words[j + 1] && words[j + 1].h) row.items[row.items.length - 1].gap = w; } continue; }
            if (x + w > W && x > ind) { rows.push(row); y += lh; first = false; row = { y: y, z: z, kind: kind, mark: "", ind: ind, items: [], line: i }; x = ind; }
            row.items.push({ x: x, t: wd.t, b: wd.b, c: wd.c, h: wd.h, w: w, gap: 0 }); x += w;
        }
        rows.push(row); y += lh + (kind.charAt(0) === "h" ? 2 : 0);
    }
    total = y + 6; laid = mgraphics.size[1]; scroll = Math.max(0, Math.min(scroll, total - vis()));
}
function paint() {
    var w = mgraphics.size[0], h = mgraphics.size[1], i, j, vh = h - topY; M.set_source_rgba(BG[0], BG[1], BG[2], 1); M.rectangle(0, 0, w, h); M.fill();
    if (laid < 0) layout();
    if (!rows.length) { font(10.5, false); M.set_source_rgba(DIM[0], DIM[1], DIM[2], 1); M.move_to(8, topY + 16); M.text_path("No notes yet."); M.fill(); M.move_to(8, topY + 31); M.text_path("Press Big to write."); M.fill(); }
    for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = r.y + topY - scroll; if (y > h || y + r.z + 6 < topY) continue; var base = y + r.z + 1;
        if (r.mark === "b") { M.set_source_rgba(HOT[0], HOT[1], HOT[2], 1); M.ellipse(7, base - r.z * .55, 4, 4); M.fill(); }
        else if (r.mark === "o" || r.mark === "x") { M.set_source_rgba(HOT[0], HOT[1], HOT[2], 1); M.set_line_width(1); M.rectangle(6.5, base - r.z * .85, 8, 8); M.stroke(); if (r.mark === "x") { M.rectangle(8.5, base - r.z * .85 + 2, 4, 4); M.fill(); } }
        for (j = 0; j < r.items.length; j++) {
            var it = r.items[j], c = r.kind === "h1" ? HOT : r.kind === "h2" ? INK : it.c ? CODE : INK; if (r.kind === "h3") c = DIM;
            if (it.h) { M.set_source_rgba(.98, .78, .25, .95); M.rectangle(6 + it.x, base - r.z - 0.5, it.w + it.gap + 2, r.z + 4.5); M.fill(); c = [.07, .07, .07]; }
            font(r.z, it.b); M.set_source_rgba(c[0], c[1], c[2], 1); M.move_to(7 + it.x, base); M.text_path(it.t); M.fill();
        }
        if (r.kind === "h1") { M.set_source_rgba(ACC[0], ACC[1], ACC[2], .8); M.rectangle(7, base + 3, w - 22, 1); M.fill(); }
    }
    if (topY) {                                           // the strip's header: the track's name, drawn over anything scrolled underneath
        M.set_source_rgba(BG[0], BG[1], BG[2], 1); M.rectangle(0, 0, w, topY); M.fill();
        var nm = title || "Notes"; font(11, true); var mw = w - 8 - (locked ? 14 : 0); while (nm.length > 2 && M.text_measure(nm)[0] > mw) nm = nm.substring(0, nm.length - 1); if (nm !== (title || "Notes")) nm += "...";
        M.set_source_rgba(INK[0], INK[1], INK[2], 1); M.move_to(7, 15); M.text_path(nm); M.fill();
        if (locked) { M.set_source_rgba(HOT[0], HOT[1], HOT[2], 1); M.rectangle(w - 14, 10, 9, 7); M.fill(); M.set_line_width(1.5); M.arc(w - 9.5, 10, 3, Math.PI, 2 * Math.PI, 1); M.stroke(); }
        M.set_source_rgba(.2, .2, .21, 1); M.rectangle(6, topY - 2, w - 12, 1); M.fill();
    }
    if (banner) { M.set_source_rgba(.78, .09, .24, 1); M.rectangle(0, h - 22, w, 22); M.fill(); font(10.5, true); M.set_source_rgba(1, 1, 1, 1); M.move_to(8, h - 7); M.text_path(banner); M.fill(); }
    if (total > vh) { var th = Math.max(26, (vh - 8) * vh / total), ty = topY + 4 + ((vh - 8) - th) * (scroll / (total - vh)); M.set_source_rgba(.2, .2, .21, .8); M.rectangle(w - 8, topY + 2, 6, vh - 4); M.fill(); M.set_source_rgba(.62, .62, .65, .85); M.rectangle(w - 7, ty, 4, th); M.fill(); }
}
function step(d) { scroll = Math.max(0, Math.min(Math.max(0, total - vis()), scroll + d)); mgraphics.redraw(); }
function onclick(x, y) {
    var i, r, ry; dragging = false;
    if (x < 22) for (i = 0; i < rows.length; i++) { r = rows[i]; ry = r.y + topY - scroll; if ((r.mark === "o" || r.mark === "x") && y >= ry - 1 && y <= ry + r.z + 5) { outlet(0, "toggle", r.line); return; } }   // a click on a tick box ticks it
    dragging = true; sy = y; s0 = scroll;
}
function ondrag(x, y) { if (!dragging) return; var mx = Math.max(0, total - vis()); scroll = Math.max(0, Math.min(mx, s0 - (sy - y))); mgraphics.redraw(); }
function onwheel(x, y, dx, dy) { step(dy * 20); }
function onidle() { }
