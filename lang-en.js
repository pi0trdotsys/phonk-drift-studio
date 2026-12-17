'use strict';
/* English dictionary. Keys must match lang-pl.js (a unit test enforces it). */
Object.assign(DICT.en, {
  'app.title': 'Phonk Drift Studio',
  'kind.intro': 'Intro', 'kind.build': 'Build-up', 'kind.drop': 'Drop', 'kind.break': 'Breakdown', 'kind.outro': 'Outro',
  'kindinfo.intro': 'Quiet and menacing: idle engine, drone, heartbeat, whispers and two throttle blips at the end.',
  'kindinfo.build': 'Rising tension: the car accelerates through gear shifts, a riser grows, the drums roll. The last beat stays empty.',
  'kindinfo.drop': 'The hit: your pattern plays (kick, clap, hi-hats, 808, cowbell). A crash opens it.',
  'kindinfo.break': 'A breather: quiet engine, tyre squeal, whispers. Tension without drums.',
  'kindinfo.outro': 'The car drives away with a Doppler effect and the track fades out.',
  'trk.drums': 'Drums', 'trk.bass': '808', 'trk.cow': 'Cowbell', 'trk.car': 'Car', 'trk.atm': 'Ambience', 'trk.master': 'Master',
  'unit.bars.one': '{n} bar', 'unit.bars.other': '{n} bars',

  'menu.file': 'File', 'menu.edit': 'Edit', 'menu.view': 'View', 'menu.presets': 'Presets', 'menu.help': 'Help',
  'menu.new': 'New project', 'menu.save': 'Save project (.json)', 'menu.open': 'Open project…', 'menu.share': 'Copy project link', 'menu.export': 'Export WAV…',
  'menu.undo': 'Undo', 'menu.redo': 'Redo', 'menu.copysec': 'Copy section', 'menu.pastesec': 'Paste section', 'menu.dupsec': 'Duplicate section', 'menu.delsec': 'Delete section',
  'menu.moveleft': 'Move section left', 'menu.moveright': 'Move section right', 'menu.loopsec': 'Loop this section', 'menu.clearrange': 'Clear loop range', 'menu.random': 'Randomise pattern',
  'menu.language': 'Language', 'menu.theme': 'Theme', 'theme.auto': 'Match system', 'theme.dark': 'Dark', 'theme.light': 'Light',
  'menu.zoomin': 'Zoom in timeline', 'menu.zoomout': 'Zoom out timeline', 'menu.zoomfit': 'Fit to window',
  'menu.tutorial': 'Tutorial', 'menu.qc': 'Track quality check', 'menu.keys': 'Keyboard shortcuts',

  'lbl.bar': 'BAR', 'lbl.time': 'TIME', 'lbl.tempo': 'TEMPO', 'lbl.key': 'KEY', 'lbl.section': 'SECTION', 'lbl.out': 'OUTPUT',
  'lbl.bpm': 'Tempo in BPM', 'lbl.keyl': 'Key', 'lbl.loop': 'Loop mode', 'lbl.library': 'Library', 'lbl.mixer': 'Mixer',
  'loop.song': 'Loop: song', 'loop.section': 'Loop: section', 'loop.range': 'Loop: range', 'loop.off': 'No loop',
  'loop.start': 'Loop start: bar {bar}. Arrow keys move it', 'loop.end': 'Loop end: bar {bar}. Arrow keys move it',
  'key.minor': 'minor', 'proj.name': 'Project name', 'proj.new': 'New project', 'proj.untitled': 'Untitled',
  'btn.export': 'Export WAV', 'btn.addsec': '+ Section', 'btn.addauto': '+ Automation', 'arr.title': 'Arrangement', 'arr.sections': 'Sections',
  'tip.default': 'Hover over an element to see what it does.',
  'tip.stop': 'Stop', 'tip.stopl': 'Stop', 'tip.play': 'Play (Space)', 'tip.pause': 'Pause (Space)',
  'tip.loop': 'Loop mode: whole song, section, the range set on the ruler, or no loop', 'tip.pos': 'Position: bar . beat . sixteenth', 'tip.time': 'Time since the start of the track',
  'tip.tempo': 'Tempo in BPM. Phonk drift: 130–150', 'tip.key': 'Minor key. Transposes the bass, cowbell and drone', 'tip.cursec': 'The section that is playing now',
  'tip.mmeter': 'Output level (master)', 'tip.export': 'Renders the whole track to a WAV file (normalised to -1 dBFS)',
  'tip.addsec': 'Adds a new section at the end of the track', 'tip.addauto': 'Adds an automation lane: a filter or volume that changes over time',
  'tip.zoomin': 'Zoom in (Ctrl/⌘ + wheel, or pinch with two fingers)', 'tip.zoomout': 'Zoom out',
  'tip.mute': 'Mute this track', 'tip.solo': 'Solo: hear only this track', 'tip.pan': 'Pan: {name}', 'tip.db': 'Click to reset to 0 dB',
  'tip.ruler': 'Click: play from this bar. Drag: set the loop range', 'tip.looprange': 'Loop range. Drag the handles to change it',
  'tip.sec': '{name} ({kind}, {bars} bars). Click: select, double-click or Enter: play, drag: reorder, right edge: length',
  'tip.clip.on': '{trk} in section "{sec}": on. Click to toggle.', 'tip.clip.off': '{trk} in section "{sec}": off. Click to toggle.',
  'tip.autolane': 'Click an empty spot to add a point. Drag a point to change it. Double-click removes a point.',
  'tip.preset': 'Loads the tempo, key, pattern and sound',
  'sec.aria': '{name}, {kind}, {bars} bars, section {pos} of {n}', 'clip.aria': '{trk} in section {sec}',
  'mixer.level': 'Level: {name}', 'mixer.pan': 'Pan', 'mixer.mute': 'Mute: {name}', 'mixer.solo': 'Solo: {name}',

  'auto.mlp': 'Master: low-pass filter', 'auto.mhp': 'Master: high-pass filter', 'auto.mvol': 'Master: volume',
  'auto.vol': 'Volume: {name}', 'auto.lp': 'Low-pass: {name}',
  'auto.param': 'Automation parameter', 'auto.addpoint': 'Add point', 'auto.remove': 'Remove automation lane', 'auto.removed': 'Automation lane removed.', 'auto.added': 'Automation lane added: {name}.',
  'auto.point': '{name}, point at bar {bar}, value {val}%. Arrows change it, Delete removes it', 'auto.pointtip': 'Drag it, arrow keys change it, Delete or double-click removes it', 'auto.ptremoved': 'Point removed.',

  'tab.seq': 'Sequencer', 'tab.bass': '808 Bass', 'tab.cow': 'Cowbell', 'tab.sound': 'Sound', 'tab.eq': 'EQ', 'tab.eng': 'Engine', 'tab.sec': 'Section',
  'drum.kick': 'Kick', 'drum.clap': 'Clap', 'drum.hat': 'Hi-hat', 'drum.ohat': 'Open hat',
  'pat.label': 'Pattern', 'pat.choose': 'Choose the pattern for this section', 'pat.chip': 'Pattern {id}, {bars} bars', 'pat.new': 'New pattern (copy of the current one) for this section', 'pat.len': 'Length', 'pat.prev': 'Previous page', 'pat.next': 'Next page',
  'pat.page': 'Page {p} of {n}', 'pat.delete': 'Delete pattern', 'pat.deletetip': 'Deletes this pattern. Sections that used it get the first remaining one', 'pat.usedby': 'Used in: {list}',
  'scale.label': 'Scale', 'scale.phrygian': 'Phrygian', 'scale.minor': 'Natural minor', 'scale.harmonic': 'Harmonic minor', 'scale.dominant': 'Phrygian dominant', 'scale.pentatonic': 'Minor pentatonic',
  'seq.aria': 'Drum sequencer. Arrow keys move, Space toggles a step, V changes the step velocity', 'seq.cell': '{name}, bar {bar}, step {step}: {state}', 'seq.on': 'on', 'seq.off': 'empty', 'seq.vel': 'velocity {v}%',
  'seq.velmode': 'Step velocity', 'seq.velon': 'Velocity mode: clicking changes the hit strength', 'seq.veloff': 'Velocity mode off.', 'seq.swing': 'Swing', 'seq.human': 'Humanise',
  'tip.velmode': 'On: clicking a step changes its strength (100, 65, 35%, off). Shortcut: V', 'tip.swing': 'Delays every second sixteenth for a looser, swinging groove', 'tip.human': 'Random but repeatable variation in timing and strength so it sounds less mechanical',
  'hint.seq': 'Steps are sixteenth notes. Click or drag to paint. In velocity mode a click changes the step strength. In hi-hat roll mode (or with R) a click packs two to six fast hits into a hi-hat step. Kick and clap trigger the sidechain on the bass. The pattern plays in sections with the Drums layer on (Build-up has its own rising drums).',
  'hint.bass': 'Only notes from the chosen scale. A note lasts until the next one. Click an empty cell to add a note, click a note to remove it. From the keyboard: arrows and Space. A semitone above the root builds unease.',
  'hint.cow': 'A short, repeating phrase works best: 3–6 notes per bar. Click a cell to add a note, click again to remove it. From the keyboard: arrows and Space.',
  'roll.aria': 'Piano roll: {track}. Arrow keys move the cursor, Space adds or removes a note', 'roll.focus': 'Piano roll. Arrow keys move the cursor, Space adds or removes a note.',
  'roll.pos': '{note}, bar {bar}, step {step}: {state}', 'roll.has': 'has a note', 'roll.empty': 'empty', 'roll.added': 'Added {note}, bar {bar}, step {step}', 'roll.removed': 'Removed {note}, bar {bar}, step {step}',
  'dev.bass': '808 Bass', 'dev.cow': 'Cowbell FX', 'dev.char': 'Character',
  'bass.type': '808 type', 'bass.classic': 'Classic', 'bass.sub': 'Sub', 'bass.punch': 'Punch', 'bass.growl': 'Growl',
  'bass.classic.tip': 'A round sine with a little drive', 'bass.sub.tip': 'A clean, long sub with no distortion', 'bass.punch.tip': 'Short, with a click and a pitch drop at the start', 'bass.growl.tip': 'A sine plus two detuned saws: a snarling, aggressive bass',
  'k.decay': 'Decay', 'k.drive': 'Drive', 'k.glide': 'Glide', 'k.delay': 'Delay', 'k.verb': 'Reverb', 'k.unsettle': 'Unease', 'k.sc': 'Sidechain', 'k.sat': 'Saturation',
  'tip.k.decay': 'How long the bass rings out. Longer = heavier bass', 'tip.k.bdrive': 'Distortion: adds harmonics so the bass is audible on small speakers', 'tip.k.glide': 'Pitch slide between consecutive bass notes',
  'tip.k.delay': 'Ping-pong delay every 3 sixteenths', 'tip.k.verb': 'Amount of reverb on the cowbell', 'tip.k.unsettle': 'A beating semitone in the drone, a tritone choir and whispers', 'tip.k.sc': 'Bass, cowbell and ambience make room for the kick', 'tip.k.sat': 'Soft overdrive on the whole mix (master)',
  'hint.sound': 'Drag a knob up or down (Shift = fine), the mouse wheel and arrow keys work too, double-click resets to the default.',
  'eq.hp': 'Low cut', 'eq.lo': 'Low', 'eq.mid': 'Mid', 'eq.hi': 'High', 'eq.lp': 'High cut',
  'tip.eq.hp': 'Cuts bass below this frequency (Hz)', 'tip.eq.lo': 'Low shelf (120 Hz), dB', 'tip.eq.mid': 'Midrange (1 kHz), dB', 'tip.eq.hi': 'High shelf (6 kHz), dB', 'tip.eq.lp': 'Cuts treble above this frequency (Hz)',
  'hint.eq': 'Every track has its own EQ: a high-pass filter, three bands and a low-pass filter. Double-click a knob to reset it. Cut the lows from the cowbell and ambience to make room for the bass.',
  'eng.type': 'Engine type', 'eng.v6': 'V6', 'eng.v8': 'V8', 'eng.i4': 'Inline 4', 'eng.v12': 'V12', 'eng.rotary': 'Rotary',
  'eng.v6.tip': 'A tidy, compact sound (default)', 'eng.v8.tip': 'Low, burbling, American', 'eng.v12.tip': 'Smooth, high, exotic', 'eng.i4.tip': 'Thin, screaming up the revs like a VTEC', 'eng.rotary.tip': 'The rough, high-pitched scream of a rotary',
  'eng.tach': 'Engine tachometer', 'msg.engine': 'Engine: {name}. The change applies from the next section with the car.',
  'pad.rev': 'REV', 'pad.blow': 'Blow-off', 'pad.screech': 'Tyre squeal', 'pad.pops': 'Pops', 'pad.whisper': 'Whisper', 'pad.crash': 'Crash', 'pad.hit': 'Cowbell', 'pad.hold': 'hold',
  'padtip.rev': 'Hold: the engine revs up to 7800 rpm. Release: blow-off and exhaust pops', 'padtip.blow': 'The hiss of the turbo blow-off valve', 'padtip.screech': 'Tyres squealing in a slide', 'padtip.pops': 'Exhaust pops on engine braking',
  'padtip.whisper': 'A whisper with reverb (random direction)', 'padtip.crash': 'Crash cymbal', 'padtip.hit': 'A single cowbell hit',
  'hint.eng': 'The tachometer shows the engine revs from the track and from the REV pad. In the track the engine plays in sections with the Car layer: idle in the Intro, accelerating in the Build-up, tyre squeal in the Breakdown, driving away in the Outro. We usually turn it off in the drop because it takes up the bass range. Every section can have its own car scene (start-up, drift, pass-by, rev limiter, launch control, downshifts, donuts), set in the Section tab. Pick the engine (Supra, Skyline, AE86, RX-7, V8...) from the list.',
  'sec.name': 'Name', 'sec.kind': 'Type', 'sec.len': 'Length', 'sec.less': 'Fewer bars', 'sec.more': 'More bars', 'sec.pattern': 'Pattern', 'sec.layers': 'Layers', 'sec.what': 'What it does', 'sec.actions': 'Section', 'sec.options': 'Options',
  'sec.play': 'Play from this section', 'sec.loop': 'Loop', 'sec.copy': 'Copy', 'sec.dup': 'Duplicate', 'sec.del': 'Delete',
  'opt.fill': 'bass fill at the end of a drop', 'opt.roll': 'hi-hat roll every 4 bars',

  'br.presets': 'Presets', 'br.patterns': 'Patterns', 'br.random': 'Randomise pattern', 'br.empty': 'Empty pattern', 'br.default': 'Default pattern', 'br.tutorial': 'Tutorial',
  'br.tutnote': 'Interactive lessons. Each one highlights the relevant element and can do the step for you.',

  'msg.lang': 'Language changed.', 'msg.newproj': 'New, empty project.', 'msg.saved': 'Project saved to a file.', 'msg.opened': 'Opened project: {name}', 'msg.undone': 'Undone.', 'msg.redone': 'Redone.',
  'msg.nothingundo': 'Nothing to undo.', 'msg.nothingredo': 'Nothing to redo.', 'msg.offline': 'Ready to work offline.',
  'msg.exported': 'Exported {dur} s. Peak before normalisation: {peak} dBFS.', 'msg.cancelled': 'Export cancelled.',
  'msg.copied': 'Copied section "{name}".', 'msg.nothingpaste': 'The section clipboard is empty. Copy a section first (Ctrl/⌘+C).', 'msg.pasted': 'Section pasted.', 'msg.toomany': 'The project already has the maximum number of sections (64).',
  'msg.onesec': 'A project needs at least one section.', 'msg.deleted': 'Section deleted.', 'msg.moved': 'Section "{name}" is now at position {pos} of {n}.', 'msg.looprange': 'Loop: bars {a}–{b}.',
  'msg.patnew': 'New pattern {id}.', 'msg.toomanypat': 'At most 12 patterns.', 'msg.patdeleted': 'Pattern {id} deleted.', 'msg.scale': 'Scale: {name}. Notes snapped to the scale.',
  'msg.cleared': 'Pattern cleared.', 'msg.preset': 'Loaded preset: {name}', 'msg.random': 'Generated a new pattern (seed {seed}).',
  'msg.linkcopied': 'Project link copied ({n} characters).', 'msg.sharedopened': 'Opened the project from the link.',
  'err.notproject': 'this is not a Phonk Studio project', 'err.open': 'Could not open the project: {msg}', 'err.render': 'Render error: {msg}', 'err.share': 'Could not create the link: {msg}', 'err.badlink': 'The project link is damaged or too large.',

  'dlg.close': 'Close', 'dlg.cancel': 'Cancel', 'dlg.keys': 'Keyboard shortcuts',
  'busy.schedule': 'Arranging notes…', 'busy.render': 'Rendering the track…',
  'share.title': 'Project link', 'share.manual': 'The browser did not allow copying automatically. Copy the link by hand:',
  'share.open.title': 'Open the project from the link?', 'share.open.body': 'The link contains the project "{name}" ({bpm} BPM, {bars} bars). Opening it replaces the current project, but you can undo it (Ctrl/⌘+Z).', 'share.open.yes': 'Open project',
  'k.space': 'Play / pause', 'k.undo': 'Undo', 'k.redo': 'Redo', 'k.copy': 'Copy, paste, duplicate the selected section', 'k.move': 'Move the selected section left or right', 'k.zoom': 'Timeline zoom (on a touch screen: two fingers)',
  'k.rev': 'Hold: rev the engine (REV)', 'k.fx': 'Pads: blow-off, tyre squeal, pops, gear shift, burble, start-up, pass-by and other car effects, whisper, crash, cowbell', 'k.grid': 'Sequencer: arrows, Space = toggle a step, V = step velocity', 'k.fine': 'Fine moves of knobs and faders',

  'tut.title': 'Tutorial', 'tut.lesson': 'Lesson {i} of {n}', 'tut.done': '✓ done', 'tut.close': 'Close the tutorial', 'tut.prev': 'Back', 'tut.next': 'Next', 'tut.finish': 'Finish', 'tut.ok': 'Done.', 'tut.finished': 'Tutorial finished. Good luck!',
  'qc.allok': 'All good. The track follows the rules of the genre.', 'qc.some': '{n} of {total} rules met.', 'qc.note': 'These are not rigid rules. Phonk likes to break them, but do it on purpose.', 'qc.pass': 'Passed', 'qc.fail': 'Needs work',
  'qc.tempo.t': 'Tempo 130–150 BPM', 'qc.tempo.h': 'Phonk drift sits in this range. Slower: Memphis, faster: more euro-dance.',
  'qc.parts.t': 'There is an intro, a drop and an outro', 'qc.parts.h': 'A track needs a beginning, a climax and an ending. Add the missing section in the Arrangement window.',
  'qc.prebuild.t': 'Every drop is preceded by a build-up or breakdown', 'qc.prebuild.h': 'Without a build the drop has no impact. Put a Build-up section before it.',
  'qc.dropbars.t': 'Drops add up to at least 8 bars', 'qc.dropbars.h': 'A drop that is too short has no time to hit. Aim for 8 bars per drop.',
  'qc.length.t': 'Length 0:40–3:00 (now {len})', 'qc.length.h': 'A track that is too short is a sketch, one that is too long loses tension unless the arrangement changes.',
  'qc.kick.t': 'Kick: on the downbeat and 3–8 hits per bar', 'qc.kick.h': 'A kick on the first step gives an anchor, the rest should be syncopated but not dense.',
  'qc.clap.t': 'Clap on beats 2 and 4', 'qc.clap.h': 'This is the genre\'s "snare": steps 5 and 13 of the first bar.',
  'qc.hat.t': 'Hi-hats keep the pulse (≥12 per bar)', 'qc.hat.h': 'Dense hi-hats carry the groove and leave room for rolls.',
  'qc.bassroot.t': 'The 808 starts on the root', 'qc.bassroot.h': 'The first bass note = the tonic (F). The rest can go up or a semitone higher.',
  'qc.bassn.t': 'The 808 has 2–6 notes per bar', 'qc.bassn.h': 'Bass is the foundation, not a melody. Fewer notes = more room for the sub.',
  'qc.cown.t': 'Cowbell: 3–8 notes per bar', 'qc.cown.h': 'A short, repeating phrase sticks in the memory. Too many notes blur the motif.',
  'qc.unsettle.t': 'Unease ≥ 0.8', 'qc.unsettle.h': 'The beating semitone, tritone choir and whispers create the mood. Raise the knob in the Sound tab.',
  'qc.sc.t': 'Sidechain ≥ 0.4', 'qc.sc.h': 'Bass and ambience must give way to the kick, otherwise the mix "floats".',
  'qc.ms.t': 'No track is muted or soloed', 'qc.ms.h': 'Clear M and S before exporting, or they end up in the file.',
  'qc.master.t': 'Master no higher than 0 dB', 'qc.master.h': 'Leave headroom. The export normalises to -1 dBFS anyway.',
  'qc.dropcar.t': 'The Car layer is off in drops', 'qc.dropcar.h': 'The engine overlaps the bass range. Keep it for the intro, build-up, breakdown and outro.',

  'les.intro.title': 'How phonk drift works', 'les.intro.body': `<p>Phonk drift is a <b>dark, hypnotic</b> genre: a heavy 808 bass, a repeating cowbell melody, lots of silence and car sounds. Here you build it from layers: <b>drums, 808, cowbell, car and ambience</b>, then add <b>lead, keys, vocal and transitions</b> to make a full track.</p>
      <div class="why">Rule no. 1: <b>few notes, lots of character</b>. Phonk tracks keep one short phrase and only change the tension around it.</div>
      <p>This tutorial has {n} short lessons. In each one I highlight the element it is about and suggest what to do. In most lessons you can click the action button and see the effect.</p>`,
  'les.tempo.title': 'Tempo and key', 'les.tempo.act': 'Set 140 BPM, F minor', 'les.tempo.body': `<p>Set the <b>tempo to 130–150 BPM</b>. The standard is 140: fast enough to drive, slow enough to give the bass room.</p>
      <p>A <b>minor</b> key gives a dark mood. The default is F minor: F is a very low, "belly" note for an 808. For smaller speakers pick a higher key (e.g. G or A).</p>
      <div class="why">Choose the 808 pitch to suit the speakers: below about 40 Hz a laptop or phone will not play it, although headphones will.</div>`,
  'les.struct.title': 'Track structure', 'les.struct.act': 'Load a proven structure', 'les.struct.body': `<p>A good track has an <b>arc of tension</b>. A pattern that works:</p>
      <ul><li><b>Intro</b> (4 bars): silence, idle, whispers</li><li><b>Build-up</b> (4): the car accelerates, tension rises</li><li><b>Drop</b> (8): full energy, the bass and drums come in</li><li><b>Breakdown</b> (4): a breather, tyre squeal</li><li><b>Build-up 2 → Drop 2</b>: a stronger repeat</li><li><b>Outro</b>: the car drives away</li></ul>
      <div class="why">A drop only works when it is <b>quieter before it</b>. Tension is contrast, not loudness.</div>
      <p>Click a clip to turn a layer on or off in a section. Drag the right edge of a section to change its length, or the section itself to reorder. Double-click starts playback.</p>`,
  'les.drums.title': 'Drums', 'les.drums.act': 'Insert a drum pattern', 'les.drums.body': `<p>Steps are sixteenth notes: <b>4 steps = 1 beat</b>. The rules:</p>
      <ul><li><b>Clap</b> on beats 2 and 4 (steps 5 and 13)</li><li><b>Kick</b> on the "one" plus syncopated hits between the claps</li><li><b>Hi-hats</b> on every step, this gives the pulse</li><li><b>Open hat</b> once at the end of the bar, as a "breath"</li></ul>
      <div class="why">Do not put a kick where the 808 plays if you want to avoid mud. The kick is short, the 808 long, and the sidechain makes room.</div>
      <p>The <b>Step velocity</b> button (key <kbd>V</kbd>) changes the hit strength: quiet hi-hats between strong ones give a "breathing" groove. Swing and Humanise loosen a stiff rhythm.</p>`,
  'les.bass.title': '808 bass', 'les.bass.act': 'Insert a starter bassline', 'les.bass.body': `<p>The bass is the <b>foundation of the track</b>. The rules:</p>
      <ul><li>Start on the <b>root</b> (the lowest note, F)</li><li>Play <b>2–6 notes per bar</b>. A note lasts until the next one</li><li>A semitone above the root (F → F#) <b>creates unease</b></li><li>The last note of the bar can jump up, a hint of the repeat</li></ul>
      <div class="why">If the bass is too dense it sounds like "buzzing". Let it ring.</div>
      <p>Click an empty cell to add a note, click the start of a note to remove it. In the Sound tab you pick the 808 type (Classic, Sub, Punch, Growl), and above the piano roll the scale.</p>`,
  'les.cow.title': 'Cowbell melody', 'les.cow.act': 'Insert a starter melody', 'les.cow.body': `<p>The cowbell is the <b>hook</b> that stays in your head. The rules:</p>
      <ul><li><b>3–8 notes per bar</b>, a short repeating phrase</li><li>Stick to notes of the scale: the root, the semitone, the fourth</li><li>A <b>3-3-2</b> rhythm (steps 1, 4, 7) sounds like "drifting"</li><li>Reverb and delay (in the Sound tab) add depth</li></ul>
      <div class="why">Let the cowbell play <b>the same phrase through the whole drop</b>. Changes come from adding and removing layers, not from changing notes.</div>`,
  'les.engine.title': 'Engine and car', 'les.engine.body': `<p>Car sounds are a <b>seasoning, not the main dish</b>. They come in where the drums are silent:</p>
      <ul><li><b>Intro</b>: idle and two throttle blips</li><li><b>Build-up</b>: accelerating through gear shifts</li><li><b>Breakdown</b>: tyre squeal</li><li><b>Outro</b>: driving away with a Doppler effect</li></ul>
      <div class="why">Turn off the "Car" layer in the drop. The engine takes the same range as the bass and makes a mess.</div>
      <p><b>Try it now:</b> hold the <b>REV</b> pad (or key <kbd>R</kbd>) and then release: you will hear the turbo blow-off and exhaust pops. You pick the engine type (V6, V8, inline 4, V12, rotary) above the pads.</p>`,
  'les.sound.title': 'Unease and sound', 'les.sound.act': 'Raise the unease', 'les.sound.body': `<p>Unease comes from three things:</p>
      <ul><li><b>The semitone</b>: a drone of two notes a minor second apart that beats and grates</li><li><b>The tritone</b>: an F + Gb + B choir, an interval once called "the devil's"</li><li><b>Whispers</b> in the reverb, at the edge of hearing</li></ul>
      <p>The <b>Unease</b> knob strengthens all three at once. For the <b>bass</b> move Drive (audibility on small speakers) and Decay (note length).</p>
      <div class="why">Drag a knob up or down, Shift = fine, double-click = default value.</div>`,
  'les.vary.title': 'Variations, loops and automation', 'les.vary.body': `<p>The second drop does not have to sound like the first:</p>
      <ul><li><b>Patterns</b>: in the Sequencer tab click <b>+</b> to make a new pattern for the selected section. A pattern can be 1, 2, 4 or 8 bars</li><li><b>Loop</b>: drag across the ruler to set a range to practise on</li><li><b>Automation</b>: <b>+ Automation</b> adds a lane where you draw a filter or volume change over time, e.g. a filter that opens before the drop</li><li><b>Copy/paste</b>: Ctrl/⌘+C, V, D on the selected section. Drag sections to reorder them</li></ul>
      <div class="why">A filter that <b>opens</b> through the build-up is the cheapest way to create tension.</div>`,
  'les.mix.title': 'Mix', 'les.mix.body': `<p>A mix is an <b>order of importance</b>. Start with the kick and bass, then add the rest:</p>
      <ul><li><b>Bass</b> and <b>kick</b> are the loudest, but not red</li><li><b>Cowbell</b> sits above them, but not harsh</li><li><b>Ambience</b> is barely audible, so that you only notice it when it is muted</li><li>The meters should reach <b>yellow</b>, rarely red</li></ul>
      <div class="why">Leave headroom: <b>master at 0 dB or lower</b>. The export brings the level to -1 dBFS by itself.</div>
      <p>Use <b>S</b> (solo) to hear one layer and <b>M</b> (mute) to check what is missing. Clear both before exporting. The <b>EQ</b> tab lets you cut the lows from the cowbell and ambience.</p>`,
  'les.export.title': 'Export and sharing', 'les.export.body': `<p>Click <b>Export WAV</b> to render the whole track (with a progress bar) and download a lossless file. Use the WAV for further work, convert it to MP3 for publishing.</p>
      <div class="why"><b>Copyright:</b> every sound here is synthesised, so there are no one else's samples in it. For your own car recordings use only ones you have the rights to.</div>
      <p>Save the project (<b>File → Save project</b>) or copy the <b>project link</b>: the whole track fits in the address, so you can send it to someone.</p>`,
  'les.qc.title': 'Quality check', 'les.qc.body': '',
  /* ===== v4: sound library, new tracks, engines, transitions ===== */
  'trk.lead': 'Lead', 'trk.keys': 'Keys', 'trk.vox': 'Vocal', 'trk.fx': 'Transitions', 'trk.fx.short': 'FX',
  'tab.carfx': 'Car FX', 'tab.lead': 'Lead', 'tab.keys': 'Keys', 'tab.vox': 'Vocal',
  'drum.snare': 'Snare', 'drum.rim': 'Rimshot', 'drum.shaker': 'Shaker', 'drum.perc': 'Percussion',
  'cfx.blow': 'Blow-off', 'cfx.burble': 'Burble', 'cfx.chirp': 'Tyre chirp', 'cfx.shift': 'Gear shift',
  'hint.carfx': 'Car effects played in rhythm: turbo blow-off, a burst of exhaust pops, a short tyre chirp and a gear shift. Step velocity works as in the sequencer. They play in sections with the Car layer on.',
  'hint.lead': 'The lead melody above the cowbell. A note lasts until the next one. Less is more: 3–6 notes per bar, ideally a phrase that answers the cowbell. Pick the sound in the Sound tab.',
  'hint.keys': 'Every note becomes a chord built from degrees of the chosen scale (set the chord type in the Sound tab). A note lasts until the next one. One or two chords per bar are enough.',
  'hint.vox': 'A synthesised voice (formants). Short phrases sound like a vocal sample, long notes like a choir. "Chop" cuts the voice into short hits.',
  'dev.kit': 'Drum kit', 'dev.lead': 'Lead', 'dev.keys': 'Keys', 'dev.vox': 'Vocal',
  'kit.kick': 'Kick', 'kit.snare': 'Snare', 'kit.clap': 'Clap', 'kit.hat': 'Hi-hat', 'kit.perc': 'Percussion',
  'kick.classic': 'Classic', 'kick.punch': 'Punch', 'kick.deep': 'Deep', 'kick.hard': 'Hard', 'kick.soft': 'Soft',
  'snare.tight': 'Tight', 'snare.snap': 'Snap', 'snare.dark': 'Dark', 'snare.trap': 'Trap',
  'clap.classic': 'Classic', 'clap.tight': 'Tight', 'clap.wide': 'Wide', 'clap.trap': 'Trap',
  'hat.crisp': 'Crisp', 'hat.dark': 'Dark', 'hat.metal': 'Metallic', 'hat.air': 'Airy',
  'perc.tom': 'Tom', 'perc.conga': 'Conga', 'perc.bongo': 'Bongo', 'perc.block': 'Block',
  'bass.dist': 'Distorted', 'bass.boom': 'Boom', 'bass.reese': 'Reese', 'bass.fm': 'FM',
  'bass.dist.tip': 'Heavily distorted: audible even on small speakers', 'bass.boom.tip': 'A kick and 808 hybrid: the pitch falls from a high tone, a heavy hit', 'bass.reese.tip': 'Three detuned saws with a moving filter: a wide, dark bass', 'bass.fm.tip': 'A sine with a metallic clank at the start of the note',
  'cow.type': 'Cowbell type', 'cow.classic': 'Classic', 'cow.dark': 'Dark', 'cow.bright': 'Bright', 'cow.bell': 'Bell', 'cow.wood': 'Wood', 'cow.ring': 'Ringing',
  'lead.type': 'Lead type', 'lead.saw': 'Saw', 'lead.square': 'Square', 'lead.pluck': 'Pluck', 'lead.bell': 'Bell', 'lead.sine': 'Sine', 'lead.scream': 'Scream',
  'keys.type': 'Keys type', 'keys.pad': 'Pad', 'keys.epiano': 'E-piano', 'keys.organ': 'Organ', 'keys.strings': 'Strings', 'keys.stab': 'Stab',
  'vox.type': 'Voice type', 'vox.aah': 'Aah', 'vox.ooh': 'Ooh', 'vox.eeh': 'Eeh', 'vox.chop': 'Chop',
  'chord.label': 'Chord', 'chord.single': 'Single note', 'chord.power': 'Power chord', 'chord.triad': 'Triad', 'chord.seventh': 'Seventh', 'chord.sus': 'Sus',
  'k.gate': 'Length', 'tip.k.gate': 'How long a note is held relative to its length on the grid', 'tip.k.sdelay': 'Amount of ping-pong delay on this track', 'tip.k.sverb': 'Amount of reverb on this track',
  'eng.grp.jp': 'Japanese', 'eng.grp.us': 'American', 'eng.grp.eu': 'European', 'eng.grp.gen': 'Generic',
  'eng.ae86': 'Toyota AE86 · 4A-GE (I4)', 'eng.ae86.tip': 'The naturally aspirated four-cylinder from Initial D: thin, tearing, high revs',
  'eng.sr20': 'Nissan Silvia · SR20DET (turbo I4)', 'eng.sr20.tip': 'The drift classic: a turbo four with hiss and quick pops',
  'eng.k20': 'Honda · K20 VTEC (I4)', 'eng.k20.tip': 'Around 5800 rpm the second cam profile kicks in and the sound suddenly brightens',
  'eng.rb26': 'Nissan Skyline GT-R · RB26DETT (twin-turbo I6)', 'eng.rb26.tip': 'A smooth, heavy straight-six with twin turbos and strong pops',
  'eng.jz2': 'Toyota Supra · 2JZ-GTE (turbo I6)', 'eng.jz2.tip': 'The legend: a full, velvety straight-six with a turbo',
  'eng.vr38': 'Nissan GT-R R35 · VR38DETT (twin-turbo V6)', 'eng.vr38.tip': 'A modern V6 with two turbines: thick, technical, decisive',
  'eng.b13': 'Mazda RX-7 · 13B (rotary)', 'eng.b13.tip': 'Twin-rotor: rough, high-pitched, with very loud pops',
  'eng.ej20': 'Subaru Impreza · EJ20 (boxer)', 'eng.ej20.tip': 'The uneven boxer burble, a distinctive firing rhythm',
  'eng.ls3': 'Chevrolet Camaro · LS3 (V8)', 'eng.ls3.tip': 'A low, deep American V8 with an irregular rumble',
  'eng.v8flat': 'Ferrari · flat-plane V8', 'eng.v8flat.tip': 'Flat-plane crank: a high, tearing scream instead of a rumble',
  'eng.flat6': 'Porsche 911 · flat-six', 'eng.flat6.tip': 'The characteristic dry sound of a six-cylinder boxer',
  'eng.v10': 'Lamborghini · V10', 'eng.v10.tip': 'High, tight and sharp, like a small V12',
  'pad.shift': 'Gear shift', 'pad.burble': 'Burble', 'pad.chirp': 'Tyre chirp', 'pad.flutter': 'Flutter', 'pad.burnout': 'Burnout', 'pad.handbrake': 'Handbrake', 'pad.start': 'Start-up', 'pad.passby': 'Pass-by',
  'padtip.shift': 'A gearbox clunk, a hiss and a kick in the revs', 'padtip.burble': 'A burst of exhaust pops', 'padtip.chirp': 'A short tyre chirp as the grip returns', 'padtip.flutter': 'Turbo flutter when you lift off the throttle',
  'padtip.burnout': 'Tyre smoke: a rubbery squeal and hiss', 'padtip.handbrake': 'Handbrake ratchet and a rear slide', 'padtip.start': 'Starter motor, ignition, a rev blip and idle', 'padtip.passby': 'A car driving past with the Doppler effect',
  'sec.car': 'Car scene', 'sec.fx': 'Transitions', 'sec.fxin': 'Effect when the section starts', 'sec.fxout': 'Effect at the end of the section',
  'scene.auto': 'Automatic (by section type)', 'scene.idle': 'Idle', 'scene.start': 'Start-up', 'scene.cruise': 'Cruising', 'scene.pull': 'Acceleration', 'scene.drift': 'Drift', 'scene.passby': 'Pass-by',
  'fxin.none': 'In: none', 'fxin.impact': 'In: impact', 'fxin.crash': 'In: crash', 'fxin.down': 'In: downlifter', 'fxin.boom': 'In: boom',
  'fxout.none': 'Out: none', 'fxout.riser': 'Out: riser', 'fxout.reverse': 'Out: reverse swell', 'fxout.roll': 'Out: snare roll',
  'les.full.title': 'A full track: every layer',
  'les.full.act': 'Load a full track',
  'les.full.body': `<p>So far you have built the skeleton. Now add what turns it into a <b>finished, original track</b>:</p>
      <ul><li><b>Lead</b> and <b>Keys</b>: a melody and chords in the tabs of the same name (sound and chord type in the Sound tab)</li><li><b>Vocal</b>: a synthesised voice, "chop" sounds like a chopped sample</li><li><b>Transitions</b>: in the Section panel pick an effect for the start (impact, downlifter, boom) and the end (riser, reverse swell, snare roll)</li><li><b>Car scene</b>: every section can have its own engine run: start-up, acceleration, drift, pass-by</li><li><b>Engine</b>: Supra, Skyline, RX-7, AE86, V8... each sounds different</li></ul>
      <div class="why">Rule: <b>one thing in the foreground at a time</b>. When the lead plays, the cowbell drops back; in the breakdown only keys and voice remain.</div>
      <p>The "full track" presets in the library show how all the layers fit together.</p>`,
  /* wzory perkusji */
  'dp.label': 'Drum pattern', 'dp.choose': 'Choose…', 'dp.tip': 'Replaces the drum rows of this pattern with a ready-made groove. 808, cowbell and the other tracks stay as they are, and Undo brings the old drums back.', 'dpg.phonk': 'Phonk & drift', 'dpg.trap': 'Trap & hip-hop', 'dpg.club': 'Club & other', 'msg.dp': 'Drum pattern loaded: {name}', 'dp.drift': 'Classic drift', 'dp.touge': 'Touge (aggressive)', 'dp.memphis': 'Memphis', 'dp.halftime': 'Half-time', 'dp.funk': 'Funk (tamborzão)', 'dp.rave': 'Rave (double kick)', 'dp.roll': 'Hi-hat roll', 'dp.dark': 'Dark drift', 'dp.trap': 'Trap', 'dp.traproll': 'Trap with rolls', 'dp.bounce': 'Trap bounce', 'dp.drill': 'Drill', 'dp.plug': 'Plug', 'dp.boombap': 'Boom bap', 'dp.lofi': 'Lo-fi', 'dp.house': 'House 4/4', 'dp.techno': 'Techno', 'dp.dnb': 'Drum & bass', 'dp.garage': 'UK garage 2-step', 'dp.reggaeton': 'Reggaeton (dembow)', 'dp.breakbeat': 'Breakbeat', 'dp.dubstep': 'Dubstep half-time',
  /* wzory basu 808 */
  'bp.label': 'Bass pattern', 'bp.choose': 'Choose…', 'bp.tip': 'Replaces the 808 notes of this pattern with a ready-made line. Notes snap to the current scale, drums and the other tracks stay as they are, and Undo brings the old line back.', 'bpg.phonk': 'Phonk & drift', 'bpg.trap': 'Trap & hip-hop', 'bpg.club': 'Club & other', 'msg.bp': '808 pattern loaded: {name}', 'bp.drift': 'Classic drift', 'bp.touge': 'Touge (driving)', 'bp.memphis': 'Memphis', 'bp.halftime': 'Half-time sub', 'bp.funk': 'Funk (tamborzão)', 'bp.rave': 'Rave pulse', 'bp.gallop': 'Gallop (16ths)', 'bp.dark': 'Dark drift', 'bp.trap': 'Trap', 'bp.climb': 'Trap climb', 'bp.bounce': 'Trap bounce', 'bp.drill': 'Drill', 'bp.plug': 'Plug', 'bp.boombap': 'Boom bap', 'bp.lofi': 'Lo-fi', 'bp.house': 'House offbeat', 'bp.techno': 'Techno rolling', 'bp.dnb': 'Drum & bass', 'bp.garage': 'UK garage 2-step', 'bp.reggaeton': 'Reggaeton (dembow)', 'bp.breakbeat': 'Breakbeat', 'bp.dubstep': 'Dubstep half-time',
  /* v5: biblioteki nut, style, rolle */
  'cp.label': 'Cowbell pattern', 'lp.label': 'Lead pattern', 'kp.label': 'Keys pattern', 'vp.label': 'Vocal pattern', 'np.tip': 'Replaces the notes of this track in the current pattern with a ready-made line. Notes snap to the current scale, the other tracks stay as they are, and Undo brings the old line back.', 'msg.np': 'Pattern loaded: {name}', 'lbl.style': 'Style', 'style.choose': 'Choose…', 'tip.style': 'One pick sets tempo, scale, engine, sounds and the patterns of every track, and the car scene in the drops. It applies to all patterns of the project; Undo brings the previous project back.', 'msg.style': 'Style applied: {name}', 'seq.rollmode': 'Hi-hat roll', 'tip.rollmode': 'Click a hi-hat step to cycle its roll: ×2, ×3, ×4, ×6, then off. A roll packs that many fast hits into the step. Shortcut: R on a focused hi-hat step.', 'seq.roll': 'roll ×{n}', 'cp.drift': 'Classic drift', 'cp.tresillo': 'Tresillo (3-3-2)', 'cp.call': 'Call', 'cp.eighths': 'Eighths', 'cp.sparse': 'Sparse', 'cp.descend': 'Descending', 'cp.gallop': 'Gallop', 'cp.bounce': 'Bounce', 'cp.offbeat': 'Trap offbeat', 'cp.triplet': 'Trap triplets', 'cp.drill': 'Drill', 'cp.house': 'House offbeat', 'cp.techno': 'Techno', 'cp.reggaeton': 'Reggaeton', 'lp.hook': 'Hook', 'lp.siren': 'Siren', 'lp.stab': 'Stabs', 'lp.arp': 'Arpeggio', 'lp.pulse': 'Pulse', 'lp.dark': 'Dark melody', 'lp.pluck': 'Trap pluck', 'lp.bell': 'Bell melody', 'lp.rave': 'Rave stabs', 'lp.acid': 'Acid', 'kp.pad': 'Pad progression', 'kp.prog': 'Chord progression', 'kp.long': 'Long chords', 'kp.memphis': 'Memphis', 'kp.half': 'Half-note chords', 'kp.pluck': 'Plucked chords', 'kp.stabs': 'Chord stabs', 'kp.house': 'House stabs', 'vp.hook': 'Hook', 'vp.chant': 'Chant', 'vp.call': 'Call and response', 'vp.long': 'Long notes', 'vp.chops': 'Chops', 'vp.adlib': 'Ad-lib', 'vp.rise': 'Rising', 'vp.stacc': 'Staccato', 'st.drift': 'Classic drift', 'st.touge': 'Touge', 'st.memphis': 'Memphis', 'st.halftime': 'Half-time', 'st.funk': 'Funk (tamborzão)', 'st.rave': 'Rave', 'st.dark': 'Dark drift', 'st.trap': 'Trap', 'st.drill': 'Drill', 'st.plug': 'Plug', 'st.boombap': 'Boom bap', 'st.house': 'House', 'st.techno': 'Techno', 'st.dnb': 'Drum & bass',
  /* v6: more cars */
  'eng.s2000': 'Honda S2000 · F20C (I4)', 'eng.s2000.tip': 'The 9000 rpm naturally aspirated screamer: thin, bright, with a sharp VTEC kick', 'eng.evo': 'Mitsubishi Evo · 4G63 (I4 turbo)', 'eng.evo.tip': 'Rally turbo four: gritty and lumpy, with turbo whistle and anti-lag pops', 'eng.vq35': 'Nissan 350Z · VQ35DE (V6)', 'eng.vq35.tip': 'Naturally aspirated V6: a full, smooth growl with some weight at the bottom', 'eng.r26b': 'Mazda 787B · R26B (4-rotor)', 'eng.r26b.tip': 'The four-rotor Le Mans Wankel: a piercing scream with almost no bass', 'eng.hemi': 'Dodge Challenger · Hemi (V8)', 'eng.hemi.tip': 'Muscle car: a heavy, lumpy thump and deep bass', 'eng.coyote': 'Ford Mustang · Coyote 5.0 (V8)', 'eng.coyote.tip': 'Modern V8: smoother than the LS3, with a brighter top end', 'eng.hellcat': 'Dodge Hellcat · 6.2 (supercharged V8)', 'eng.hellcat.tip': 'Supercharged V8: fat bass and that signature supercharger whine', 'eng.viper': 'Dodge Viper · 8.4 (V10)', 'eng.viper.tip': 'A huge V10: very low, thick and rumbling', 'eng.audi5': 'Audi RS3 · 2.5 TFSI (I5 turbo)', 'eng.audi5.tip': 'Five-cylinder: an uneven, warbling firing order with a turbo', 'eng.s54': 'BMW M3 E46 · S54 (I6)', 'eng.s54.tip': 'High-revving naturally aspirated six: silky and bright, with a high wail', 'eng.amgv8': 'Mercedes-AMG · 4.0 (twin-turbo V8)', 'eng.amgv8.tip': 'Hot-vee V8: barking and aggressive, full of pops', 'eng.f12': 'Ferrari · V12 (F140)', 'eng.f12.tip': 'Naturally aspirated V12: a long, high wail like opera', 'eng.vr6': 'Volkswagen Golf · VR6', 'eng.vr6.tip': 'Narrow-angle V6: a warm, slightly compressed, distinctive growl', 'eng.w16': 'Bugatti · W16 (quad-turbo)', 'eng.w16.tip': 'Sixteen cylinders and four turbos: a thick, silky roar and a huge whoosh', 'eng.i3': 'Toyota GR Yaris · G16E (I3 turbo)', 'eng.i3.tip': 'Three-cylinder: uneven and chattering, with a turbo',
  'scene.limiter': 'Rev limiter', 'scene.launch': 'Launch control', 'scene.downshift': 'Downshifts (heel-toe)', 'scene.donut': 'Donuts',
  'pad.limiter': 'Rev limiter', 'padtip.limiter': 'The engine bounces off the rev limiter: a fast “bap-bap-bap-bap”', 'pad.launch': 'Launch control', 'padtip.launch': 'Held revs with anti-lag crackle, then a launch with wheelspin', 'pad.downshift': 'Downshifts', 'padtip.downshift': 'Engine braking: a series of downshifts with throttle blips and burble', 'pad.donut': 'Donuts', 'padtip.donut': 'Burning rubber in circles: the tyre squeal travels around the stereo field', 'pad.horn': 'Horn', 'padtip.horn': 'A two-tone car horn', 'pad.siren': 'Siren', 'padtip.siren': 'A police siren with a wailing pitch', 'pad.nitro': 'Nitrous', 'padtip.nitro': 'Nitrous purge hiss and a rising whine', 'pad.door': 'Door', 'padtip.door': 'A car door slam', 'pad.gearwhine': 'Gear whine', 'padtip.gearwhine': 'Straight-cut gearbox: the whine rises with speed',
});
