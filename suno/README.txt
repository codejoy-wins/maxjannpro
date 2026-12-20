CYBERALBUM  /  MAX JANN

Replace the suno folder at the root of your site with this one. Open suno/index.html
in Live Server. The player uses local files and needs no build or API key.
Press Play once to begin. Autoplay follows the selected disc and stops after
the final song unless Repeat album is on. Reverse repeat runs down the tracklist
and wraps from first to last. Either loop enables Autoplay. Press the active
button again to clear repeat, or disable Autoplay to stop after this song. Switch discs during playback or
while paused. The small player follows you down the tracklist.

EDIT THE ALBUM
The array in album.js sets playback order. Each line is one song. Move whole
entries, keeping commas between them. The first entry opens on Afterglow.

For a new song, add both files under audio/ and one square image under art/.
Add an entry like this before the closing bracket, with a comma after the
previous song. Match filename capitalization and enter durations in seconds.

{
  "id": "new-song", "title": "New Song", "genre": "Indie",
  "art": "art/new-song.webp",
  "original": {"file": "new-song-original.mp3", "duration": 180},
  "afterglow": {"file": "new-song-afterglow.mp3", "duration": 210},
  "anchors": [[23,28],[60,65],[150,178]],
  "cue": "Chorus", "cueIndex": 1
}

Each anchor marks the same lyric or musical event on the two discs. Keep
both columns increasing. The player adds the beginning and end. Omit anchors,
cue and cueIndex for proportional switching. Cue numbering starts at zero.
An optional wave array inside each recording sets bar heights from 0 to 100.
Omit it for a simple seek bar. When replacing a recording, check the duration,
wave and anchors. Use a new filename to prevent stale browser caches.

Link directly to a selected song using /suno/?track=california or another id.
Playback waits for a tap. Keep the version query on the scripts current on deployment.
