=== Top kick
# Top kick
**Job:** click and top end on top of Punch
- Find: `kick` + `top or click or hit`
- Never: `loop, rumble, sub, bass, tail`
- High-pass 90 to 100 Hz. Nothing below that
- Macros: Click, Length, Drive, Tone, Tune
- Not ducked. Nothing sidechains this layer
- [ ] Spectrum is empty below 90 Hz
- [ ] Soloed with Punch, they add to each other
=== Punch
# Punch
**Job:** the main punch. The sidechain trigger
- Find: `kick` + `punch or hard or tight`
- Never: `loop, rumble, tail, long`
- Full range. Boxy: cut 2 to 3 dB at 250 to 400 Hz
- **Only this track drives the sidechain** (Pro-C 2, Pre FX)
- [ ] Short enough to clear the rumble
- [ ] Peaks match Top kick, not louder than it by ear
=== Rumble
# Rumble
**Job:** the tail that fills the gaps between kicks
- Find: `rumble or sub or tail`
- Never: `loop, hat, top`
- High-pass 35 Hz, low-pass 150 Hz. Mono
- Pro-C 2 from Punch: 4:1, attack 0 to 1 ms, release 90 to 100 ms
- Own group. Not inside the Kick group
- [ ] Tuned to the track key
- [ ] Gone while the kick hits
=== Grit
# Grit
**Job:** dirty texture on the kick tail and upper mids
- Find: `grit or dirt or noise or distort`
- Never: `loop, full`
- Band-pass 300 Hz to 5 kHz. Saturator drive 8 to 12 dB
- Macro **Grit** = Saturator dry/wet. Raise it in builds
- Pro-C 2 from Punch
- [ ] Adds nothing below 300 Hz
=== Closed Hat
# Closed Hat
**Job:** the steady tick
- Find: `closed or hat or chh`. Never: `open, loop, ride`
- High-pass 500 Hz. Pan 10% left
- Part of the Tops group (sidechained there)
- [ ] Short and dry. No ring
=== Open Hat
# Open Hat
**Job:** the off-beat lift
- Find: `open or ohh`. Never: `closed, loop, ride`
- High-pass 400 Hz. Pan 10% right
- Part of the Tops group
- [ ] Ring ends before the next kick
=== Clap
# Clap
**Job:** the backbeat accent
- Find: `clap or snare or rim`. Never: `loop, roll`
- High-pass 250 Hz. Centre
- Part of the Tops group
- [ ] Sits behind the kick, not on it
=== Percs
# Percs
**Job:** width and groove
- Find: `perc or tom or shaker or conga`. Never: `kick, loop, sub`
- Utility: width 120 to 140%, Bass Mono on at 150 Hz
- [ ] Wider than the hats, nothing under 150 Hz
=== Ride 1
# Ride 1
**Job:** the sizzle
- Find: `ride`. Never: `crash, loop, bass`
- High-pass 500 Hz. Saturator about 3 dB
- Send A (short reverb) about -18 dB
- Pro-C 2 from Punch (same as Tops group)
- [ ] Brighter than Ride 2
=== Ride 2
# Ride 2
**Job:** the groove under Ride 1
- Find: `ride`. Never: `crash, loop, bass`
- High-pass 500 Hz. Saturator about 3 dB
- Send A about -18 dB. Pro-C 2 from Punch
- [ ] Different rhythm or pitch to Ride 1
=== Tops group
# Tops group
**Job:** hats, clap, percs and rides as one
- Pro-C 2 from Punch: 3:1, attack 1 ms, release 80 ms, 2 to 4 dB
- Auto Filter: low-pass 24 dB, resonance about 15%
- Macro **Pre-drop filter** = its Frequency
- [ ] Ducks with the kick, never pumps
- [ ] Filter fully open by default
=== Kick group
# Kick group
**Job:** Top kick, Punch and the layers as one kick
- Chain: EQ Eight, Glue, Limiter, Saturator, Spectrum
- Glue: 2:1, attack 10 ms, release 0.2 s, 1 to 2 dB
- Limiter: -5 gain, ceiling -1 dB
- Saturator as a clipper: Clip curve, drive 2 to 4 dB
- [ ] Rumble is outside this group
=== Drums group
# Drums group
**Job:** all drums as one
- Glue: 2:1, attack 10 ms, release 0.2 s, 1 to 2 dB
- Limiter after it. Both **bypassed by default**
- [ ] A/B with and without
- [ ] Reference track is outside this group
=== Synths group
# Synths group
**Job:** all synths as one, under the kick
- EQ Eight: high-pass 120 to 150 Hz. Cut 2 dB at 250 to 400 Hz if boxy
- Pro-C 2 from Punch: 4:1, attack 0 to 1 ms, release 80 to 100 ms, 4 to 6 dB
- Glue: 2:1, attack 10 ms, release 0.2 s, 1 to 2 dB
- Saturator: soft sine, drive 2 to 4 dB, dry/wet about 30%
- Auto Filter: low-pass 24 dB, resonance about 15%
- Utility: Bass Mono at 150 Hz, width 100 to 120%, gain -18 dB
- Macros: **Duck**, **Filter**, **Drive**, **Width**
- No reverb or delay here. Use the returns
- [ ] Solo with Punch: kick cuts through, no gap in the low end
- [ ] Filter fully open by default
=== FX group
# FX group
**Job:** risers, impacts and sweeps as one. Keeps the low end clear
- EQ Eight: high-pass 200 Hz. FX never sit under the kick
- Pro-C 2 from Punch: 3:1, attack 1 ms, release 80 ms, 2 to 4 dB
- Saturator: soft sine, drive 1 to 3 dB, dry/wet about 20%
- Utility: Bass Mono at 200 Hz, width 120 to 140%
- Tracks: **riser** (Riser Rack), **impact / downlifter**, **reverse and sweep**
- Macro **Build** = Riser Rack's one knob. Automate it up in builds
- Reverb and delay from the returns, not here
- [ ] Nothing under 200 Hz in the spectrum
- [ ] Gone or ducked on the drop, so the kick lands clean
=== Mixing checklist
# Mixing checklist
**Job:** same order every time
## Set up
- [ ] Every track at -18 dB on its Utility. Nothing in the red
- [ ] Reference track in, level matched, outside the master
## Kick first
- [ ] Top kick, Punch and Rumble balanced on their own
- [ ] Rumble is gone while the kick hits
- [ ] Only Punch drives the sidechain
## Build the mix
- [ ] Tops under the kick, ducked 2 to 4 dB
- [ ] Synths ducked 4 to 6 dB, high-passed at 120 to 150 Hz
- [ ] FX high-passed at 200 Hz, ducked on the drop
## Fix problems
- [ ] Mud: cut 2 to 3 dB at 200 to 400 Hz on the track causing it
- [ ] Harsh: cut 2 to 3 dB at 2 to 5 kHz
- [ ] Only kick and rumble below 100 Hz
## Check
- [ ] Mono: kick and rumble still hit
- [ ] Quiet volume: kick still clear
- [ ] A/B with the reference: kick weight, brightness, width
- [ ] No track clipping. Master peaks at -6 dB or lower before the limiter
=== Mastering checklist
# Mastering checklist
**Job:** light touch. The limiter is last
- [ ] Mix is finished. Master chain bypassed, peaks at -6 dB or lower
- [ ] EQ Eight: high-pass 25 to 30 Hz
- [ ] Glue: 2:1, attack 30 ms, release 0.2 s, 1 to 2 dB
- [ ] Saturator: soft clip, 1 to 2 dB, dry/wet about 30%
- [ ] Utility: Bass Mono at 120 Hz
- [ ] Clipper, then Limiter with ceiling -1 dB
- [ ] Loudness about -7 to -6 LUFS, true peak under -1 dB
- [ ] A/B with the reference at matched loudness: kick, brightness, width
- [ ] Mono check
- **If it pumps or clips:** lower the loudest track, not the limiter
- [ ] Export 24-bit WAV at 44.1 kHz. Dither only when going to 16-bit
- [ ] Listen on phone, headphones and speakers
=== Master
# Master
**Job:** glue and loudness. Keep it light while mixing
- EQ Eight: high-pass 25 to 30 Hz
- Glue: 2:1, attack 30 ms, release 0.2 s, 1 to 2 dB
- Saturator: soft clip, 1 to 2 dB, dry/wet about 30%
- Utility: Bass Mono at 120 Hz
- Clipper then Limiter (ceiling -1 dB)
- **Target:** about -7 to -6 LUFS, true peak under -1 dB
- [ ] Mono check
- [ ] Reference matched for loudness
