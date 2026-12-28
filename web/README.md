# My Personal DJ: web app

Next.js 16 and React 19. One page: sign in, upload, library and player.

```bash
npm install
cp .env.local.example .env.local    # only needed if the server is not on http://localhost:5001
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

- `app/page.tsx`, `components/`: the page
- `services/`, `lib/apiClient.ts`: calls to the [server](../backend/README.md)
- `_mockups/`: old screens (mixer, effects, recording, playlists, settings) that showed made-up data. Not built or reachable.
- `lib/audioEngine.ts` and the other sound code in `lib/`, and `store/`: written for those screens, never used or tested
