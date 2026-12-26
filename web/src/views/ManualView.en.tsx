/** English user manual (same sections as the Spanish one in ManualView.tsx). */
import { APP } from "../lib/app-info";
import type { Section } from "./ManualView";

export const SECTIONS_EN: Section[] = [
  {
    title: "What this app is",
    body: (
      <>
        <p>
          <strong>DAW Remote</strong> is a full remote control for <strong>Ableton Live 12</strong> from any device on
          the same WiFi network (iPad, phone, computer). The computer running Live acts as the server; everything else
          is a touch control surface.
        </p>
        <p>
          Requirements: Live open, <code>DAWRemote</code> active as a Control Surface (Preferences → Link / Tempo /
          MIDI), and both devices on the same WiFi, opening <code>http://COMPUTER-IP:39031/</code>.
        </p>
      </>
    ),
  },
  {
    title: "Transport (bottom bar, always visible)",
    body: (
      <>
        <p>
          The bottom bar <strong>never goes away</strong>, whatever view you're in:
        </p>
        <ul>
          <li><strong>◀◀ / ▶▶</strong> — jump to the previous / next locator (cue) in the arrangement.</li>
          <li><strong>STOP (■)</strong> — stops playback.</li>
          <li><strong>PLAY (big ▶)</strong> — play / pause. Lights up green while playing.</li>
          <li><strong>REC (●)</strong> — Live's main record button (record into the arrangement). If the transport is stopped, it starts recording. The red ring blinks while recording.</li>
          <li><strong>SESSION (● in a square)</strong> — Session Record: records new clips on armed tracks (R).</li>
          <li><strong>LOOP</strong> — loops the arrangement range.</li>
          <li><strong>CLICK</strong> — metronome.</li>
          <li><strong>OVR</strong> — arrangement overdub (on wide screens).</li>
          <li><strong>Tempo (amber display)</strong> — drag up/down on the number to change BPM: slow = tenths, fast = whole BPM. Double tap rounds it. <strong>TAP</strong> taps the tempo by hand.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Session: the clip grid",
    body: (
      <>
        <p>
          The touch mirror of <strong>Live's Session View</strong> (the grid, not the timeline).{" "}
          <strong>Columns = tracks</strong>, <strong>rows = scenes</strong>.
        </p>
        <ul>
          <li><strong>Tap a colored cell</strong> = launch that clip (follows your launch quantization).</li>
          <li><strong>Right column (Scene 1, 2…)</strong> = fire the WHOLE row at once.</li>
          <li><strong>Empty cells</strong> = same as in Live: if the track is armed (R), tapping one <strong>starts recording a clip there</strong>; otherwise it stops what's playing on that track.</li>
          <li><strong>Clip lit with a white border and a bright ▶</strong> = playing. <strong>Red border and blinking dot</strong> = recording. <strong>Blinking ▶</strong> = triggered, starts at the next launch point.</li>
          <li><strong>■ in the track header</strong> = stop what's playing on that track.</li>
          <li><strong>Delete button</strong> (top) = edit mode: clips and scenes turn red and <strong>tapping them removes them from Live</strong>. Tap <strong>Done</strong> to leave. Nothing is deleted unless you enter this mode on purpose.</li>
          <li><strong>Long-press a playing clip</strong> (right click / long-press) = stop it.</li>
          <li><strong>M / S / R</strong> in the header = mute, solo, arm. On group tracks the <strong>R doesn't appear</strong> (Live doesn't allow arming them).</li>
          <li>The header's mini fader is the volume (double tap = 0 dB); the green LEDs are the real meter.</li>
        </ul>
        <p>Stage tip: leave this view open during the set — you see at a glance what's playing on each track.</p>
      </>
    ),
  },
  {
    title: "Pads: 8×8 triggers",
    body: (
      <>
        <p>
          64 assignable pads to fire clips without looking at the grid. Tap <strong>Assign</strong>, then tap the pad
          you want, pick a track and scene and press <strong>Assign</strong> (it jumps to the next pad by itself).{" "}
          <strong>Clear</strong> frees it and <strong>Auto 8×8</strong> copies the first 8 tracks × 8 scenes of the
          Session. Each pad is backlit with the clip's color and glows while it plays.
        </p>
      </>
    ),
  },
  {
    title: "Setlist · Live: the parts of each song",
    body: (
      <>
        <p>
          Setlist has three tabs: <strong>Live</strong>, <strong>Build</strong> and <strong>Locators</strong>. In{" "}
          <strong>Tracks</strong> you pick the MIDI song track (one clip per song, named after it) and where the parts
          come from: another <strong>MIDI track</strong> with one clip per part, or the <strong>Live locators</strong>{" "}
          that fall inside each song.
        </p>
        <ul>
          <li>Clips can be in the <strong>Session</strong> or the <strong>Arrangement</strong>; the app detects where they are.</li>
          <li>Your songs are at the top (in the order of the active setlist) with their length. ◀ / ▶▶ go to the previous / next one.</li>
          <li>In the <strong>Arrangement</strong>, tapping a part moves playback there <strong>on the next bar</strong>, without falling out of time; if stopped, it leaves it ready for Play.</li>
          <li>⟳ on each part = <em>Loop to next locator</em> for that part. Tap it again to remove it.</li>
          <li><strong>Chain</strong>: when a song ends it jumps, in time, to the start of the next song in the setlist (even if it's somewhere else in the arrangement).</li>
          <li><strong>Follow Live</strong>: switches songs automatically based on what's playing. <strong>Pick parts</strong>: you choose which ones and in what order.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Setlist · Build: the order and length of the set",
    body: (
      <>
        <ul>
          <li>Your track's songs are on the right; <strong>+</strong> adds them to the setlist. <strong>All</strong> adds them in set order.</li>
          <li>Length = the song's MIDI clip length ÷ its BPM. If a song runs at another tempo, type it in its BPM box, or use <strong>Measure with Live</strong> to measure every song at its real tempo, tempo changes included.</li>
          <li>With <strong>Time available</strong> you see how much time you have left over or how much you're over by. Each song shows the minute it starts at.</li>
          <li>You can have several setlists (+ New, Rename, Delete). They're saved inside the Live project, so the iPad and the phone see the same thing.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Stage: so the band can read it from afar",
    body: (
      <>
        <p>
          Song, the part that's playing (huge, in its color), what comes next and beat lights (the red one is beat 1
          of each bar). It uses the tracks from the Song view; if they aren't set up, it uses the arrangement locators
          and counts how many bars are left until the next one.
        </p>
        <p>
          On another iPad or phone, open the same address ending in <code>#escenario</code> (for example{" "}
          <code>http://192.168.1.94:39031/#escenario</code>): only this screen is shown, with no menus.
        </p>
      </>
    ),
  },
  {
    title: "Band screen (view only)",
    body: (
      <>
        <p>
          For the other musicians: tap <strong>Band</strong> in the Stage view (or go to Settings → Band screen) and
          have them scan the QR code with their phone or iPad, on the same WiFi.
        </p>
        <ul>
          <li>They see <strong>Stage</strong> (song, part, what's next, bar and beat lights), <strong>Lyrics</strong> (karaoke style, scrolls by itself) or <strong>Both</strong> at once on big screens. Everyone picks their own view and lyric size.</li>
          <li>It's <strong>view only</strong>: no transport and no menus, and the computer refuses any command that would change Live from that connection, even if someone edits the page.</li>
          <li>The link carries the band's own key, different from your password. The whole band can connect at once.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Mixer: full mix + MAIN",
    body: (
      <>
        <ul>
          <li>Each strip fills its space: <strong>volume fader</strong> (drag), <strong>stereo meter</strong>, <strong>M/S/R</strong>, <strong>pan knob</strong> and value in dB.</li>
          <li><strong>MAIN</strong> (first strip, green border) = the master. No M/S/R because the master doesn't have them.</li>
          <li>After your tracks come the <strong>returns</strong> (lilac border, ↵). Everything else works the same on them.</li>
          <li><strong>Sends</strong> shows the sends; <strong>I/O</strong> shows input/output (type + channel) to route each track.</li>
          <li><strong>+ Audio / + MIDI / + Return</strong> add channels at the end. <strong>Double-tap the name</strong> to rename; in that mode the ✕ deletes (it asks you to confirm by tapping twice).</li>
          <li>Faders move instantly as you drag and Live confirms the value right away (optimistic mode).</li>
        </ul>
      </>
    ),
  },
  {
    title: "Device: macros and parameters",
    body: (
      <>
        <p>
          At the top you'll see two rows: <strong>Track</strong> (<strong>MAIN</strong>, your tracks and your{" "}
          <strong>returns</strong> ↵) and <strong>Device</strong> (the devices on that track/return/master). Tap a
          device and it's selected in Live too.
        </p>
        <ul>
          <li>Top right switches between <strong>Macros</strong> and <strong>Parameters</strong> of the same device.</li>
          <li><strong>Macros</strong> = big knobs for the first parameters (on a Rack, its macros). Drag vertically to move; double tap returns to the default value.</li>
          <li><strong>Parameters</strong> = ALL the parameters with sliders or selectors, with their real value.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Setlist · Locators: Live's locators",
    body: (
      <>
        <ul>
          <li><strong>Mark here</strong> creates a locator in Live right where the playhead is.</li>
          <li><strong>Tap a locator</strong> = the playhead jumps there. <strong>▶</strong> = jumps and plays from there.</li>
          <li><strong>+ Song</strong> creates a group; use each locator's <strong>Song…</strong> picker to assign it. Double-tap the name to rename (the name lives in the app: Live doesn't let you rename cues).</li>
          <li><strong>＋ on the song</strong> = create a locator here without typing: pick the moment and it's created in Live, named in order (<em>1 - Intro</em>, <em>2 - Verse</em>…) and assigned. The menu suggests the next logical moment and has ★ <strong>favorites</strong> at the top for the parts you use most (tap the star on any part to pin it). With <strong>+ New</strong> you add your own moments. If the playhead is right on another locator, it warns you and does nothing (so it doesn't delete it by accident).</li>
          <li><strong>⟳ on each locator</strong> = <em>Loop to next locator</em>, like the option in Live's locator menu: the arrangement loop goes from that locator to the next one and turns on. The button lights up while it runs; tap it again to remove the loop. The last locator has no next one, so it does nothing (Live doesn't allow it either).</li>
          <li><strong>Metronome on each locator</strong> = enter with a count-in (it shows the real tempo in use, e.g. ♩=135 · 4/4): it counts one bar on screen at the current tempo and time signature and then jumps and plays <em>with Live's click on</em> (then restores it as it was). If Live is already playing, the count-in <strong>locks to the current bar</strong>: if you tap on beat 3 of 4, it counts only 3 and 4 and comes in right on the next 1, without drifting. If stopped, it counts a full bar. Live has no count-in for normal playback, so the count-in is visual and the click plays to help you. Tap it again to cancel.</li>
          <li>Each Live project has <strong>its own setlist</strong>: when you open another set, you only see its locators (the top shows which project they belong to).</li>
          <li><strong>✕ deletes in Live too</strong> (jumps to the locator and removes it; undo with ⌘Z in Live). If it's playing, the first tap warns you (you need to pause to delete) and the second one does it. Manual ones are only deleted here.</li>
          <li>Each song's <strong>arrow collapses it</strong> so it doesn't fill the screen; the <strong>pencil ✎</strong> renames without a double-tap (double-tap isn't reliable on iPad).</li>
          <li>The setlist lives <strong>inside the Live project</strong>: iPad, computer and phone see the same thing. If you open another project, you only see its locators (names and times reattach by themselves even if Live changes its internal ids).</li>
          <li>While playing, the <strong>current locator and song are highlighted</strong> and the list follows you.</li>
          <li><strong>Tap the song name</strong> = jump to its first locator. <strong>⭯ Loop song</strong> = repeats just that song (great for rehearsing); tap it again to remove it.</li>
          <li>The song that's playing is marked (green) based on the playhead.</li>
          <li><strong>Export/Import</strong> saves your setlist + songs as JSON.</li>
        </ul>
        <p>
          Honest note: the jump moves the <em>arrangement</em> playhead; clips launched in the Session keep playing.
        </p>
      </>
    ),
  },
  {
    title: "Lyrics: karaoke-style lyrics",
    body: (
      <>
        <p>
          One lyric sheet per song. At the top, pick <strong>Setlist</strong> (only the songs of the setlist you choose,
          in order) or <strong>All</strong> (every song in the project). <strong>Edit</strong> to write;{" "}
          <strong>A− / A+</strong> changes the size.
        </p>
        <ul>
          <li>
            <strong>Karaoke:</strong> with <strong>Follow Live</strong> on, the song that's playing is shown and the
            lyrics scroll by themselves, with the current line highlighted.
          </li>
          <li>
            To scroll <strong>in time with each part</strong>: while editing, put the cursor where each part starts and
            tap its button. At the top are that song's parts (from your clips) and below, the common ones: Intro, Verse,
            Verse 2, Pre-chorus, Chorus, Chorus 2, Bridge, Interlude, Instrumental, Vamp, Outro… or <strong>+ Other</strong>{" "}
            for any name. Use the same name as the part's clip in Live. A chorus written once works for all its repeats.
            With no parts marked, the lyrics scroll evenly from start to end.
          </li>
          <li>If you move the lyrics with your finger, karaoke waits a few seconds; <strong>Follow again</strong> resumes it.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Each Live project has its own data",
    body: (
      <>
        <p>
          Setlists, song and part tracks, BPMs, lengths and lyrics are saved <strong>inside the Live project</strong>.
          If you open another project, you only see that project's data; a new project starts empty.
        </p>
        <ul>
          <li>
            They stay in the file when you <strong>save the project in Live (⌘S)</strong>. Until you save it, the iPad
            keeps a copy by project name.
          </li>
          <li>
            The first time, the app offers to bring into a project what you had before this version. It's also in
            Settings → Backup → <strong>Bring data from the previous version</strong>.
          </li>
          <li>
            <strong>Rescan</strong> (top right) reads the whole session again: tracks, clips, locators, devices,
            setlists and lyrics. Use it if you changed something in Live and the app doesn't show it.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Settings and connection",
    body: (
      <>
        <ul>
          <li>Here you see the status and latency, change host/port/password, reconnect, and pick the app language.</li>
          <li><strong>Clear local data</strong> deletes the setlist, lyrics and pad bindings from this device.</li>
          <li>If Safari says "server not responding": same WiFi, exact URL <code>http://IP:39031/</code>, clear Safari's cache, Live open with DAWRemote active.</li>
          <li>If Live quits unexpectedly: when you reopen it, <strong>accept recovering</strong> the unsaved work. Automatic backups live in <code>[YourProject]/Backup/*.als</code>. Save with ⌘S now and then: the app's setlist is saved per file, and without a file there's nothing to anchor it to.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Deleting things (where each thing is deleted)",
    body: (
      <>
        <ul>
          <li><strong>Clips and scenes</strong>: Session view → <strong>Delete</strong> button → tap the clip or scene.</li>
          <li><strong>Tracks and returns</strong>: Mixer view → double-tap the name → ✕ twice.</li>
          <li><strong>Devices (effects/instruments)</strong>: Macros or Device view → double-tap the device → tap it in red to delete it. Individual parameters can't be deleted (they come with each device: to remove macros, delete the device).</li>
          <li><strong>Locators</strong>: Setlist view → ✕ deletes in Live too (implicit confirmation: it jumps and removes).</li>
          <li>Everything deletable asks for a <strong>double confirmation</strong> or an explicit mode: nothing is deleted by an accidental tap on stage.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Mini glossary",
    body: (
      <>
        <ul>
          <li><strong>Scene</strong> = horizontal row: every clip in that row at once.</li>
          <li><strong>Launch quantization</strong> = the wait (1 beat, 1 bar…) before a triggered clip starts playing. Set in Live.</li>
          <li><strong>Appointed device</strong> = the selected device (blue border in Live). Macros/Device follow it.</li>
          <li><strong>Session record</strong> = recording new clips into empty slots.</li>
          <li><strong>Back to arrangement / arrangement loop</strong> = timeline controls, in the Transport view.</li>
        </ul>
      </>
    ),
  },
  {
    title: "License and updates",
    body: (
      <>
        <p>
          The first time, DAW Remote asks you to <strong>activate</strong>: a free 30-day trial with your email, or your
          license key. The license lives on the computer that runs Live; the iPad only needs internet to activate.
        </p>
        <ul>
          <li>It works <strong>30 days without internet</strong>. Every time the iPad is online, it renews by itself.</li>
          <li>If the license expires during a show, <strong>it doesn't cut out</strong>: it keeps working until you close Live.</li>
          <li>To move the license to another computer: Settings → License → Deactivate this computer.</li>
          <li>
            Updating: Settings → Updates → Check → Install (with playback stopped). It applies the next time you open
            Live.
          </li>
          <li>Connecting another iPad or phone: Settings → Connect another device and scan the QR code.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Credits and contact",
    body: (
      <>
        <p>
          <strong>{APP.name} v{APP.version}</strong> — developed by <strong>{APP.author}</strong>,{" "}
          <strong>{APP.company}</strong>, {APP.location}. Phone / WhatsApp: {APP.phone}.
        </p>
        <p>
          The Live script is based on <strong>ableton-js</strong> by Leo Bernard (MIT license). The full list of credits
          is in Settings → About.
        </p>
        <p>
          Ableton and Ableton Live are trademarks of Ableton AG. DAW Remote is an independent product, not affiliated
          with or endorsed by Ableton.
        </p>
      </>
    ),
  },
];
