# Arena Seasons

Three browser games where a TapeOut circuit on X Layer decides who wins. You don't need a wallet. Pick a username and play.

**Play:** https://arena-seasons.vercel.app

| Game | What it is | Circuit on X Layer |
|---|---|---|
| CLASH | Blind duel. Both players pick a move in secret, then the circuit decides who gets hit. | #12 (72 NAND) |
| WARDEN | Real-time arena brawler. The circuit referees every hit, block and counter. | #13 (50 NAND) |
| One More Floor | Tower heist. Sneak past guards and climb. The circuit decides when a guard catches you. | #11 (32 NAND) |

All three circuits run on the Darwin processor **#466** at `0xe438c515597a446f305ce52d5aa240ca00db2143` on X Layer. That's 154 NAND gates in total.

## How TapeOut is used

- Each game's rules are written as a NAND-gate netlist (see `circuits/`) and taped out as a circuit on X Layer.
- When the game needs a ruling, it calls the processor's `eval()` with the circuit id and the encoded inputs. This is a read-only view call, so players pay no gas and don't need a wallet.
- Each game checks on load that the circuit exists and has the right number of inputs and outputs (`circuitInfo`). If X Layer doesn't answer, the game keeps your moves and offers "Ask again". It doesn't make up a result.
- With no processor set in `season.js`, the same netlist runs in the browser (local mode). That's for development only.
- The circuit IDs and processor address are set in `season.js`. The Season page (`season.html`) shows them and links to them.

## Modes

- **Single player:** play against a bot in CLASH and WARDEN, or do solo runs in One More Floor.
- **Online multiplayer:** CLASH and WARDEN run peer to peer over PeerJS. CLASH uses commit-reveal: each player sends SHA-256(round, move, secret) before any move is revealed.
- **Pass-and-play:** CLASH on a single phone.
- **Leaderboard:** season XP across all three games (`api/leaderboard.js`, stored in Vercel Blob).

## Verify a ruling yourself

1. Open any game and play a round.
2. The round log marks every ruling that came from the chain with `eval ✓`.
3. The proof panel lists the processor, circuit ID, input and output bit layout, and an OKLink explorer link.
4. Call `eval(circuitId, input)` on the processor yourself, and compare the answer with the netlist in `circuits/<game>.txt`.

## Files

```
index.html     hub, username, leaderboard
clash.html     CLASH
warden.html    WARDEN
floor.html     One More Floor
season.html    season page with circuits and rules notes
arena.js       shared: profile, XP, music, touch controls
season.js      season config: processor address and circuit ids
wide.css       shared layout
api/           leaderboard and music endpoints (Vercel functions)
circuits/      NAND netlists for each game
```

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. The games run fully offline in local mode. The leaderboard and music need the Vercel functions.

Built solo by Defi Sensei ([@defisensei7](https://x.com/defisensei7)) for the OKX X Layer TapeOut Accelerate hackathon.
