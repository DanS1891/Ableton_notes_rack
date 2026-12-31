# Changelog

Times are UK time. Newest first.

## 31 Dec 2026, 11:43: preview images
- Two preview images of the strip in the README (docs/strip-punch.png, docs/strip-mixing.png), made by tests/make_previews.js.
- They are drawn by the device's own code, not screenshots from Ableton.

## 31 Dec 2026, 11:41: more layer notes, Windows and Mac
- New layer notes: Synths group, FX group, Mixing checklist, Mastering checklist (18 in all).
- Auto-fill rules added for Synths, FX, Mixing and Mastering track names.
- README now says the one file works on Windows and Mac, with where to put it.
- Offline results this build: device 28 passed, 0 failed; viewer 3 passed, 0 failed.
- Not yet tested in Ableton.

## 28 Dec 2026, 15:27: eight new features
- Click a tick box in the strip to tick it.
- Auto-fill: a track named after a drum layer gets that layer's notes once, if empty.
- Layer picker and Insert in the big window.
- Stamp (date, tempo, key), Samples (Simpler sample names), Lock and Export all (one text file for the set).
- Big window has a second toolbar row; the editor moved down 20 px.
- Saved state also holds the lock and auto-fill flags. Older saves still load.
- Tests added in tests/. Offline results this build: device 28 passed, 0 failed; viewer 3 passed, 0 failed.
- Not yet tested in Ableton.

## 28 Dec 2026, 15:16: first upload
- Notes device: small strip plus a resizable big window with live formatted preview.
- Formatting: headers, bold, bullets, tick boxes, `code`, and ==highlight==. Format buttons act on the last line.
- Clear needs two presses within 4 seconds.
- Strip shows the track name and uses the track colour; scrolls by dragging or wheel (direction inverted), with a wider scroll bar.
- Big window follows its size while open; Fit window forces it, and a red bar says why if it fails.
- Layer notes for a drum template added in `notes/layer-notes.md`.
- Known: not yet tested in Ableton. The Big button had a report of not opening; the strip layout and window check were changed to try to fix it.
