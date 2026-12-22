# Phase 28 compact primary vs unchanged independent verification

Read and froze the [P28 START](START.md) before building and used separate [P27 evidence](../phase-27/README.md) for the comparator. Scope is own synthetic JSON display only. The compact primary validates the whole body without building an object tree; only the uniquely selected array's row offsets and selector-level Boolean results are retained. Marker lookups use exact nested string/index paths, minimum two positive string/Boolean/null markers and every protection marker explicitly false. The scanner still rejects all aliases of duplicate object keys, reserved names and unsupported raw Unicode, validates untouched strings, and uses exact raw slices for survivor bytes/numeric tokens. No unknown feature becomes a removal criterion.

The complete candidate system changes only its primary editor. It still invokes the independently implemented P27 validator with immutable P13 old scanner and the P26 independent selector; prefix/suffix, survivors, counts, ordering, all-removal and transaction failures are guarded. Scoped body reader, selected module mask, generation, local source digest plumbing, gzip handling and async unchanged. Same lab API, with the candidate's own expected manifest digest. Not an installable Loon plugin or permission check.

## Reproduction

Run from the Phase 28 directory:
```sh
node compact-display.test.cjs
node memory-gate-bench.cjs parity
node --expose-gc memory-gate-bench.cjs baseline identity 80
node --expose-gc memory-gate-bench.cjs optimized identity 80
node --expose-gc memory-gate-bench.cjs compact identity 80
node --expose-gc memory-gate-bench.cjs compact gzip 80
node --expose-gc memory-gate-bench.cjs optimized gzip 80
node --expose-gc memory-gate-bench.cjs baseline gzip 80
node --expose-gc memory-gate-bench.cjs compact identity 80
node --expose-gc memory-gate-bench.cjs optimized identity 80
node --expose-gc memory-gate-bench.cjs baseline identity 80
node --expose-gc memory-gate-bench.cjs baseline gzip 80
node --expose-gc memory-gate-bench.cjs optimized gzip 80
node --expose-gc memory-gate-bench.cjs compact gzip 80
```

Exact raw phase-26 original vs compact development adapter: 2,424 combinations; P26/P27/P28 complete system 1,387 byte/reason cases, including four switch masks, malformed/unknown cases, large numeric lexemes, protected rows, and identity/gzip. P26 previous 25 portable fixture groups rerun in Linux JavaScriptCoreGTK with pinned P18 harness; it is a legacy regression, not independent new blind evidence. Real localhost transport, independent curated blind and device outcomes belong to separate suites.

## Acceptance gate: failed; retain baseline

Node v24.24.0 on Linux x64, one serial lane in each separate process, exactly 197,514 decoded bytes, 153 selected targets, 10 warmups + 80 measured, 12 timed cells / 960 operations with no correctness failures. Collected RSS/heapUsed/heapTotal/external/arrayBuffers after each checked operation and before timed work, process max RSS prior to forced GC, GC events/durations within timed range via PerformanceObserver, CPU and wall p50/p95/p99, post-explicit-GC separately. Process CPU includes runtime GC workers, so it can exceed wall time. Sampled boundaries miss transient allocations during calls. Explicit GC occurs only after sample window and does not define acceptance. See full `memory-gate-bench.json`.

P27 optimized is the frozen primary comparator. Candidate over comparator (peak ratios; both blocks must pass):
- identity: AB 97,344/135,360 KiB (72%), BA 137,844/134,956 KiB (102%); fails BA and thus the target of 90% maximum.
- gzip: AB 132,788/146,940 KiB (90%), BA 150,540/141,140 KiB (107%); fails BA and thus the ceiling of 105%.
- Both identity CPU and wall p95 within ceiling; both gzip blocks fail CPU/wall p95 (CPU 115.3%/127.2%, wall 106.9%/149.7%). Large single-process memory variation is why peak acceptance requires two orders, not best-of.
- P26 stable baseline comparison is context, not substitute: identity ratios 70.0%/100.1%; gzip 87.0%/99.0%; detailed gates separate. No inference of an actual leak, allocator cause, phone speed or memory from these observations.

Keep P26 baseline as default. P27 and compact remain isolated experiments; no release or changes to formal plugin paths. Useful follow-up is decomposing managed heap high-water and zlib/allocator scratch residency with isolated allocations before a new predeclared gate, not retuning acceptance after the fact.
