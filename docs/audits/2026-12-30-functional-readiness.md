# moggridge functional readiness audit

30 December 2026 · Reviewed `main` at [ab263ed8b5](https://github.com/splitintech/moggridge/commit/ab263ed8b5104e821e3e60cc837199953fb513e7).

**The web package and tests pass locally. Native-device and release claims depend on separate qualification.**

Moggridge implements React and React Native motion, gesture handling, reversible surfaces and media continuity in the host application. These interactions have no independent service or database.

## User workflows and backend coverage

| Workflow | Evidence at this revision | Remaining boundary |
| --- | --- | --- |
| Run the web interactions | The source build passed. The full suite passed on rerun. A popover reversal test timed out in the first concurrent run, which is relevant to test reliability. | Recheck the controlled reversal on supported browsers with keyboard and reduced-motion settings. |
| Run native gestures | The native extension and compatibility records describe the required host. Web and simulated gesture checks exercise only part of that contract. | Retain physical iOS and Android gesture, accessibility and lifecycle receipts for the exact release candidate. |

## Verification record

| Check | Entry point | Observed result |
| --- | --- | --- |
| build | `npm run build` | Passed |
| tests | `npm test` | Passed · 157 passed (157) |

GitHub reported **success** on the reviewed commit.

- [package (22)](https://github.com/splitintech/moggridge/actions/runs/51585950078/job/159439261173) — success.
- [package (24)](https://github.com/splitintech/moggridge/actions/runs/51585950078/job/159439260737) — success.

## Distribution and hosted evidence

GitHub listed no published release for this repository at the time of review. The source revision is identified above.

| Exact package checked | Registry response |
| --- | --- |
| [@splitin/react-mobile-interactions@1.0.0-beta.2](https://registry.npmjs.org/@splitin%2Freact-mobile-interactions/1.0.0-beta.2) | HTTP 404 · version unavailable from the public registry |

The [public engineering page](https://www.splitin.net/engineering/open-internal-tools/moggridge) returned HTTP 200 with Vercel’s `react-request-ssr` response header and a heading in the original HTML. This checks the product page. The workflow results above describe the executable itself.

## Acceptance still open

Keep web and native sign-off separate and publish a version only after the exact package is installed and exercised in the intended hosts.

## Reviewed source

- [tests/web/critical.test.tsx](https://github.com/splitintech/moggridge/blob/ab263ed8b5104e821e3e60cc837199953fb513e7/tests/web/critical.test.tsx)
- [docs/native-completion.md](https://github.com/splitintech/moggridge/blob/ab263ed8b5104e821e3e60cc837199953fb513e7/docs/native-completion.md)
- [docs/compatibility.md](https://github.com/splitintech/moggridge/blob/ab263ed8b5104e821e3e60cc837199953fb513e7/docs/compatibility.md)
- [docs/qualification.json](https://github.com/splitintech/moggridge/blob/ab263ed8b5104e821e3e60cc837199953fb513e7/docs/qualification.json)
- [docs/release.md](https://github.com/splitintech/moggridge/blob/ab263ed8b5104e821e3e60cc837199953fb513e7/docs/release.md)
