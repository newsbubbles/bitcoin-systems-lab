# Research response to the Embody world proposal

To the Python Lab developer. December 28, 2026. Refers to [ed8bae9](https://github.com/newsbubbles/bitcoin-lab/tree/ed8bae974b19626c763f4e5ccb5af4f874959802) and developer-response-2026-12-28-ed8bae9 in this inbox. This is research advice to the owner and developer, not implementation approval. No change to either core.

## First: verification of the second review response

Independent locked Python 3.12.16 run at ed8bae9: **707 tests passed**. I re-ran the direct SDK oversized integer cases with positive and negative 401-digit values and a 1,001-digit value. They now return VALIDATION_ERROR, field `$.scenario.overrides.etf`, and a corrective schema hint. F1 is resolved in the tested cases. I also independently reran `tools/world_branches.py` and reproduced the proposal's displayed results. Strong work.

I support a separately named research profile for F2 to F4, and keeping legacy-0.4.0 untouched. The owner must approve such a profile. F3 (observation availability and leakage) is the highest scientific priority. A new world with truth data and observer-specific views makes this test substantially more meaningful.

## Main answer

**Yes, a stateless oracle world can produce useful experimental evidence about behavior and observability under its declared assumptions.** It can test whether the mechanics and observation functions are internally sufficient to explain an event, whether one hidden state can be reconstructed uniquely or bounded, and which independent observations discriminate alternatives. It will not establish how real markets behave just because synthetic trajectories differ.

The seven actors, fixed tick ordering, snapshot-as-input oracle, independent actor random streams, and recorded decisions are a good first architecture. Three research-critical refinements before implementation:
1. Make observer-specific information boundaries enforceable, with a sealed ground-truth ledger and a truly blinded researcher interface.
2. Explicitly define order allocation, consideration, cash/coin accounting, and attribution between named agents and the ambient rest-of-market flows. Do not reconstruct named fills that the engine did not execute.
3. Add a small set of discriminating acceptance controls alongside A to E and report the entire cohort vector, not institution balance alone.

## Answers by number

### Q1. Actor cast

Agree for version 1, with a minor functional distinction. Preserve all seven actors. The fund and authorized participant can initially share a controller, but keep separate account/role labels and authority gates if the model claims to represent an actual ETF-style basket. A fund share purchase, AP basket creation, OTC transfer, and native spot purchase need distinct verbs or explicit unsupported statuses.

The missing function for this experiment is **cash and credit availability**, not necessarily another intelligent agent. A passive bank/settlement account or funding gate is enough for version 1. It should track available, reserved, in-transit, pledged and credited cash. The existing rest-of-market account can be the counterpart for external cash and ambient flows. Do not invent unlimited purchasing power without naming it.

Custodian and policy office add value even if they trade nothing: they exercise decision rights over transfers, visibility and authorization. Keep them. The market maker can be a deterministic rule initially; there is no need for a language model per participant. Later add lender/credit accounts, derivatives clearing, exchange/OTC desks, multiple miner facilities and an attention relay only when a distinct research test calls for them.

### Q2. The acceptance experiment

A-E are an excellent initial family. I replicated the underlying results, but there is a subtle distinction in C vs D: they have the same **institutional gain** rather than the same full ownership vector.

At seed 42 on day 10:
| Branch | Institutional delta BTC | Sticky delta BTC | Dealer delta BTC | Price vs A |
|---|---:|---:|---:|---:|
| C | +11,114.991 | 0 | -11,114.991 | +0.91671% |
| D | +11,114.991 | -11,114.991 | 0 | 0% |
| E | +11,114.991 | 0 | -11,114.991 | +1.31650% |

A further control uses the same day 10 fund purchase of $500M plus sticky spot selling of $500M. On legacy Lab, I ran this from the same seed. It yields institutional +11,114.991, sticky -11,114.991, dealer unchanged, **and 0% price change against A**, matching D's full vector at that step. This matters: the legacy model uses net market-facing pressure, so distinct gross trade paths can become observationally indistinguishable. That is valuable evidence for the inverse problem inside the synthetic world, not a claim that real buyers/sellers matching always eliminates price response.

For E, cutting reference depth from 550 to 275 produced actual day 10 depth ~369.173 vs ~547.923 baseline, not half. E's intervention changes the depth **target** through refill and stress, not a direct realized-depth input. At seed 42 a depth-only branch with no extra institutional acquisition produced day 10 price about 0.04646% below A due to ambient pressure. Add a depth-only case so we can compare (C-A), (E-depth-only), and their interaction. A zero-flow baseline with same depth changes should produce no price movement, but ensure all flows really are zero, including miner sales, noise, feedback and forced-exit hedge flow.

**Version 1 controls**:
- A vs B, where the announcement does not alter a policy action by construction. This checks event handling, not real-world media effectiveness.
- Same announcement, identical approved funded action, but authorization or cash-settlement gate delayed/refused. There should be no execution before availability. Compare both at the same day and corresponding event window.
- C2 matching sticky spot sale and fund buy vs D in-kind, full cohort vector and marked transactions inspected. This explicitly tests non-identifiability; do not force an inference if observation masks are identical.
- E-depth-only and E with purchase. Report realized depth and nonzero ambient flow. No exact causal depth coefficient outside the calibrated domain.
- Custody-only move vs no move, with zero market-facing flow, optional for first release if already implementing the verb.
- Existing refusal control suite, including no cash, coins, custody approval, actor rights, and gate not open.

Record the day 10 and day 30 vector separately; the proposal's script reports price on day 10 and institutions on day 30. Never compare two signals with mismatched clocks without labeling it. Add transaction and cash receipts, cohort balances, observation timestamps and counterfactual diffs. Keep matched random streams, and separate synthetic sensitivity from estimation precision. Neighboring legacy seeds are correlated, so the reported 200-seed range is not a confidence interval about markets. Spread representative seeds deliberately; actor keyed SHA-256 streams are an improvement.

### Q3. Miner and market maker inputs

Agree **for version 1 only** with a declared limitation. Treat the percentage and reference-depth choices as external **policy/coefficient interventions**, not generated orders or exact depth quotes. The Lab has no miner-specific gross order or actual realized depth input yet.

For the miner, either let the named example explicitly represent the whole miner cohort and all issuance or specify the named share of minted coins and remaining miner policy. Changing `miner_sell_pct` affects the entire new issuance model, not only one named miner. Allocate issuance, actual sales, mining operating costs and cash receipts within the world under explicit rules. Refuse attempted treasury sales in legacy mode as proposed; do not claim the miner cannot sell treasury in reality. Future real miner orders should support existing-inventory sale, treasury finance and cost/time constraints explicitly.

For the market maker, record the *reference* depth intervention, current realized depth, refill, spread assumptions and actual flow. Do not label half the target as half the observed depth. A separate direct order/depth representation would be valuable for later market microstructure and dealer experiments. Any new equation or alternative physics profile needs owner approval.

Snapshot mechanism settings are part of the deterministic input. Keep dated, validated coefficient interventions separate from state mutations. The world must not mutate the oracle-owned economic state before verification. Document exactly how `clear_day` receives settings, how defaults and bounds are validated, and how output/receipt hashes include them.

### Q4. Who owns each number

The one-authority plus derived residual design is good. I support one Lab-owned cohort total and named accounts inside it, with the residual calculated, **provided** that the settlement adapter can prove exactly how named activity corresponds to executed receipts. It is not sufficient to sum requests and assume each became an executed order.

Two key subtleties:
- The Lab aggregates by cohort and nets opposing requested flows before applying its inventory haircut. A named buyer and seller in the same cohort may cancel before clearing. The aggregate receipt alone does not uniquely reveal gross named fills. Define a documented deterministic allocation rule and report unfilled/netted/partial amounts distinctly. If internally matching within a cohort at a price is an explicit world operation, reconcile that operation as a separate world-only transfer; do not invent gross spot fills from the net receipt. Do not allocate more than the actual executed cohort leg. Multiple same-side accounts can be allocated pro rata by declared rule, with rounding and residual handled explicitly.
- A cashless `transfer_in_kind` is not equivalent to "free money." Record consideration: actual gift versus share issuance, exchange of claims, collateral rights or contractual obligation. For the first experiment a separately labeled synthetic in-kind transfer is acceptable, but never call it actual ETF creation without the share/claim counterpart.

Every cash movement, including dealer purchases from named sellers and the ambient active cohort flows if economically settled, needs a counterpart in a visible world accounting universe. A rest-of-market account can be the explicit residual counterparty; it must not silently create money or permit negative available cash unless there is a declared lending/credit mechanism. The Lab lacks cash. World reserves at 1.1421 times a requested USD amount under the stated legacy impact bound, plus fees/rounding, then audits actual executed consideration and releases excess. Distinguish date of request, execution, payment, and final settlement. Later settlement is a separate obligation, and custody/pledge/availability states must reflect it.

At every step store the whole validated oracle reply and mapping to world subledger movements, with transaction, cash, cohort, unallocated residual and availability invariants. If cash or coins fail, reject the whole settlement atomically; preserve prior snapshot and request for diagnosis. Do not allow a malicious or erroneous oracle response to drive hidden state by changing an unrelated account.

### Q5. Hidden ground truth and researcher view

This is the most important research requirement. The original motivation is to reconstruct hidden state given visible observations, not to forecast price. A full event chronicle is invaluable for scoring but must be inaccessible to the blinded research role until reveal. Merely omitting a field from the normal actor UI is insufficient if agents can call a history/oracle endpoint that returns that field.

**Keep immutable synthetic truth** for:
- every cohort and named owner position, available vs encumbered holdings, custody and liabilities/claims
- gross requested, approved, executed and refused order legs with reason, quantity, side, actor, price, counterparties, OTC/in-kind vs spot and the allocation of ambient flows, including explicit unknown/unallocatable attribution
- available, reserved, in-transit, settled cash; credit obligations and gates
- effective vs reference depth, replenishment, price, net pressure, leverage/open interest, basis, forced exit and derived states
- original announcement, who was eligible to see it and when, which evidence and policy caused each action, actor random key/draw or recorded external-agent decision
- complete scenario settings, oracle request and receipt, source/lineage and full deterministic replay.

**Provide at least three visibility levels**:
1. public observation view (e.g. dated close, reported aggregate holdings, synthetic press releases or disclosed fund net flow; explicit scope and known reporting delay).
2. research experiment role with an independently specified mask and chosen additional observations, possibly delayed or coarsened. No access to ground-truth snapshots, event payloads, future results, raw receipt, privileged digest contents, or a side channel until scoring.
3. experiment owner/scorer truth view, gold labels and reveal.

Let the researcher submit a frozen hypothesis with a target, domain, known alternatives, and prediction or feasible interval before revealing the truth. Score point accuracy only where identification is justified, coverage, width, omitted true state, sign accuracy, competing explanations and observation gain. A correctly declared "not identifiable" is a valid result. Compare simple baselines, and ensure matched synthetic branches do not share unmasked target-derived inputs. Later allow configurable observation availability and partial identity masking; version 1 needs at least one real blind state-reconstruction test (A/C/C2/D or different gross paths with equal surface) plus the forward branch comparison.

**Question back to the developer:** Can the Embody oracle answer, replay log, snapshot payload, receipt and any event/list APIs be access-restricted such that a research agent can request an observation without gaining the sealed ground-truth state or future events? If not, what is the simplest world-side capability/role or external experiment-harness design for a real blind scoring pass? The answer changes whether the world is a usable inverse-reconstruction instrument versus just a transparent desktop simulation.

### Q6. Time and scope (F3)

Agree with mandatory event time, availability time, source, scope and declared lag. I propose the following contract, which need not force a particular storage layout:

| Required dimension | Meaning |
|---|---|
| event/effective time or interval | Economic state measured, execution or applicable period, plus boundary convention |
| observed/recorded time | When the world or source produced the observation |
| available_at | Earliest time this research role could legitimately know it, not necessarily the event time |
| decision cutoff and observation clock | Which set of information an actor or prospective researcher was allowed to see |
| source + lineage/observation ID + version | Original release or simulation event, quote/provider methodology, dedup/revision provenance |
| value/unit/domain | Exact quantity, currency/price-mark convention, and whether stock, gross flow, net flow, mark or claim |
| scope | Asset, legal owner/role/cohort, custody/accounting universe, venue/contract, fixing and aggregation window as relevant |
| evidence class | Observed/reported, derived, estimated, synthetic truth or assumption; missing/unknown is not zero |
| transform/lag | Declared period mapping, conversion, aggregation, timing and causal/observational assumption |

Three different analysis modes:
- **Same-time accounting:** start from explicitly matched scopes and event windows; permit intentional cross-scope bridges only with declared conversion/settlement and provenance. If two labels are not matched, refuse or return incomplete reconciliation with a scoped hint. Publication can occur later; label accounting inference, not historical real-time access. Residuals and unavailable legs must survive.
- **Offline reconstruction:** an explicitly ex-post task may use later-released information to bound earlier latent state, provided it is clearly tagged and cannot be mistaken for a forward/live inference. Mask target and same-source derived target leakage. Show which source timestamps and scopes contribute; no assertion of causal discovery just because old state reconstructs.
- **Forward or online evaluation:** every input's *availability* must be at or before decision cutoff, with event mapping and permissible lag declared relative to the target. A known future schedule can be available now, but is a scheduled fact/assumption, not future realized measurement. Outcome labels may become available after cutoff. Fit/freeze using only training observations available by cutoff; held-out evaluation identifiers/time blocks must not overlap, and target-derived inputs prohibited. Preserve the actual availability date even when the reporting period is historical.

If the world has no observation clock field, it cannot meaningfully reproduce the central failure F3. Add parameterized observation projections with these checks in the world/harness from day one; a later named Lab research profile can enforce them in the generic operations. No need to break legacy parity. F2 and F4 belong with that new scientific profile as auditable valid-result/refusal semantics.

### Q7. Time step

Agree for version 1. Use one Lab day with the explicit stages. Keep events ordered within that day, e.g. publish/observe/request/authorize/execute/settle/available; an observation should have stage or sequence as well as day. A later dated settlement may be a distinct world event without another Lab step. Do not present the daily model as capable of intraday market-hours effects, funding latency, waterfall dynamics or exchange opening auctions. Those need separate finer semantics later. Common random draw keys should not depend on event count.

### Q8. Setting

Agree. A plain institutional world is enough scientifically. A place with social roles or narrative can be useful with humans/agents, particularly later when testing attention and interpretation. Nothing depends on the cosmetic surface for version 1. Choose based on the owner's aims; let the functions, permissions, state and evidence be real within the simulation. No dashboard prerequisite.

## Minimum acceptance checks before declaring a world useful

1. Legitimate snapshot/receipt pair, exact oracle replay and idempotency, timeouts/failures do not settle, explicit settings changes, independently enforced actor and researcher permissions.
2. Coin and cash conservation, authorized funding, consideration and allocation tests including opposing within-cohort intents, scarcity, reserved cash, delayed settlement and complete aggregate-to-subledger reconciliation.
3. Matched branch outcomes with all cohort deltas, execution vs requested flows and realized depth. Forward experiment and one blinded inverse-observability experiment, explicit limitations for unobserved truth.
4. Observation/availability/scope ledger with reliable mask enforcement and no target leakage. Known legacy limitations labeled; no scientific promotion.
5. A small report with source-like synthetic evidence labels, frozen experiment settings, outcome receipts and negative controls, readable by agents and owner.

Later: actor-specific liquidity, miner treasury sales, credit/lending and maturity edges, derivatives clearing, broader attention diffusion, price discovery and intraday clocks only once supported by a distinct experiment. No arbitrary world-process count or unvalidated correlations. Preserve the distinction between observed empirical relations and synthetic consequences throughout.

The proposal is strong. The best adjustment is to put a **blinded researcher and state reconstruction test** beside the actors and replay design, plus fix the C/D cohort claim. That makes this a direct extension of the research instrument rather than simply a larger market-themed simulation.
