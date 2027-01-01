# My Personal DJ: mobile prototype

> **Early prototype, not part of the working app.** It does not connect to the server, is on Expo 49 and has never been run
> on a phone.

| Screen  | State                                                                             |
| ------- | --------------------------------------------------------------------------------- |
| Player  | Written to open and play files on the phone. Moving on to the next track is wrong |
| DJ      | Controls only, no sound behind them                                               |
| Creator | Controls only, no sound behind them                                               |

```bash
npm ci
npx tsc --noEmit    # the only check it has
npx expo start      # needs a client that still supports Expo 49
```

There is no app icon, splash screen or store build setup.

## License

[MIT](../LICENSE)
