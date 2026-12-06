# Arena Seasons

**Three arcade games where nobody can rig the rules, because the rules are circuits taped out on X Layer.**

You don't need a wallet, an account or gas. Pick a name and you're playing within seconds. A TapeOut circuit decides every hit, block and guard sighting, and anyone can call that circuit and check it.

**▶ Play now: https://arena-seasons.vercel.app**

---

## Why this exists

In most onchain games, a server applies the rules and you have to trust it. Then you have to connect a wallet before you've had any fun. That's where most players leave.

Arena Seasons does it the other way round:

- **The rules can't hide.** Each game's logic is a NAND-gate circuit taped out on X Layer, not code on a server. The circuits and their gate counts are public.
- **No wallet to start.** Rulings are free `eval()` view calls. A player needs a browser and a name, nothing else.
- **Fun comes first.** These are fast, readable arcade games on desktop and phone. The chain referees in the background.

## The games

### ⚔️ CLASH: blind duel (circuit #12)
Both players lock in a move in secret: Strike, Guard, Feint or Charge. Then the circuit decides who takes damage. Guard blocks a Strike and hits back. Feint breaks Guard for 2. Charge hits a Feint or a Charge for 2, but a Strike or a Guard stops it. Five hearts each, and every round is a read on your opponent.
*Play the bot, pass the phone, or play online with a friend.*

### 🛡️ WARDEN: real-time sword duel (circuit #13)
Light attacks, heavy wind-ups, blocks and dodges. The circuit judges every hit, yours and his. Catch someone mid wind-up for a counter worth 2 or 3 and a stagger. The Warden reads your heavy wind-up and may punish it.
*Fight the Warden solo, or duel a friend online.*

### 💎 One More Floor: tower heist (circuit #11)
Grab the loot and know when to leave. Gold slows you down, diamonds glow and coin purses are loud. The guards' eyes are a circuit, so what you carry and whether you sneak decide if you're spotted. Push for one more floor, or bank what you have.
*Free runs, plus a daily tower with the same layout for everyone.*

## What a player gets

- **A username instead of a wallet.** Choose the name other players see next to your XP. There's no sign-up.
- **Single player** in all three games.
- **Online multiplayer** in CLASH and WARDEN, played peer to peer from a room link. CLASH uses commit-reveal: each move goes out first as a SHA-256 fingerprint, so neither side can see the other's move before locking in.
- **A season leaderboard.** XP from every game (10 XP for every minute played) feeds one shared board, with ranks and recent matches.
- **Seasons.** Season 1, "Opening", is live. The Season page lists every circuit, its rules and its explorer link.
- **An original soundtrack.** The menu and each game have their own track, with a music toggle.
- **Desktop and mobile.** Keyboard controls with on-screen guides, and touch pads that don't zoom the page.
- **Shareable results.** Post your run along with the circuit that ruled it.

## TapeOut on X Layer

| Game | Circuit | Size | What the circuit decides |
|---|---|---|---|
| One More Floor | #11 | 32 NAND | whether a guard spots you |
| CLASH | #12 | 72 NAND | how much damage each player takes |
| WARDEN | #13 | 50 NAND | the outcome of each hit, block, counter and stagger |

All three run on **Darwin processor #466** at `0xe438c515597a446f305ce52d5aa240ca00db2143` on X Layer (chain 196). That's 154 NAND gates of game rules on chain.

**How a ruling works**

1. The game encodes the moment as a few input bits, for example P1's move and P2's move.
2. It calls `eval(circuitId, input)` on the processor. This is a read-only view call, so there's no gas and no wallet.
3. The output bits come back, and the game applies them: damage, a stagger, a guard spotting you.
4. **Every answer is double-checked.** The browser also runs the same netlist and compares results. A match is tagged `eval ✓ match`; any difference would show in red as `eval ≠ local`. We checked all 48 possible inputs across the three circuits against the chain, and every one matches.
5. **It doesn't stop when the RPC does.** If X Layer can't be reached, the browser copy of the circuit rules instead, and every result it decides is labelled `local (X Layer down)`. The game keeps trying to reconnect in the background.
6. On load, each game calls `circuitInfo()` to confirm the circuit exists and has the expected number of inputs and outputs.

## Check it in 60 seconds (for judges)

1. Open **https://arena-seasons.vercel.app** and pick a name. No wallet prompt appears.
2. Open **CLASH** and play a round against the bot. The round log tags each ruling `eval ✓ match`: X Layer answered, and the answer matches the netlist running in your browser.
3. Open the proof panel. It shows the processor, the circuit ID, the bit layout of the inputs and outputs, an OKLink explorer link, and a running count of chain answers versus matches for this session.
4. Call `eval(12, input)` on the processor yourself and compare the answer with `circuits/clash.txt`.
5. Go back to the hub. Your XP is on the season leaderboard.

## Under the hood

```
index.html     hub: username, XP, ranks, leaderboard, recent matches
clash.html     CLASH: bot, pass the phone, online with commit-reveal
warden.html    WARDEN: solo vs the Warden, online duel
floor.html     One More Floor: free runs and daily seeded tower
season.html    season page: circuits, rules notes, explorer links
season.js      one config: processor address and circuit ids
arena.js       shared: profile, XP, music, touch controls
wide.css       shared responsive layout
api/           Vercel functions: leaderboard (Blob), music
circuits/      NAND netlists for each game
```

It's plain HTML and JavaScript with no build step. ethers reads from X Layer, PeerJS handles multiplayer, and Vercel and Blob host the site and the leaderboard.

**Run locally:** run `python3 -m http.server 8000` and open http://localhost:8000. The games work on their own. The leaderboard and music need the Vercel functions.

## What's next

- **New rules each season.** Each season ships new circuits, so the rules change and anyone can still check them.
- **Opt-in wallets for ranked play.** Casual play stays wallet-free.
- **On-chain commit-reveal duels.** A small X Layer contract checks the fingerprints and calls `eval()` itself.
- **Sponsored seasons and a builder kit.** Other builders could plug their own TapeOut circuits into the hub.

---

Built solo by **Defi Sensei** ([@defisensei7](https://x.com/defisensei7)) for the OKX X Layer TapeOut Accelerate hackathon.
