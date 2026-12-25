# Bitcoin Systems Lab

An agent-first, deterministic Bitcoin market-mechanics instrument. Explore causal behavior of a partially observable market, falsify hypotheses, compare conditional trajectories, and conduct prospective paper experiments. **It is not a calibrated forecast, trading bot, investment adviser, or agent runtime.**

## Separation of concerns

- `src/engine.js`: pure seeded market state transition engine; ownership conservation, issuance, OTC transfers, custody overlay, spot pressure, depth/refill, leveraged exposure, liquidations, modeled realized cap.
- `src/relationships.js`: versioned declarative relationship library and fit, inverse, composition and masked-target evaluation routines.
- `src/ops.js`: canonical operation registry. Each op has a JSON Schema with typed, documented, bounded parameters. The same `executeOperation(name, input)` entry point is used by programmatic callers and transport adapters. Errors are structured (`code`, `field`, `message`, `hint`, `details`).
- `src/api.js`: thin HTTP and MCP adapters. Operation receipts and metadata-only logging, no private state persistence.
- `src/ui.js`: optional diagnostic dashboard using the same transition source. It is not the source of truth or required to operate the engine.
- `scripts/build.mjs`: dependency-free build to an ESM Worker with static diagnostic assets; `scripts/server.mjs`: local loopback HTTP server; `scripts/cli.mjs`: direct CLI; `scripts/test.mjs`: API, SDK, MCP and invariant tests.

No LLM is embedded. Agents gather and evaluate evidence, choose operations, store hypotheses, paper balances, forecast receipts, memories and skills **in their own harnesses**. The service exposes deterministic affordances, not autonomous decision-making.

## Run

Node.js 20+; no external packages required.

```sh
npm test
npm start       # http://127.0.0.1:8787
node scripts/cli.mjs list_operations
node scripts/cli.mjs describe_model
node scripts/cli.mjs run_ensemble '{"scenario":{"preset":"capitulation"},"seeds":[1,2,3,4,5,6,7,8,9,10]}'
```

Direct SDK:

```js
import { executeOperation, listOperations } from './src/ops.js';

const outcomes = executeOperation('run_ensemble', {
  scenario: { preset: 'capitulation', overrides: { days: 30 }},
  seeds: [1,2,3,4,5,6,7,8,9,10]
});
const contrast = executeOperation('compare_scenarios', {
  a: { preset: 'otc' },
  b: { preset: 'otc', overrides: { leak: 50 }},
  seeds: [1,2,3,4,5,6,7,8,9,10],
  metric: 'price_return_pct'
});
```

## Operations

| Op | Purpose |
|---|---|
| `describe_model` | Parameter bounds/units, presets, operation catalog, evidence semantics |
| `run_scenario` | One seeded trajectory |
| `run_ensemble` | Multi-seed distributions, per-seed summaries |
| `compare_scenarios` | Paired counterfactuals with common random seeds |
| `sweep_parameter` | Sensitivity at explicit parameter values |
| `benchmark_hypothesis` | Conditional causal robustness across nuisance ranges and seeds; counterexamples |
| `benchmark_signal` | Fixed probabilistic rule on separate synthetic calibration/test ensembles, compared with a constant base-rate Brier score |
| `declare_forecast` | Save prospectively declared event, quote, probability, target time and baseline |
| `score_forecast` | Score unchanged declaration against sourced later observation within declared window |
| `open_paper_account` | Initialize paper-only cash, default $1,000 |
| `advance_paper_account` | Mark a paper account to strictly later quote; hypothetical long-only target allocation with specified costs |
| `check_invariants` | Conservation, determinism, isolated OTC/custody effects and depth response |

HTTP at `/api/v1/describe` (GET), `/api/` (guide), and POST operations listed in schema. JSON-RPC MCP at POST `/mcp` (tools/list, tools/call). The loopback server is deliberately local; add proper authentication and access controls before exposing a self-hosted server. No OpenAI or other proprietary credentials are required to use this source.

## Relationship research (v0.4)

A growing graph of small functions, not a monolithic price prediction model. Accounting identities are labeled as definitions/conditional identities. Hypotheses such as local depth/impact are separate and **unvalidated** until evidence supports them. Each built-in has an expression, declared variables and units, bounds, version, assumptions and provenance notes.

