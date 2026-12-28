# My Personal DJ

Upload your own audio files, keep them in a private library and play them in the browser.

## What works

- Create an account and sign in
- Upload MP3, WAV, OGG, M4A and FLAC files, up to 100 MB each
- See your library, play tracks, skip, seek, and delete them
- Each user sees only their own files

Whether a format plays depends on the browser. Only WAV has been tried end to end so far.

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
- The server trusts the file type the browser reports; it does not inspect the file.
- No limit on sign-in attempts or on total storage per user, no password reset, and signing out does not cancel a login on the
  server (it lasts 7 days). Add these before putting it on the internet.
- `backend/audio_analytics.py` and `requirements.txt` are a separate, unused Python experiment.

## License

MIT
