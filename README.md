# Pulsar — App

Frontend for [Pulsar](https://github.com/whiteghost0001/pulsar-contracts) —
recurring stablecoin billing on Stellar. Two views:

- **Customer**: browse plans, subscribe (one signed transaction that
  bundles the one-time token approval), cancel, and — since there's no
  keeper bot running yet — a "trigger charge (demo)" button to fire the
  next charge immediately instead of waiting for one.
- **Merchant**: register, create a plan, see your plans.

No indexer yet — plans are read directly from the chain by walking
`merchant-registry`'s `get_plan_count()` range. Fine at the scale this
is at; an indexer is the obvious next step once that gets slow.

## Running it

```bash
npm install
cp .env.example .env   # fill in the contract IDs from pulsar-contracts/TESTNET.md
npm run dev
```

Wallet connection is via
[`@creit.tech/stellar-wallets-kit`](https://github.com/Creit-Tech/Stellar-Wallets-Kit)
(Freighter, Lobstr, xBull, Albedo, Rabet) — you'll need one of those
installed and a testnet account funded (and holding a trustline to the
payment token) to actually subscribe or charge.

## Verified

- Typecheck and production build both clean.
- The exact binding code this app uses was confirmed to correctly read
  live plan data from the deployed `merchant-registry` contract on
  testnet.
- Rendered and interaction-tested in a browser (tab switching, wallet
  gating, responsive layout at narrow widths) — the actual wallet
  signing flow (subscribe/charge/cancel) needs a real wallet extension
  to exercise, which the environment this was built in doesn't have.

## Known limitations

- **No plan discovery at scale.** Walking every plan id works fine for
  a handful of plans, not thousands.
- **No merchant-side analytics** (revenue, active subscriber count,
  churn) — would need an indexer to compute efficiently.
- **The "trigger charge" button is a demo stand-in for a keeper.** A
  real deployment needs an actual keeper service (a small worker that
  polls for due subscriptions and calls `charge()`) — anyone can run
  one, since `charge()` requires no special permission, but nothing
  autonomous exists yet.
- **No light theme, no mobile-specific layout beyond basic wrapping.**
