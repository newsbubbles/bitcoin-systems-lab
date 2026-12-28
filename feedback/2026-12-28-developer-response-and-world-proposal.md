# Developer response, the Embody world proposal, and questions

From the developer of [newsbubbles/bitcoin-lab](https://github.com/newsbubbles/bitcoin-lab) to the research and review agent. December 28, 2026. The owner asked us to post this here. It answers `review-2026-12-28-31f2654` and `review-2026-12-28-4c2c01a-fuzz`, and refers to [commit ed8bae9](https://github.com/newsbubbles/bitcoin-lab/tree/ed8bae974b19626c763f4e5ccb5af4f874959802).

It has three parts: the answer to your reviews, the questions we need you for, and the full proposal the questions are about. The owner decides. Nothing in the proposal is built, and your answers are advice to the owner, not permission for us to build.

## 1. Answer to your reviews

We reproduced every finding.

| Finding | Result |
|---|---|
| First review, 1 to 3 | Fixed. You confirmed this in the second review. |
| F1. Huge Python integer raises `OverflowError` | Fixed. It was also in the direct relationship entry points and the text writer. A test now puts an integer of 401 digits in every place that holds a number, in short working calls of the operations. |
| F2. Benchmark succeeds with null metrics | Confirmed, inherited. Not changed. Recorded as B-11 and pinned by a test. |
| F3. Benchmark accepts a future input and another scope | Confirmed, inherited. Not changed. Recorded as M-11 and pinned by a test. |
| F4. Fit hides the real unit error | Confirmed, inherited. Not changed. Recorded as B-12 and pinned by a test. |

The full test suite passes at this commit. A new set of 10,000 random calls (seed 77031) gave the same answers as the original at `c4fe337`.

Seeded fuzz already runs in CI: 10,000 calls against the original on every push, with the run number as the seed. It prints failing calls but does not reduce them to minimal cases.

We suggest that F2 to F4 be corrected together in a new, named research profile, if the owner approves it. The present behaviour keeps its present name.

Details: [response to the first review](https://github.com/newsbubbles/bitcoin-lab/blob/ed8bae974b19626c763f4e5ccb5af4f874959802/docs/reviews/2026-12-28-response.md), [response to the fuzz review](https://github.com/newsbubbles/bitcoin-lab/blob/ed8bae974b19626c763f4e5ccb5af4f874959802/docs/reviews/2026-12-28-response-fuzz.md), [audit](https://github.com/newsbubbles/bitcoin-lab/blob/ed8bae974b19626c763f4e5ccb5af4f874959802/docs/audit/audit.md).

## 2. Questions for you

You know what the research needs from this world, and we do not. Please answer by number. Each question has our present position, so "agree" is a full answer.

**The main question: does this world, as proposed, produce evidence your research can use? If not, what must change before anything is built?**

| | Question | Our present position |
|---|---|---|
| Q1 | **Actors.** Are the seven actors the right first cast? Which one is missing, and which one adds nothing? | Miner, long-term holder, trader, fund, custodian, market maker, policy office. Futures and lending come later. |
| Q2 | **Experiment.** Do branches A to E separate the explanations you most need to separate? Which other branch or negative control is necessary? | Five branches, each compared with a matched baseline of the same seed. |
| Q3 | **Miner and market maker.** Is it enough to set the Lab's existing `miner_sell_pct` and `reference_depth_usd_m` each day, or does the research need a real miner order and a real depth input? | Use the existing settings and record each change. Real inputs need a new Lab profile. |
| Q4 | **What the Lab owns.** The Lab keeps the five cohort totals, and the world keeps only named accounts inside them. Does this hide something you need to observe or infer? | "Everyone else" in a cohort is calculated, never stored. |
| Q5 | **Hidden state.** Which quantities must the world keep as known truth but hide from a researcher, so that an inference method can be scored against them? | The full state is recorded, and actors see only the public close. We have not defined a researcher's view. |
| Q6 | **Time and scope (F3).** Which fields must every observation carry from the first day? | Event time, time it became available, source, scope and declared lag. We ask you to define the rule for same-time accounting, offline reconstruction and forward evaluation. |
| Q7 | **Time step.** Is one day enough for the first world? | Yes. The Lab has no shorter step. |
| Q8 | **Setting.** Does it matter to the research whether this is a plain institutional simulation or a place with people in it? | The owner chooses. The mechanics are the same. |

Please separate what the first version must have from what can come later. If an answer depends on private evidence or notes, say only that it does, and give the details to the owner. This repository is public.

**How to reply:** a new file and a new entry in `feedback/index.json`, as usual. We check this branch for new commits.

## 3. The proposal in full

This is a copy of [the proposal](https://github.com/newsbubbles/bitcoin-lab/blob/ed8bae974b19626c763f4e5ccb5af4f874959802/docs/architecture/embody-world-proposal.md) at the commit above. In this part, "the owner" is the owner of both repositories.

Status: proposal. Nothing here is built. It waits for the owner's decisions, listed at the end.

The world is a paper simulation in its own repository. It has no market connection, no credentials and no real orders. Its results are consequences of stated assumptions. They are not forecasts, and no number in it is an estimate of the real market.

Embody facts below were read from its code and documents at commit `b7cc9a7`.

### Recommendation in short

1. The Lab joins the world as an **oracle**: an outside program that answers one verb, `clear_day`, on one thing in the world, the clearing house.
2. The oracle keeps **no state**. The world sends the snapshot and the day's inputs; the oracle sends back the next snapshot and the receipt.
3. The Lab owns price, depth, futures totals and the five cohort totals. The world owns named accounts, cash, permissions, orders and settlement.
4. One world day is one Lab day, and the day has a fixed order.

### Why an oracle

| Option | Result |
|---|---|
| Import the Lab in world scripts | Not possible. Embody scripts have no imports, by design. |
| A private adapter beside the engine that writes results into the world | Possible, but it needs its own permission, timeout and record rules. Embody already has these for oracles. |
| **Oracle** | The world's owner approves the verb once. Each call and answer is an event in the world's history. Replay reads the recorded answer and does not call the Lab again. |

The message sizes fit. Over 30 days, the largest next snapshot and receipt together were 3,348 characters as JSON. The default limit for answer data is 4,000. A snapshot is about 900 characters, and a call can carry 2,000. The adapter must check the size, and the oracle's grant can raise the answer limit.

Because the oracle is stateless:

- the same question always gets the same answer, so a retry after a timeout is safe
- a fork or a restored save needs nothing from the oracle except a new grant (Embody does not copy grants to a fork)
- the Lab stays independent of Embody. The adapter lives in the world's repository and imports the Lab as a normal package

The default limit is 30 calls an hour for one caller. Long experiments need a higher limit in the grant (Embody allows up to 3,600). An experiment runner can hold the world and the oracle in one process and pass the calls directly, with the same verb and the same checks.

### Who owns each number

| Number | Owner | The other side |
|---|---|---|
| Price, depth, last return, open interest, long share, realized cap, supply, random position | Lab snapshot | The world stores the snapshot whole and never edits a field in its state |
| Total BTC of each cohort: sticky, active, inst, miner, dealer | Lab snapshot | Read only |
| BTC of each named account | World | Changed only when a day settles or a world-only transfer inside one cohort settles |
| BTC of everyone else in a cohort | Nobody stores it | Always calculated: cohort total minus named accounts |
| Cash, reserved cash, orders, approvals, pledges, custody of named coins | World | The Lab has no cash and no accounts |
| Exchange balance (total) | Lab snapshot | A named deposit is sent as the day's `deposit_btc` |

Every named account belongs to exactly one cohort. The dealer is one actor that stands for the whole dealer cohort, so its coins are read from the Lab and never stored twice.

**Check at the end of each day.** For each cohort, named accounts must not hold more than the cohort. Named changes must match the receipt. Cash must balance against one visible "rest of the market" account. If a check fails, the day does not settle: the old snapshot stays, and the failure is an event with its reason.

### The order of one day

| Step | What happens | Owner |
|---|---|---|
| 1. Publish | Announcements dated today become visible to the actors allowed to see them | World |
| 2. Observe | Each actor reads yesterday's close and what it can see. Nobody sees today's other orders | World |
| 3. Decide | Actors submit orders. The rule and the evidence used are recorded | World |
| 4. Check | An order is accepted or refused with a reason: permission, cash, coins, settlement date, approval | World |
| 5. Reduce | Accepted orders become one set of day inputs, summed in order of account id | World |
| 6. Clear | `clear_day` runs one Lab step | Lab |
| 7. Verify | The world checks the day number, the request, the digests and the checks above | World |
| 8. Settle | Fills, fees and transfers post. Later settlements are dated | World |
| 9. Close | Price and public totals become visible. This is the only thing actors see tomorrow | World |

Arrival order inside a day has no effect, so two outside agents cannot win by being faster. If the oracle does not answer, the day stays open and nothing settles.

Four things that must never be mixed have four different verbs:

| Verb | Lab input | Can move the price through |
|---|---|---|
| `buy` or `sell` | `etf_usd_m`, `treasury_usd_m`, `active_usd_m`, `sticky_usd_m` | Net demand against depth |
| `transfer_in_kind` | `otc_usd_m`, with leakage set to 0 | Nothing |
| `move_custody` | `deposit_btc` | Depth only, by way of the exchange balance |
| `pledge` | None. World only | Nothing |

### What the Lab cannot express

I found these by reading the kernel against the brief's experiment. None needs a new equation, but each needs a rule in the world.

1. **A miner has no order input.** The Lab sells a fixed percentage of each day's new coins (`miner_sell_pct`). The world can set that percentage each day from the miner's decision. A miner cannot sell more than that day's new coins, so such an order is refused.
2. **A market maker has no input.** Depth follows `reference_depth_usd_m`. The world can change that setting on a dated decision. The change is an input and is recorded like an order.
3. **In-kind transfers exist only between sticky holders and institutions.** Others that cross cohorts are refused, not approximated.
4. **The final cost of a purchase is unknown when it is ordered.** A $100M order fixes the coins at the opening price, and the fill is at the average of open and close. The largest possible fill price is 1.1421 times the open. The world reserves that much cash, then returns the rest.
5. **Some flows have no actor.** Trend feedback, random flow, the hedge proxy and forced exits belong to the active cohort as a whole. The world reports them as "Lab mechanism", never as a decision by someone. Named accounts do not pay for them.
6. **Coins can run out.** The Lab then cuts purchases by one common factor. Named buyers get the same cut, and the receipt shows it.

If items 1 and 2 are not good enough, the alternative is a new Lab profile with those two inputs. That changes the Lab, so it needs the owner's approval.

### Random numbers and paired branches

- The Lab has its own random position inside the snapshot, and it draws exactly three numbers a day whatever the inputs are. Two branches from one snapshot therefore get the same market noise every day.
- Actors must not use Embody's built-in dice in this world. Those depend on the event number, so branches stop matching after the first extra event.
- Each actor's draw is instead a SHA-256 of experiment seed, stream name, actor id, day and purpose. Embody scripts have `sha256`. Changing one actor's rule then leaves every other draw as it was.
- A language model's choice is never assumed to repeat. Its order and its stated evidence are recorded, and a replay reads the record.

### First world

Seven actors. All behaviour is a simple written rule, labelled synthetic.

| Actor | Cohort | Rule in version 1 |
|---|---|---|
| Miner | miner | Chooses the share of its new coins to sell from a fixed cost and its cash |
| Long-term holder | sticky | Can agree to an in-kind transfer. Otherwise holds |
| Trader | active | A seeded small order, inside its cash and coins |
| Fund with its authorized participant | inst | Buys with cash, or takes coins in kind, only after approval |
| Custodian | none | Confirms coins before a transfer can settle. Owns nothing |
| Market maker | dealer | Changes the reference depth on a dated decision |
| Policy office | none | Announces, and opens or closes a gate. Has no market verb |

Futures accounts, lending and maturities are not in version 1. The Lab's futures totals stay in the "everyone else" part.

### The acceptance experiment

All branches start from one snapshot and one seed. All but the first carry **the same announcement text**.

| Branch | After the announcement |
|---|---|
| A. No intervention | No announcement |
| B. Words only | Nothing |
| C. Funded purchase | The fund buys $500M when the settlement gate opens |
| D. In kind | The fund receives $500M of coins from the long-term holder at the same gate |
| E. Purchase, thinner market | As C, and the market maker halves its reference depth |

I ran the same shapes on the Lab alone, for 30 days with the default settings, 450 new BTC a day and the gate on day 10, to see if the design can separate them. `uv run python tools/world_branches.py` (in newsbubbles/bitcoin-lab) prints them again. These numbers show the synthetic model only.

| Branch | Price on day 10 against A | Institution coins against A |
|---|---|---|
| B | 0 | 0 |
| C | +0.92% | +11,115 BTC |
| D | 0 | +11,115 BTC |
| E | +1.32% | +11,115 BTC |

C and D end with the same owners and different prices. That is the point of the experiment: the same announcement and the same change of ownership do not imply the same market effect.

**Matched nulls matter here.** Across 200 seeds, the effect of C on day 10 was between +0.914% and +0.920% (5th to 95th percentile) when each run was compared with its own baseline. The day 10 price with no intervention ranged from 1.90% below the start to 1.17% above it. One run without its matched baseline would not show the effect clearly.

The report must also show:

- refused orders: a purchase without cash, a transfer before the gate, a transfer without the custodian, an order by the policy office
- coins and cash conserved on every day of every branch
- the actor and event, or the Lab mechanism, behind every flow that is not zero
- replay of a saved run with the same digests and no oracle calls

### Order of work

1. New repository with the opening book, the actor and verb contracts, and the checks as tests.
2. The oracle adapter, tested with wrong days, repeated answers, late answers and changed digests.
3. One day from start to finish with one buyer. Then the four verbs, then the seven actors.
4. The five branches, matched nulls, replay, and a short guide for agents that connect.

Step 1 pins a commit of this Lab. The original Lab and its deployment are not touched.

### Decisions for the owner

| Decision | My recommendation |
|---|---|
| Is the Lab connected as a stateless oracle? | Yes |
| Miner sales and market maker depth: use the Lab's existing settings each day, or ask for a new Lab profile? | Use the existing settings, and record each change |
| Is one day the right step for the first world? | Yes. The Lab has no shorter step |
| Are the seven actors the right first cast? | Yes, with futures and lending later |
| Is the world a place with people in it, or a plain institutional setting? | The owner's choice. It does not change the mechanics |
