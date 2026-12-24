# Lepak Lah!

Free Malaysian party games for friends. [Play now](https://lewandowskir8.github.io/sapu-semua/).

- **Sapu Semua!** — 2–5 players; collect Malaysian places, charge tolls and play action cards. Friends or bots.
- **Siapa Sus?** — 3–20 players; one-word clues, discussion and private voting to catch impostors.

No account required. Host a room, share the invite, and keep the host tab open.

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | Hub and Sapu Semua engine, UI, CSS, networking, tutorials, analytics |
| `sus-v7-analytics.js` | Active Siapa Sus engine and UI |
| `sus-v7.js` | Prior compatible entry point, retained for cached clients |
| `img/` | Local WebP artwork and avatars |
| `AGENTS.md` | Development workflow and guardrails |
| `GAME_RULES.md` | Current agreed rules |
| `CHANGELOG.md` | Release history from the handover baseline |

## Run and deploy

Serve the repository root with a local static HTTP server (for example `python -m http.server 8000`); visit the local URL. GitHub Pages serves the main branch. The root URL opens the hub; `?game=sapu` opens Sapu Semua; `?game=sus` opens Siapa Sus.

The host owns game state. Room networking uses encrypted messages over public MQTT relays via MQTT.js, with Nostr relays as fallback; no dedicated Firebase backend. Room hosting needs network access, a live host and available relays. Local bot play doesn't need a relay.

Optional Google Analytics counts consenting visits and host-started/completed matches. It uses sanitized page URLs and game events, without sending names, chat or secret cards in custom payloads. Dashboard is separate from the game. Keep Enhanced measurement off to avoid unintended collection/duplicates.

For development, read AGENTS.md first and only inspect the code relevant to a requested change. Verify the actual Pages release after publishing runtime changes.
