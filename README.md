# Ableton Notes (Max for Live)

A small audio-effect device for Ableton Live 12. It keeps notes with a track or rack layer, in a narrow strip, with a big window to write and format them. Audio passes through untouched.

## Preview
The notes area of the strip, drawn by the device's own drawing code (Live's own Big and Clear buttons sit above it and are not shown here).

![Punch layer note in the strip](docs/strip-punch.png) ![Mixing checklist with two boxes ticked](docs/strip-mixing.png)

## Windows and Mac
The same `device/Notes.amxd` works on both. Max for Live devices are not built per system. Copy it into your User Library under Presets > Audio Effects > Max Audio Effect:
- Windows: `C:\Users\<you>\Documents\Ableton\User Library` (or the OneDrive Documents folder if Live uses it)
- Mac: `~/Music/Ableton/User Library`

Then find it in Live under Max for Live, or drag the file onto a track.

## Use
1. Drop `device/Notes.amxd` on any track or inside a rack.
2. Press **Big** to open the editor. Write on the left, see the formatted preview on the right. Drag the window edge to resize it.
3. The format buttons act on your last line: H1, H2, bold, bullet, tick box, Type (amber words), Mark (highlight), Plain.
4. **Clear** asks twice (press again within 4 seconds).

The strip shows the track name and uses the track colour for headers, bullets and lines. Drag in the strip to scroll. Click a tick box (its left edge) in the strip to tick it.

## Big window tools (second row)
- **< Layer >, Insert:** pick one of the 18 layer notes (drums, Synths group, FX group, Mixing and Mastering checklists, Master) and add it at the end.
- **Auto-fill:** a track named Punch, Rumble, Top, Grit, Closed Hat, CH, Open Hat, OH, Clap, Percs, Ride 1, Ride 2, Tops, Kick, Drums or Master gets that layer's notes the first time, if its notes are empty. Clearing stops it coming back.
- **Stamp:** adds the date, time and tempo, and the key if Live's scale is on.
- **Samples:** adds the file name of every Simpler sample on this track, including inside racks.
- **Lock:** stops all edits. A padlock shows in the strip.
- **Export all:** saves the notes from every Notes device in the set into one text file, in track order.

## Writing notes
`# header`, `## smaller header`, `**bold**`, `==highlight==`, `` `words to type` ``, `- bullet`, `- [ ] tick box`.

`notes/layer-notes.md` holds ready-made notes for a drum template (Top kick, Punch, Rumble, Grit, hats, clap, percs, rides, groups, master). Paste a block into the big window.

## Build
`python3 src/build.py out` builds `Notes.amxd` from `src/notes.js`, `src/notes_view.js` and `notes/layer-notes.md`. No Max needed. Tests (need Node; the viewer test needs the `canvas` package): `node tests/test_device.js` and `node tests/test_viewer.js` after a build.

## Status
Tested against a pretend Live and a drawing test. Not yet confirmed in Ableton. Samples, Export all and the key in Stamp use Live and Max features that could not be run here. See CHANGELOG.md.
