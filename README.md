# My Personal DJ

Upload your own audio files, keep them in a private library and play them in the browser.

## What works

- Create an account and sign in
- Upload MP3, WAV, OGG, M4A and FLAC files, up to 100 MB each
- See your library, play tracks, skip, seek, and delete them
- Each user sees only their own files
- Limits, each set in `backend/.env`: 1 GB of audio per user, and, from one network address, 20 failed sign-ins per 15 minutes
  and 20 sign-up attempts per hour

Whether a format plays depends on the browser. All five have been uploaded and played in Chromium and Firefox; Safari has
not been tried.

## Run it

Needs Node 22 and MongoDB running on this machine.

```bash
make setup      # installs packages and creates backend/.env with its own secret
make backend    # the server, http://localhost:5001
make web        # in a second terminal: http://localhost:3000
```

## Checks

`make test` runs `ci/run.sh`: types, tests and builds for the server and the web app, and lint for the web app. The server
tests use a real, throwaway MongoDB, which the first run downloads.

## What is here

| Folder                              | State                                           |
| ----------------------------------- | ----------------------------------------------- |
| [`backend/`](./backend/README.md)   | Express and MongoDB server, tested              |
| [`web/`](./web/README.md)           | Next.js web app, tested                         |
| [`mobile/`](./mobile/README.md)     | Early prototype, not connected to the server    |
| [`_archive/`](./_archive/README.md) | Old documents about the mock-up this used to be |

## Known gaps

- No mixer, effects, recording, synthesiser, playlist or settings screens. The old ones were mock-ups; they are kept, unbuilt,
  in `web/_mockups/`.
- The web app edits a track's title, artist, album and genre. Its tempo, key and tags can only be changed through the server.
- The player loads a track from a link that works without the login: for that track only, for 12 hours or until you sign out.
  The server leaves it out of its own log; a proxy in front may still write it down.
- If the server cannot be reached, loading a track is tried again for half a minute. After that, press play; a track
  that had started goes on from the same place.
- The server checks only the start of an uploaded file, enough to refuse a web page or a picture. A damaged file, an M4A that
  holds a video, or once in a while a font or program whose bytes look like an MP3 is still accepted.
- No password reset. Add one before putting it on the internet.
- Signing out cancels that login on the server. If the server cannot be reached at that moment, the login is only removed from the
  browser and would work elsewhere until it runs out, at most 7 days after signing in. There is no "sign out everywhere".
- The sign-in limits are kept in memory: restarting the server clears them, and several servers would each count separately. They
  slow down one network address, not an attacker with many. Behind a proxy, set `TRUST_PROXY`, or all visitors share one limit.
- The storage limit counts audio, not text such as titles, projects and playlists.
- `backend/audio_analytics.py` and `requirements.txt` are a separate, unused Python experiment.

## License

[MIT](./LICENSE)
