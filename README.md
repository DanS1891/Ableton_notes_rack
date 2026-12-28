# Ableton Notes (Max for Live)

A small audio-effect device for Ableton Live 12. It keeps notes with a track or rack layer, in a narrow strip, with a big window to write and format them. Audio passes through untouched.

## Use
1. Drop `device/Notes.amxd` on any track or inside a rack.
2. Press **Big** to open the editor. Write on the left, see the formatted preview on the right. Drag the window edge to resize it.
3. The format buttons act on your last line: H1, H2, bold, bullet, tick box, Type (amber words), Mark (highlight), Plain.
4. **Clear** asks twice (press again within 4 seconds).

The strip shows the track name and uses the track colour for headers, bullets and lines. Drag in the strip to scroll.

## Writing notes
`# header`, `## smaller header`, `**bold**`, `==highlight==`, `` `words to type` ``, `- bullet`, `- [ ] tick box`.

`notes/layer-notes.md` holds ready-made notes for a drum template (Top kick, Punch, Rumble, Grit, hats, clap, percs, rides, groups, master). Paste a block into the big window.

## Build
`python3 src/build.py <output folder>` builds `Notes.amxd` from `src/notes.js` and `src/notes_view.js`. No Max needed.

## Status
Built and tested against a pretend Live and a drawing test (`src/test_notes.js` needs Node). Not yet confirmed in Ableton. See CHANGELOG.md.
