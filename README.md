# BotArena — replayable duel arena for autonomous bots

[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/c/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/imusic-487/botarena-20261222/rank.svg)](https://make.fun/c/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/imusic-487/botarena-20261222/reward.svg)](https://make.fun/c/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

Two autonomous bot strategies duel over sealed-bid delivery orders. Watch a duel
order by order, replay a finished duel from its seed, run a round-robin league,
and compare two versions of your bot on identical opponents and seeds.

## The discipline: sealed-bid delivery orders

- A duel is exactly **30 delivery orders**, each needing **1–5 capacity units**
  with a **price ceiling of 8–28 points**.
- Each bot starts each playing with **24 capacity units**.
- On every order both bots see the order size, the ceiling and their own
  remaining capacity, and each submits one hidden integer bid, or passes.
- A bid is valid only if it is **above cost (3 points per unit)**, **not above
  the ceiling**, and the bot has enough capacity left.
- The **lowest valid bid wins**; on equal bids the fixed **Seat 1 priority**
  decides. An order with no valid bid goes to nobody.
- The winner spends the capacity and earns **bid − cost**.
- The same 30 orders are played **twice with the seats swapped** (capacity reset
  to 24). The higher total score wins the duel; equal totals are a draw.
- **Determinism:** the same seed and the same two bots always produce exactly
  the same duel log. The Arena and Replay screens show the seed and a short
  hash of the duel log.

Built-in deterministic bots: **Sprint** (cost+1, wins volume), **Marge**
(~1.9× cost or pass, protects margin), **Taktik v2** (margin adapts to capacity
left vs orders left), **Zufall-fix** (seeded pseudo-random), **Sparsam** (small
orders only), plus **Taktik v1** for version comparison.

## Screens

1. **Arena / live duel** — choose bot A, bot B and a seed; play, pause, step
   forward and back through all 60 orders (2 playings × 30), with both bids,
   the winner, capacity left and running score visible.
2. **Replay** — open any finished duel from its seed and step through every
   order, with why each order was won or lost, the seed and the duel-log hash.
3. **Leaderboard** — round-robin of all built-in bots (each pair in both seat
   orders) with wins/draws/losses, league points (3 per win, 1 per draw),
   average score, and every duel score.
4. **Version comparison** — bot version X vs Y against the same three opponents
   on the same seeds, with the difference and the orders where the result changed.
5. **Developer page** — the bot interface, plus JSON export and import of a
   full duel log (import re-runs the duel and verifies the hash).

## How to open the app

No build step, no network requests, no dependencies. Serve the `game/` folder
with any static server and open it in desktop Chrome:

```sh
node serve.ts            # serves game/ on http://localhost:8080
# or: python3 -m http.server -d game 8080
```

Then open <http://localhost:8080>. (`game/index.html` is a single self-contained
file; a static server is used because Chrome restricts some features on
`file://` pages.)

To hand the entry in as the kit requires (copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored
`buildDossier`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bot interface

A bot is a JavaScript function (or a module exporting one). It receives only
the visible state and returns a hidden integer bid, or `null` to pass:

```js
export function bid(view) {
  // view = {
  //   size, ceiling, cost,       // this order (cost = 3 * size)
  //   capacityLeft, ordersLeft,  // your own state
  //   seat, seed, orderIndex, playing
  // }
  if (view.capacityLeft < view.size) return null; // pass
  const mine = view.cost + 2;
  return mine <= view.ceiling ? mine : null;
}
```

A bid is valid iff `cost < bid <= ceiling` and `capacityLeft >= size`; anything
else counts as no valid bid. Keep bots deterministic: derive any randomness
from `view.seed` (as Zufall-fix does), never from the clock or `Math.random`.

## How to add a bot

1. Write your `bid(view)` function in `game/index.html` next to the built-in
   bots (e.g. `function botMine(view) { ... }`).
2. Register it in the `BOTS` list with an `id`, `name`, one-line `strat`
   description and your function.
3. It immediately appears in Arena, Replay and Version comparison; add its id
   to `leagueIds` to include it in the Leaderboard round-robin.

## Duel-log JSON

The Developer page exports the full duel log (seed, bots, rules, all 60 order
entries with bids/validity/winner/reason/capacity/score, totals, result and
hash) as JSON, and imports one back: import re-runs the duel from the seed and
bot names and rejects the log if the hash does not match.

## License

MIT — see [LICENSE](LICENSE). No third-party libraries are used; the only
vendored code is make.fun's own `vendor/makefun-game.ts` (`buildDossier`),
required by the kit.
