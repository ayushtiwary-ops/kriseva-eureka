# KRISEVA · Eureka 2026 submission hub

![KRISEVA Eureka 2026 submission hub, top of page: headline, positioning paragraph, and document index card](assets/readme/hub-hero.png)

**Three products, one substrate. Founder-built. Judged by the evidence.**

[![Tests: 22 pass](assets/badges/tests-22-pass.svg)](#verify-everything-yourself) [![Scanner: clean](assets/badges/scanner-clean.svg)](#verify-everything-yourself) [![Checksums: pinned](assets/badges/checksums-pinned.svg)](#verify-everything-yourself) [![License: Apache 2.0](assets/badges/license-apache-2.0.svg)](#license) [![Static: zero dependencies](assets/badges/static-zero-dependencies.svg)](#repository-map)

KRISEVA AI Private Limited builds evidence-first software for high-stakes institutional decisions. This repository is the public submission hub supporting KRISEVA's Eureka 2026 (IIT Bombay E-Cell) entry: one company dossier, three product pages, and the claim boundary all of it is written against.

Critical institutional decisions (a defence bid, a tender evaluation, a regulated fund's periodic return) still get assembled from fragmented documents, under time pressure, with the evidence trail thinning out the moment a human has to explain why a call was made. KRISEVA builds one evidence substrate and puts three applications on top of it: defence procurement bidding (TAS), tender evaluation committees (Evaluator), and fund compliance in GIFT IFSC (ATTEST, live today).

Live proof of the underlying substrate is already public today, at KRISEVA ATTEST: `https://ayushtiwary-ops.github.io/kriseva-attest/` (dossier) and `https://github.com/ayushtiwary-ops/kriseva-attest` (source).

## Table of contents

- [The submission in 90 seconds](#the-submission-in-90-seconds)
- [The three products](#the-three-products)
- [Architecture](#architecture)
- [Screenshot gallery](#screenshot-gallery)
- [Verify everything yourself](#verify-everything-yourself)
- [Repository map](#repository-map)
- [What this hub claims and refuses to claim](#what-this-hub-claims-and-refuses-to-claim)
- [Live links](#live-links)
- [Founder](#founder)
- [License](#license)

## The submission in 90 seconds

Three ways into this hub, pick one:

- **Read the dossier.** Start with [the three products](#the-three-products) and [what this hub claims and refuses to claim](#what-this-hub-claims-and-refuses-to-claim) for the positioning and the boundary in one pass.
- **Touch the demos.** Open the [six-state evidence demo](interactive/six-state-demo.html) and step through a synthetic review yourself. No claim required.
- **Verify the claims.** Clone the repo and run the three commands in [verify everything yourself](#verify-everything-yourself): the same scanner and test suite that gate this hub's own release.

## The three products

*What KRISEVA ships today.*

| Product | What it is | Maturity, short |
|---|---|---|
| [TAS](products/tas.html) | Bid-side assistant for defence MSMEs on GeM and DefProc: discovery, scoring, document acquisition, clause extraction, approval briefs. | Pre-pilot engineering build |
| [Evaluator](products/evaluator.html) | Committee-assist system for tender evaluation: three-path evidence matching, six evidence states, human-review routing, hash-chained audit log. | Working synthetic system, not yet used by a live committee |
| [ATTEST](products/attest.html) | Entity-side evidence-integrity layer for fund compliance in GIFT IFSC, live and publicly documented. | Research-stage prototype, publicly documented |

## Architecture

Every KRISEVA product is built on the same five properties.

| Property | What it means |
|---|---|
| Source binding | An extracted fact carries its exact document location, not a paraphrase of where it came from. |
| Preserved disagreement | When sources conflict or evidence falls short, the product shows the conflict instead of picking a silent winner. |
| Explicit uncertainty states | Missing, insufficient, or unverifiable evidence is recorded as its own named state, not rounded off to a guess. |
| Named human accountability | A recommendation is not a decision. A named person decides on material questions, and that name stays on the record. |
| Tamper-evident records | Decisions and the evidence behind them are logged in a form that shows if either was altered later. |

### The evidence substrate

Documents become evidence, evidence resolves into one of six named states, and every state passes through a named human decision into a tamper-evident record.

```mermaid
flowchart TD
    A[Documents in] --> B[Extraction]
    B --> C{Six evidence states}
    C --> D[Verified]
    C --> E[Verified with qualification]
    C --> F[Insufficient]
    C --> G[Missing]
    C --> H[Requires demonstration]
    C --> I[Failed]
    D --> J[Named human decision]
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
    J --> K[Tamper evident record]
```

### The release gate for this repo

This README is written under the same discipline it describes. Every change to a governed file passes the same gate before it can ship.

```mermaid
flowchart LR
    A[Content edit] --> B[Claim and privacy scanner]
    B --> C[22 release tests]
    C --> D[Sha256 manifest]
    D --> E[Include list export]
    E --> F[GitHub Pages]
```

*A page about evidence ships under evidence discipline.*

## Screenshot gallery

| | |
|---|---|
| ![Hub hero](assets/readme/hub-hero.png)<br>The [submission hub](index.html) landing view: positioning, the founder line, and the document index card. | ![The substrate](assets/readme/substrate.png)<br>The five substrate properties, from source binding to tamper-evident records. |
| ![Proof infographics](assets/readme/proof-infographics.png)<br>The evidence-flow diagram and the test-count timeline from [the proof page](products/proof.html). | ![Six-state evidence demo](assets/readme/six-state-demo.png)<br>The [interactive six-state evidence demo](interactive/six-state-demo.html), mid-review, with the visual-language legend. |
| ![TAS wireframes](assets/readme/wireframes-tas.png)<br>The [TAS wireframes](products/tas-wireframes.html): the discovery-stream screen from the illustrative set. | ![Deck cover](assets/readme/deck-cover.png)<br>The cover slide of the [company deck](deck/). |

## Verify everything yourself

This hub ships with the same verification pattern as the ATTEST submission it mirrors: automated tests, a claim and PII scanner, and content checksums.

```bash
npm install
npm test
npm run verify:claims
```

- `npm test` runs the local test suite: it exercises the claim and privacy scanner against known bypass attempts and asserts that every governed public file passes that scanner and that the release builder refuses to ship a non-compliant or partial export.
- `npm run verify:claims` scans every file in the governed public-release set (this hub's HTML, this README, and `docs/CLAIMS_REGISTER.md`) for prohibited maturity, traction, regulatory, identity, private-path, and secret patterns, the same scanner design used by the ATTEST release.
- `CHECKSUMS.sha256` fixes the content digest of every governed artifact so a later change is detectable.

## Repository map

- `index.html` - hub front door: positioning, the substrate, three product cards, the artifact index, and the operating boundary.
- `products/tas.html`, `products/evaluator.html`, `products/attest.html` - one page per product: capabilities, maturity, and a fictional-persona walkthrough for TAS and Evaluator.
- `products/tas-wireframes.html`, `products/evaluator-wireframes.html` - grayscale information architecture for TAS and Evaluator.
- `products/proof.html` - five figures behind this submission, turned into diagrams instead of paragraphs.
- `interactive/` - hands-on demonstrations, starting with the six-state evidence demo.
- `assets/` - shared brand assets, including `kriseva-logo.svg`.
- `assets/readme/` - the screenshots used in this README's gallery.
- `assets/badges/` - the status badges shown at the top of this README.
- `styles/tokens.css`, `styles/hub.css` - shared design tokens and hub layout, ported from the ATTEST hub.
- `docs/CLAIMS_REGISTER.md` - the public claim boundary this hub, and its scanner gate, are written against.
- `deck/` - the rendered company deck behind this submission, where present.
- `scripts/`, `tests/` - verification tooling: word-count gates, the claims scanner, and automated tests.

## What this hub claims and refuses to claim

The full boundary is [`docs/CLAIMS_REGISTER.md`](docs/CLAIMS_REGISTER.md). The load-bearing pieces are below, unedited.

### What is proven today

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

### Maturity, verbatim

These three sentences are load-bearing. They appear, unedited, everywhere this hub describes the corresponding product.

- **TAS:** Pre-pilot engineering build. Verified end to end against the live GeM portal in July 2026 as an internal technical verification, not customer traction.
- **Evaluator:** Working end-to-end system on synthetic bidder data. Not yet used by a live committee.
- **ATTEST:** Research-stage prototype, publicly documented. Synthetic data only. Not a regulatory filing and not connected to IFSCA systems.

### What this hub will not say

- Customer, revenue, pilot, deployment, accuracy-percentage, or regulatory-approval claims not covered by the allowed descriptions above.
- Counts of interested firms, hackathon placements, incubation status, or DPIIT recognition.
- Real tender or bid reference numbers, real bidder or customer organization names, real government or defence unit names, or PAN/GSTIN-shaped identifiers.
- Named individuals other than the founder, without a current written role and publication record.
- Undefined alternative product names, or hype language beyond plain, evidence-anchored description.

This hub, its product pages, and `docs/CLAIMS_REGISTER.md` are the governed public-release set: everything on it uses only the facts in this README and the claims register, and only synthetic or fictional example data. The Eureka 2026 questionnaire answers, founder decision notes, and internal planning and research documents that produced this hub are private and are not included here. The TAS and Evaluator source repositories stay private while data-hygiene work on live tender content completes; this hub links to their wireframes and describes their capabilities without exposing their code.

## Live links

- **Submission hub:** https://ayushtiwary-ops.github.io/kriseva-eureka/
- **ATTEST dossier:** https://ayushtiwary-ops.github.io/kriseva-attest/ (live and publicly documented)
- **ATTEST source:** https://github.com/ayushtiwary-ops/kriseva-attest

## Founder

Ayush Tiwary, founder. No other individual is named on this hub.

## License

The Apache License 2.0 (`LICENSE`) applies to original code and synthetic fixtures created in this repository. It does not grant rights to third-party marks, programme materials, or external content that may be cited but is not included here.
