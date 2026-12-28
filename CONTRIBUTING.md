# Contribution guide

Keep the project an independently authored, educational local prototype. Begin by reading the [model](docs/MODEL.md), [provenance](docs/PROVENANCE.md) and [test plan](docs/TESTING.md). Maintain integer tenth-mm geometry, exact count and area reconciliation. Preserve the restricted horizontal-row family and clearly label any algorithm extension.

For a model change, add an independent expected result rather than simply updating a screenshot. Verify bounds and nonoverlap, empty and error states, deterministic tie handling, original and rotated-only comparison and the no-trailing-gap convention. For visual changes, ensure actual SVG coordinates are still calculated, the ledger remains equivalent, native keyboard controls work, pending state and rejected results are preserved, and narrow viewports do not overflow.

Prefer one meaningful coherent source change at a time. Keep JavaScript readable, no obfuscated/minified source, no runtime dependencies, no hidden telemetry, no external data and no machine-use instructions. Keep documented public facts separate from invented examples. Do not include third-party assets, entrant code, real user records or imply an event affiliation. Run npm test and the documented actual-browser gate when available, and state which checks were really run.

This preview does not itself grant a separate reuse license. Do not change rights terms, publish distributions or activate external services without the repository owner's explicit authorization.
