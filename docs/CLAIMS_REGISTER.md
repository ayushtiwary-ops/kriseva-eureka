# Public claims register

This register governs the KRISEVA Eureka 2026 submission hub: `index.html`, every page under `products/`, `README.md`, and this file. A public statement on any of them must stay within the wording and evidence class below.

## Allowed factual descriptions

| Topic | Allowed wording | Evidence |
|---|---|---|
| Company | KRISEVA AI Private Limited, incorporated May 2026, founder-built | Company registration |
| Codebase | Roughly 200,000 lines of code across the TAS and Evaluator repositories | Internal line count, August 2026 |
| Tests | 5,826 automated tests, collected on 16 August 2026 (TAS 4,760, Evaluator 1,066) | `pytest --collect-only`, exit 0, both repositories |
| Test checkpoint, April | 4,072 collected tests on 30 April 2026 | TAS repository metrics snapshot, `demo_assets/metrics/test_count_verification.json`, generated 30 April 2026 |
| Test checkpoint, early August | 4,686 collected tests on 4 August 2026 | TAS repository README sections 5.7 and 6, `pytest --collect-only` run recorded 4 August 2026, corroborated by the repository's mistake ledger entries of the same week |
| Positioning | Evidence-first software for high-stakes institutional decisions; one substrate (source binding, preserved disagreement, explicit uncertainty states, named human accountability, tamper-evident records) under three applications | This register and the three product pages |
| TAS capabilities | Live GeM keyword discovery over Server-Sent Events with a human review queue; two-layer relevance scoring (deterministic taxonomy plus a multi-agent engine with judge reconciliation); live document acquisition with an explicit fail-closed state; clause-level extraction for PDF, DOCX, and XLSX with local OCR fallback; approval briefs recommending BID, REVIEW, or SKIP, never auto-submitting; a local model gateway (Ollama Gemma 3 4B, Qwen 3.5 9B) with cloud fallback off by default; egress audit logging; encrypted credential storage | TAS private repository |
| TAS verification | July 2026: 25 of 25 tenders through discovery, extraction, scoring, and persistence with zero errors, stated as an internal technical verification, not customer traction; audit chain verified over 628 rows under concurrency | TAS private repository, live GeM run |
| Evaluator capabilities | Two-tier ingestion and OCR; three-path per-criterion evidence matching (deterministic, retrieval with BGE-M3 plus BM25, local LLM) converging on one of six evidence states (VERIFIED, VERIFIED_WITH_QUALIFICATION, INSUFFICIENT, MISSING, REQUIRES_DEMONSTRATION, FAILED); INSUFFICIENT and MISSING route automatically to human review; hash-chained audit log (SHA-256) enforced by database triggers with a chain-verification endpoint; risk detectors structurally barred from writing evidence; signed recommendation memorandum generation; prompt-injection guardrails; 63 deterministic synthetic bidder packages | Evaluator private repository |
| Evaluator operating contract | Committee-ASSIST, never committee-REPLACE; the committee decides | Evaluator repository operating contract |
| ATTEST | Live public dossier; 251 automated checks (154 unit, 97 browser); one recorded local model run replayed by digest verification; a published evaluation harness on synthetic data, explicitly not a production accuracy claim; tamper-evident SHA-256 manifests; maker-checker enforced in code | `https://github.com/ayushtiwary-ops/kriseva-attest` |

## Required visible boundaries

The three maturity labels below are load-bearing. Each must appear verbatim, unedited, wherever the corresponding product is described on this hub.

- **TAS:** Pre-pilot engineering build. Verified end to end against the live GeM portal in July 2026 as an internal technical verification, not customer traction.
- **Evaluator:** Working end-to-end system on synthetic bidder data. Not yet used by a live committee.
- **ATTEST:** Research-stage prototype, publicly documented. Synthetic data only. Not a regulatory filing and not connected to IFSCA systems.

In addition, every page in scope must hold to:

- No customers, no revenue, no pilots, no accuracy percentages, no regulatory approval.
- Only Ayush Tiwary, founder, is named. No other individual appears on this hub.
- Every persona, walkthrough, and example is fictional or synthetic, and labeled as such where it first appears.
- TAS and Evaluator are described only by what their private repositories verifiably contain; ATTEST is described only by what its public dossier proves.

## Prohibited claim classes

- Customer, revenue, pilot, deployment, accuracy-percentage, or regulatory-approval claims not covered by the allowed descriptions above.
- Counts of interested firms, hackathon placements, incubation status, or DPIIT recognition. These may exist as separately verified private facts; they do not belong on this public hub.
- Real tender or bid reference numbers, real bidder or customer organization names, real government or defence unit names, or PAN/GSTIN-shaped identifiers, drawn from any private repository or working document.
- File paths, credentials, tokens, or other content copied from a private repository. Bare module or file names that describe a product capability (for example a scorer or extractor module name) are permitted; directory paths, worktree names, and repository layout are not.
- Named individuals other than the founder, without a current written role and publication record.
- Undefined alternative product names.
- Unsupported superlative or hype marketing language of the kind this company's writing standard prohibits (see the founder's internal style guide for the specific disallowed terms); plain, evidence-anchored description only.
- Em dashes, in any file this register governs.

## Publication controls

- The claim scanner (run as `npm run verify:claims`) works from an include-list of governed public files. A new public file must be added to that list, and to the release tests, or it ships unscanned.
- `npm test` must exit 0 before any commit that touches a file this register governs.
- Creating a public GitHub repository, enabling GitHub Pages, pushing a release, or editing the live Eureka 2026 portal all require the founder's explicit approval in chat, named for the exact action, before it happens.
