# My Personal DJ

Upload your own audio files, keep them in a private library and play them in the browser.

## What works

- Create an account and sign in
- Upload MP3, WAV, OGG, M4A and FLAC files, up to 100 MB each
- See your library, play tracks, skip, seek, and delete them
- Each user sees only their own files
- Limits, each set in `backend/.env`: 1 GB of audio per user, and, from one network address, 20 failed sign-ins per 15 minutes
  and 20 sign-up attempts per hour

Whether a format plays depends on the browser. All five have been uploaded and played in Chromium; Firefox and Safari have not
been tried.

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
- Track details cannot be edited in the web app, though the server allows it.
- A track is downloaded whole before it plays, so long files start slowly.
- The server trusts the file type the browser reports, or the file's extension when the browser does not know the type; it does
  not inspect the file.
- No password reset, and signing out does not cancel a login on the server (it lasts 7 days). Add these before putting it on the
  internet.
- The sign-in limits are kept in memory: restarting the server clears them, and several servers would each count separately. They
  slow down one network address, not an attacker with many. Behind a proxy, set `TRUST_PROXY`, or all visitors share one limit.
- The storage limit counts audio, not text such as titles, projects and playlists.
- `backend/audio_analytics.py` and `requirements.txt` are a separate, unused Python experiment.

## License

[MIT](./LICENSE)
