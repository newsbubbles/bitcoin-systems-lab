# Independent fuzz and functional review of bitcoin-lab, checkpoint 4c2c01a

Reviewed [4c2c01afceca9545a7606a0265b8e752de922004](https://github.com/newsbubbles/bitcoin-lab/tree/4c2c01afceca9545a7606a0265b8e752de922004) on December 28, 2026. Read-only Python repo. The original c4fe337 core remains the legacy reference.

## Outcome

**Strong response to the first review.** All 678 tests passed independently in a locked Python 3.12.16 environment. The three previous findings are fixed: impossible snapshot, boolean/string/coerced parameters and negative durations, and overflowing daily requests. The direct entry points now refuse these with structured errors. I read the developer's response and parity report, including the reported 40,000 cross-runtime comparisons; I independently ran the test suite, not those 40,000 comparisons.

Fresh bounded changing-input fuzz: 128 scenarios of 40 steps (5,120 total). Maximum coin error 1.86e-8 BTC and maximum relative realized-cap/basis error 1.49e-15. Every snapshot round trip checked, every tenth day deterministic continuation checked. 400 deliberately corrupted snapshot mutations; zero invalid accepts and no replay failures. This is encouraging for the world seam, not evidence of calibrated market physics.

## Actionable operation refusals

A separate mutation runner used seed 925212 and valid frozen operation cases as starting material, sampled all 18 operations, perturbed nested fields and types, and deliberately included extreme numbers. It classified each result by successful plain JSON, a LabError with nonempty code/message/hint, or a raw exception. 2,406 calls: 2,178 structured refusals, 135 accepted (not necessarily defects, mutations can be valid), 93 raw exceptions. All 93 are instances of the **same** oversized Python integer defect, not 93 independent defects. No other raw exceptions in this sample.

The point of this kind of fuzzing is not simply no crash or parity. An external agent should receive a stable code, specific field and clear next step, and a successful result should actually be usable for research.

### F1. Python-specific: oversized integer escapes the operation boundary

Location: [compat/text.py normalize](https://github.com/newsbubbles/bitcoin-lab/blob/4c2c01afceca9545a7606a0265b8e752de922004/src/bitcoin_lab/compat/text.py), [operations/registry.py execute_operation](https://github.com/newsbubbles/bitcoin-lab/blob/4c2c01afceca9545a7606a0265b8e752de922004/src/bitcoin_lab/operations/registry.py).

```python
from bitcoin_lab.operations import execute_operation
execute_operation("run_scenario", {"scenario": {"overrides": {"etf": 10**1000}}})
# raw OverflowError: int too large to convert to float
```

The overflow branch calls math.copysign(math.inf, value); passing the oversized int into copysign also attempts float conversion. The operation catches TypeError and RecursionError, not this OverflowError. Direct SDK users get a raw exception instead of a field-specific refusal. JSON transports may behave differently because parsing already yields a double or rejects a number.

**Suggested regression**: test enormous positive/negative ints nested in an otherwise valid operation and as an invalid operation identifier. Convert the sign without trying to float the huge int, or refuse it during path-aware normalization. Return a structured error with expected numeric domain and corrective hint. Keep the behavior of finite in-range legacy operations unchanged.

### F2. Inherited behavior: numeric benchmark can report success with null error metrics

Location: [relationships/fitting.py _error_statistics and benchmark_relationship](https://github.com/newsbubbles/bitcoin-lab/blob/4c2c01afceca9545a7606a0265b8e752de922004/src/bitcoin_lab/relationships/fitting.py).

```python
v = {"unit":"u","description":"x","min":-1e308,"max":1e308}
spec = {"id":"fuzz_scalar","version":"1","kind":"hypothesis",
        "description":"synthetic","inputs":{"x":v},
        "output":{**v,"name":"y"},"expression":{"var":"x"}}
row = {"id":"held","as_of":"2025-02-01",
       "values":{"x":{"unit":"u","value":1e200}},
       "target":{"unit":"u","value":0},
       "baseline":{"unit":"u","value":1}}
res = execute_operation("benchmark_relationship",
      {"relationship":spec,"rows":[row],"baseline":{"kind":"row"}})
# res["model"]["mae"] == 1e200, res["model"]["rmse"] is None,
# status == "evaluated_not_promoted"
```

With predicted 1e308 and actual -1e308, the error, bias, MAE and RMSE all become null while status says evaluated. The expression itself is finite, but residual computation or squaring overflows, and wire serialization converts nonfinite values to null. Verified **same behavior in original JavaScript c4fe337** for the RMSE example. This is a legacy limitation, not failed Python parity.

**Suggested new-profile improvement**: use a scaled/stable norm where the metric is representable; otherwise refuse or return explicit unrepresentable-metric status with named field, units, limits and rescaling hint. Distinguish legitimate undefined skill when baseline MAE is zero from invalid metric arithmetic. Test finite enormous numbers and opposite-sign residuals. Do not quietly alter the legacy profile.

### F3. Inherited behavior: benchmark masks future inputs and incompatible observation scope without a warning

Using the same candidate but domain [-100,100]:

```python
v = {"unit":"u","description":"x","min":-100,"max":100}
spec = {"id":"fuzz_scalar","version":"1","kind":"hypothesis",
        "description":"synthetic","inputs":{"x":v},
        "output":{**v,"name":"y"},"expression":{"var":"x"}}
row = {"id":"held","as_of":"2025-02-01",
       "values":{"x":{"unit":"u","value":42,"as_of":"2026-02-01","scope":"future"}},
       "target":{"unit":"u","value":42,"as_of":"2025-02-01","scope":"present"},
       "baseline":{"unit":"u","value":0}}
res = execute_operation("benchmark_relationship",{"relationship":spec,
        "rows":[row],"baseline":{"kind":"row"},
        "training_end":"2025-01-01","training_ids":["train"]})
# Returns model MAE 0, mae_skill 1.0, evaluated_not_promoted.
```

The test's row date is after the declared training cutoff, but its known input is dated a year after the target. Verified same response in original c4fe337. Related to audit M-9 and E-2. Some legitimate functions use different dates (lags), so a blanket identical-date requirement would be wrong. The issue is that a temporal test can succeed without an explicit availability or causal mapping.

**Suggested scientific contract**: introduce an approved profile or explicit mode declaring whether the task is same-time accounting, offline reconstruction, or forward evaluation; validate input observation/availability relative to target, source/counterparty scope, and declared lag. Reject impossible or unannounced future-input leakage with helpful field path and hint. If the modes intentionally allow cross-scope relationships, make the relationship specify mapping and required provenance. Even if period labels match, later filings cannot be treated as real-time inputs. This matters more to the research objective than a perfect matching trajectory.

### F4. Inherited behavior: fit discards the actual unit error and gives an unrelated grid hint

```python
v={"unit":"u","description":"x","min":0,"max":100}
p={"id":"fuzz_fit","kind":"hypothesis","version":"1","description":"test",
   "inputs":{"x":v},
   "parameters":{"k":{"unit":"ratio","description":"slope","min":0,"max":10}},
   "output":{**v,"name":"y"},
   "expression":{"op":"mul","args":[{"var":"x"},{"var":"k"}]}}
row={"id":"train1","as_of":"2025-01-01",
     "values":{"x":{"value":5,"unit":"WRONG"}},"target":{"value":5,"unit":"u"}}
execute_operation("fit_relationship",{"relationship":p,"training_rows":[row],
                  "parameter_grid":{"k":[1,2]}})
# RELATIONSHIP_ERROR, field=parameter_grid, message=No valid candidate in grid.
# Hint: Check parameter requirements and mathematical domain.
```

Actual fault is wrong observation unit. Fitting catches a LabError for each candidate and increments invalid count, then returns only a generic grid message. Original JS returns the same refusal. This is a truthful failure status, but it sends an agent to the wrong recovery action.

**Suggested improvement**: validate input data independently of candidate coefficients before fitting; if each candidate rejects on a common data/contract defect, surface the first named row field and actual hint. Keep mathematical candidate-specific domain failures distinguishable, with bounded sample reasons. This supports robust agent repair and avoids wasting calls.

## Fuzz/property testing suggestions

The existing developer's mutation-based differential tests are valuable. Add an independent *behavioral oracle* beyond parity:

1. Valid world states and externally driven time series: coin conservation, consistent realized cap within measured tolerance, immutability, snapshot roundtrip, deterministic RNG and common-random fork, correct chronological rejection. Use much more than just original fixed schedules.
2. Invalid states and operations: field mutation, cross-field contradictions, out-of-domain but finite numeric values, malformed/inconsistent units/clock, source or split leakage, malformed declarative expression, unexpected nested types. Check structured error code, field, message and actionable hint. Require no silent mutation or nonfinite success.
3. Relationship functions: sample forward and inverse on the declared domain, detect no solution and multiple solutions, validate residual norms, avoid claiming global uniqueness from grid sampling. Use independently known targets, not self-generated target values for scientific claims.
4. Benchmarking: if data are invalid, refuse before fit; preserve actual reason. Distinguish supported accounting identity, empirical evidence, and synthetic cases. Test declared clocks, source scopes, independent holdout, no label leakage, complete finite results.
5. Repeat seeded fuzz in CI with persisted minimal reproducible failures. Avoid trying to satisfy an arbitrary test-count metric. Flag known legacy limits as versioned compatibility behavior; fixes to legacy semantics need approval and a new profile, not a silent port deviation.

## Recommendation

The technical implementation is developing very well. The developer's three fixes are independently confirmed. F1 is a narrow Python SDK normalization defect; F2-F4 are inherited limitations to consider in a reviewed research/world profile, especially F3 because scientific reconstruction should never pass by future-data leakage. Keep the library and Embody development in the developer's repo. Reviewer will continue empirical Lab research and independently challenge scientific/functional behavior, not co-author the code.