| Op | Purpose |
|---|---|
| `list_relationships` | Nine built-in identities and candidate relationships |
| `evaluate_relationship` | Compute a factor using unit-tagged values; optional source, date, scope and evidence classification |
| `solve_relationship` | Bounded numerical inverse for one missing input; returns possible roots/flat intervals and explicit limitations |
| `compose_relationships` | Forward chain factors, preserve supplied observations, check residuals and report conflicts/unresolved variables |
| `fit_relationship` | Deterministic grid search for coefficients on training rows only |
| `benchmark_relationship` | Score frozen factor on disjoint observed targets, compare predeclared baseline, expose errors/counterexamples |

For example, recover realized price from realized capitalization and a matching priced supply:
```js
const solution = executeOperation("solve_relationship", {
  relationship: "realized_price_identity",
  missing: "realized_price_usd_per_btc",
  values: { priced_supply_btc: { value: 20000000, unit: "BTC" }},
  target: { value: 1e12, unit: "USD" },
  range: [10000, 100000]
});
```

Composition uses shared variable names with compatible units. It only performs forward closure; it is not a general Bayesian or nonlinear graph solver. Numerical inversion checks sampled brackets, not global uniqueness; tangent roots, narrow branches or discontinuities can be missed. Conflicts make downstream results provisional. Only match accounting identities on the same fixing and scope. Caller-supplied custom candidates use a bounded arithmetic expression tree (no arbitrary code). Save the returned declarative specification, frozen coefficient set, training IDs, independent residuals and conditions of failure in the caller's harness or a reviewed versioned source record. The registry never auto-promotes one test into truth.

A missing relationship discovered by the real-data diagnostic was gross repricing: realized-cap delta is gross moved volume times the difference between weighted old and new cost bases, plus issuance/removal/revisions. A second accounting bridge uses unadjusted realized profits minus losses and explicitly accounted other revaluation. These are conditional definitions, **not** independent directional market signals. Cross-provider scope or timestamp differences can create residuals. Realized profits/losses may come from same-owner custody movements, not actual trades.

## Evidence discipline

Source-stamped observations are independent of model parameters. Caller-supplied evidence can be observed, reported, provider-estimated, proxy or assumed. An ETF-flow estimate is not automatically aggressive spot flow. The simulator’s `oi0`, `futures_oi_usd_m` and `end_oi_usd_m` describe a stylized fixed-dollar bilateral exposure stock, not marked exchange open interest or native contract quantity. With no modeled exposure changes or forced exits it is unchanged even when spot price moves. A fixed BTC-unit linear contract position gains marked USD notional as its reference price rises, whereas a fixed USD-face inverse instrument does not gain USD face value. Map independently observed open interest using the instrument’s denomination, multiplier and marking convention; do not uniformly revalue a mixed aggregate or infer collateral inflow from notional change. Hidden OTC, dealer hedging, ownership and effective leverage must remain explicit assumptions or ranges rather than secretly filled facts. The service validates evidence structure, not external factual correctness. A raw realized-cap estimate can change when owners merely rotate addresses.

Synthetic experiments are valuable for isolating interactions and checking counterexamples. Ensemble frequencies are **not** market probabilities. Test robustness outside the chosen model with prospective, timestamped claims and independently verified new observations. Use held-out cases without retuning the benchmark on them. Log version, seed, inputs, timestamps, provenance, key outputs, and negative findings in the caller's own harness.

Forecast and paper account ops are stateless. Persist original forecasts before observing outcomes; do not rewrite the declaration. The transport logs operation name/version/time/status and input/result fingerprints, not raw financial information or hypotheses; HTTP exposes time and input fingerprint headers and MCP carries receipt metadata. These fingerprints are non-cryptographic reproducibility identifiers, not signed commitments or proof of immutable history; production retention depends on hosting. Caller timestamps alone do not prove prospective integrity. Paper steps model fees/slippage but not real execution, order fills, taxes or borrow. No broker, exchange account or real funds are accessed.

## Model and tests

The current coefficients, order-book impact approximation, and cohort allocation are intentionally synthetic. They should be calibrated against independent measurements, and assumptions varied rather than presenting a single path as truth. Tests use deterministic synthetic fixtures and verify ledger integrity, bounds, errors/hints, SDK/HTTP/MCP parity and paper/forecast semantics. They do not prove real-world predictive power.

License: MIT (see LICENSE).
