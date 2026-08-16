<p align="center">
  <img src="assets/kriseva-logo.svg" alt="KRISEVA monogram" width="96">
</p>

# KRISEVA · Eureka 2026 submission hub

KRISEVA AI Private Limited builds evidence-first software for high-stakes institutional decisions. This repository is the public submission hub supporting KRISEVA's Eureka 2026 (IIT Bombay E-Cell) entry: one company dossier, three product pages, and the claim boundary all of it is written against.

Publication of a public GitHub repository and Pages site for this hub requires founder approval and follows this same content. Until then, this directory is the source of record. Live proof of the underlying substrate is already public today, at KRISEVA ATTEST: `https://ayushtiwary-ops.github.io/kriseva-attest/` (dossier) and `https://github.com/ayushtiwary-ops/kriseva-attest` (source).

## Table of contents

- [Positioning](#positioning)
- [The substrate](#the-substrate)
- [The three products](#the-three-products)
- [Maturity, verbatim](#maturity-verbatim)
- [What is proven today](#what-is-proven-today)
- [How to verify](#how-to-verify)
- [Repository map](#repository-map)
- [Public and private scope](#public-and-private-scope)
- [Founder](#founder)
- [License](#license)

## Positioning

Critical institutional decisions (a defence bid, a tender evaluation, a regulated fund's periodic return) still get assembled from fragmented documents, under time pressure, with the evidence trail thinning out the moment a human has to explain why a call was made. KRISEVA builds one evidence substrate and puts three applications on top of it: defence procurement bidding (TAS), tender evaluation committees (Evaluator), and fund compliance in GIFT IFSC (ATTEST, live today).

## The substrate

Every KRISEVA product is built on the same five properties.

| Property | What it means |
|---|---|
| Source binding | An extracted fact carries its exact document location, not a paraphrase of where it came from. |
| Preserved disagreement | When sources conflict or evidence falls short, the product shows the conflict instead of picking a silent winner. |
| Explicit uncertainty states | Missing, insufficient, or unverifiable evidence is recorded as its own named state, not rounded off to a guess. |
| Named human accountability | A recommendation is not a decision. A named person decides on material questions, and that name stays on the record. |
| Tamper-evident records | Decisions and the evidence behind them are logged in a form that shows if either was altered later. |

## The three products

| Product | What it is | Maturity, short |
|---|---|---|
| [TAS](products/tas.html) | Bid-side assistant for defence MSMEs on GeM and DefProc: discovery, scoring, document acquisition, clause extraction, approval briefs. | Pre-pilot engineering build |
| [Evaluator](products/evaluator.html) | Committee-assist system for tender evaluation: three-path evidence matching, six evidence states, human-review routing, hash-chained audit log. | Working synthetic system, not yet used by a live committee |
| [ATTEST](products/attest.html) | Entity-side evidence-integrity layer for fund compliance in GIFT IFSC, live and publicly documented. | Research-stage prototype, publicly documented |

## Maturity, verbatim

These three sentences are load-bearing. They appear, unedited, everywhere this hub describes the corresponding product.

- **TAS:** Pre-pilot engineering build. Verified end to end against the live GeM portal in July 2026 as an internal technical verification, not customer traction.
- **Evaluator:** Working end-to-end system on synthetic bidder data. Not yet used by a live committee.
- **ATTEST:** Research-stage prototype, publicly documented. Synthetic data only. Not a regulatory filing and not connected to IFSCA systems.

## What is proven today

| Fact | Evidence |
|---|---|
| KRISEVA AI Private Limited, incorporated May 2026, founder-built | Company registration |
| Roughly 200,000 lines of code across the TAS and Evaluator repositories | Internal line count, August 2026 |
| 5,826 automated tests, collected on 16 August 2026 (TAS 4,760, Evaluator 1,066) | `pytest --collect-only`, exit 0, both repositories |
| TAS: 25 of 25 tenders through discovery, extraction, scoring, and persistence with zero errors, July 2026 | Internal technical verification against the live GeM portal, not customer traction |
| TAS: audit chain verified over 628 rows under concurrency | Private repository, audit-log test suite |
| Evaluator: 63 deterministic synthetic bidder packages for demonstration | Private repository, `kriseva/demo` |
| ATTEST: 251 automated checks (154 unit, 97 browser), one recorded local model run replayed by digest verification, published evaluation harness on synthetic data | `https://github.com/ayushtiwary-ops/kriseva-attest` |

None of the above is a customer count, a revenue figure, a pilot, a deployment, an accuracy percentage, or approval by a regulator. Where a number is an internal verification rather than external validation, that qualifier is stated next to the number, not left implied.

## How to verify

This hub ships with the same verification pattern as the ATTEST submission it mirrors: automated tests, a claim and PII scanner, and content checksums.

```bash
npm install
npm test
npm run verify:claims
```

`npm test` runs the local test suite: it exercises the claim and privacy scanner against known bypass attempts and asserts that every governed public file passes that scanner and that the release builder refuses to ship a non-compliant or partial export. `npm run verify:claims` scans every file in the governed public-release set (this hub's HTML, this README, and `docs/CLAIMS_REGISTER.md`) for prohibited maturity, traction, regulatory, identity, private-path, and secret patterns, the same scanner design used by the ATTEST release. `CHECKSUMS.sha256` fixes the content digest of every governed artifact so a later change is detectable.

## Repository map

- `index.html` - hub front door: positioning, the substrate, three product cards, the artifact index, and the operating boundary.
- `products/tas.html`, `products/evaluator.html`, `products/attest.html` - one page per product: capabilities, maturity, and a fictional-persona walkthrough for TAS and Evaluator.
- `products/tas-wireframes.html`, `products/evaluator-wireframes.html` - grayscale information architecture for TAS and Evaluator.
- `assets/` - shared brand assets, including `kriseva-logo.svg`.
- `styles/tokens.css`, `styles/hub.css` - shared design tokens and hub layout, ported from the ATTEST hub.
- `docs/CLAIMS_REGISTER.md` - the public claim boundary this hub, and its scanner gate, are written against.
- `deck/` - the rendered company deck behind this submission, where present.
- `scripts/`, `tests/` - verification tooling: word-count gates, the claims scanner, and automated tests.

## Public and private scope

This hub, its product pages, and `docs/CLAIMS_REGISTER.md` are the governed public-release set: everything on it uses only the facts in this README and the claims register, and only synthetic or fictional example data. The Eureka 2026 questionnaire answers, founder decision notes, and internal planning and research documents that produced this hub are private and are not included here. The TAS and Evaluator source repositories stay private while data-hygiene work on live tender content completes; this hub links to their wireframes and describes their capabilities without exposing their code.

## Founder

Ayush Tiwary, founder. No other individual is named on this hub.

## License

The Apache License 2.0 (`LICENSE`) applies to original code and synthetic fixtures created in this repository. It does not grant rights to third-party marks, programme materials, or external content that may be cited but is not included here.
