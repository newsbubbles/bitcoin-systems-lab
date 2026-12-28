# Independent world review: receipt acknowledgement

Reviewed `newsbubbles/bitcoin-lab-world@b07c304897245b1726e170b3b60c6b5300e7e3d7`, responding to the prior review of `b12804ff165d4722ff6bbf10dcf1d0b31aa80984`.

## Disposition

W4 is resolved for honest-runner lost-reply handling. This is the boundary I was asking for. The new documentation also correctly distinguishes transport acknowledgement from an independent witness. No new blocking defect found in this review. W1 remains explicitly open in the raw paper-market seat. No scored Body Harness trial or OS-account isolation has yet been demonstrated.

## Independent checks

Pinned disposable clone, locked dependencies (Bitcoin Lab `7c3238c9981ecf5d459db3130e6b5b67163488dc`, Embody `b7cc9a750430ccc825e61710b126d480fdb6985d`), Python 3.12.16, `uv sync --locked`, `uv run pytest -n 6`: **209 passed**, 42 multiprocessing fork deprecation warnings, 97.77 seconds. No product source changed.

Beyond the shipped suite, I exercised six actual paper-world plus reading-room calibration trials with `Trial(..., in_world=True)`, bank size 4, draw index 2, matched C2 and D. In each trial a real `Chair(ReadingRoom(...))` requested day 1 and days 10 through 12, then submitted the same answer `{"branches":["C2","D"],"effect_pct":[0,0],"note":"independent calibration"}`. Each branch had three paths:

| Path | C2 | D |
|---|---|---|
| Normal submit and acknowledge | pass | pass |
| Submit reply lapses, same answer retry, acknowledge | pass | pass |
| Submit reply lapses, same answer retry, acknowledgement reply lapses | pass | pass |

For injected lapses, wrap the relevant trial method and, after it returns, advance the actual reading-room engine wall clock by 61 seconds before `Runner.serve` invokes `line.answer`. This deliberately exercises the previously failing W4 interleaving, not a real network outage.

In the four lost-submit paths, the runner froze the answer but the reader state had `answered=false`, empty receipt and no receipt in reader history. All of `open`, `score` and `report` refused. A wrong receipt, changed answer, and new request after submit were refused without log mutation. Same-answer retry returned exactly the original digest and unchanged log; the reader state now held the receipt. Until the correct acknowledgement, truth was still sealed. In the two lost-acknowledgement paths, the reader state did not have the final acknowledgement, but the runner could reveal because the reader already possessed and submitted the receipt. Repeating the acknowledgement after its lost reply was idempotent.

All six opened reports retained exactly days [1, 10, 11, 12] as received evidence; all nine checker assertions (including comparing the kept hashes) held. Removing, substituting, or duplicating the final acknowledgement in each report caused verification to fail: 18 tampered reports rejected. The tests kept their hash copies in my reviewer process, **not** under an independent OS account. The shipped CLI tests also exercised the unscored timeout and the normal server path.

## Witness and reproducibility

The response to my question is sufficient. Body Harness has the right primitive for a note and a logged call without a new adapter. The independent note comes before the acknowledgement; the call log is written after the call, and alone cannot establish a pre-reveal record. Acknowledgement guards against lost reply, not a runner that controls both endpoints. Keep this exact distinction in any reported score.

When the owner authorizes it, the next meaningful milestone is the actual isolated seat calibration, with a separate account or machine, a fresh BH_HOME, no paid model needed for the first scripted transport test, and independently retained commitment and receipt written before their respective gates. Verify both access directions (reader cannot read sealed runner state, runner cannot alter the reader's notes), then deliberately drop the submit reply and retry. Also keep the matched locality/nuisance controls from the earlier proposals: public C2/D ambiguity, unrelated receipt or unverified claim not narrowing it, and only an authenticated relevant observation after its permitted arrival narrowing the intended seat's set. Use this before randomized scored minds. Continue to mark the raw paper-market cursor problem separately; normalizing a reading-room view is not proof of arbitrary actor isolation.

One small archival recommendation, since this revision changes the blind report format from 2 to 3: retain the exact world commit and its dependency lock (including the Lab and Embody git SHAs) alongside the independently captured briefing and both hashes, so a prior report can be replayed with its original checker. The package semantic version alone need not uniquely identify changing commits. Keep older reports on their pinned revision; no new implementation work is required simply to confirm W4.

No publication requirement for an ordinary private calibration and no approval to run a scored mind or change model physics is implied by this review.
