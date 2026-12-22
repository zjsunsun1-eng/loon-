# Community archive content and proof

Synthetic public P29 service only. The rule is not meant for an existing app or arbitrary commerce data. Requirements were taken from the independent reviewer's public contract; its unseen inputs were not used in development.

| Mode | Core input and policy |
|---|---|
| `version:1` | Complete decoded UTF-8 JSON text. Within each enabled `events` or `archives` top-level array, remove only exact disclosed partner entries. Missing/non-array selected target invalidates the whole proposed edit; disabled target need not have that shape. |
| `version:2` | Complete decoded UTF-8 NDJSON, LF or CRLF (terminal newline compulsory for nonempty file). A candidate frame is an exact `{stream,record}` two-key wrapper with known enabled stream and object record. Keep blank/tab-space, arbitrary valid nonmatching JSON, unknown stream and extra wrapper metadata/control frames exactly. No eligible known rows in a selected stream is a safe no-op; unknown/control wrappers do not count as known surviving records. |
| Other | Unknown number or disabled flags return exact input. Bad flag types and malformed or unsupported text also return exact input, with explicit reason. |

Both flags default off. A partner row requires exactly the known business keys, optional string id/title only, exact paid placement/source/kind, false official/emergency, no navigation/comments (explicit null), and an actually empty images array. Missing fields, null/type aliases, extra top-level/nested fields, or any known protection leave the record. Global duplicate decoded JSON names or forbidden keys, strict framing, bounded body/depth/nodes/lines checks all run before commit. A selected module losing all known records aborts the whole proposal. Unknown shapes default to preserving original.

Survivor JSON field order/escape/numeric lexemes and all exterior bytes are kept, using original substring spans instead of parsed serialization. Removed row separator whitespace may be part of cut; NDJSON surviving physical lines including CRLF/blank/control are retained exactly. This API consumes already-decoded complete text. It does not infer HTTP state, authorize a writer, interpret a response encoding header, or perform domain/route matching; gateway must own those concerns. Both flags are snapshot-authorized upstream, not applied to user settings here.

`community-proof.cjs` independently validates changed responses in Node: P13 old parser, independently written typed object matcher, exact source-driven reconstruction of entire changed body, including unedited separators (v1) or exact retained source frames (v2). The proof never imports the primary engine, and must be called by gateway before any new entity/headers are committed. Both paths are bounded. Test exact bytes and rollback when the proof fails; neither source supplies Loon route declarations or MITM additions.

### Independent failure and repair
Initial proof `f706580a2c3d307690d935bebd2dad71dc3c342f` accepted a forged `v1` candidate whose retained row values and exterior bytes were unchanged but whose comma-adjacent spaces between two untouched records were normalized. It therefore did not fully prove the public byte scope. Audit reproduced this defect; source selection did not itself emit that alteration. Refrozen proof `7836a97f1d0c60509b78b4312fdfa2e518633b49` reconstructs every permitted edit from P13 source spans with a separate predicate and requires exact equality of the complete candidate. Exact old/new differential logs show old false positive rejected with new verifier and legitimate edit accepted in both. Primary, V2, and settings were unchanged.

### Reproduce
```sh
node -p 'require("./community-content.fixture.js").length'
node community-proof.test.cjs
```
Also run pinned P18 JSC harness against `community-content.js`, `community-content.fixture.js` and a last file containing `JSON.stringify(communityContentFixture)`. Developer tests: actual Node/V8 and Linux JavaScriptCore each 24 groups including 1,280 synthetic all-mask encoded-text checks; Node receipt 25 tamper/accept groups plus 768 generated combinations. Separate from hidden blind, actual localhost transport and iPhone/HAR. No new native Loon/crypto/production claim.
