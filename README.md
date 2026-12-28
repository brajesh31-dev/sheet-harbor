# Sheet Harbor

![Original paper rectangle illustration](site/harbor.svg)

**A local study bench for repeatable paper arrangements.** Compare single-orientation grids and a mixed-orientation row layout on two published sheet dimensions or a fictional offcut. The geometry is real; the examples are invented. Sheet Harbor deliberately solves a small, understandable packing family rather than claiming the unrestricted rectangular packing optimum.

## Start

Run Node 20+ model tests, then serve the site using an ordinary HTTP server. No browser runtime packages, accounts or external APIs are required.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the application fetches its local catalogue. The hosted browser harness uses an existing Chrome-family binary; consult [testing](docs/TESTING.md).

## Study the default plate

1. The Label sheet preset assumes A4 stock, invented 50 × 40 mm inserts, uniform 5 mm edge margin and 3 mm gutter.
2. The original-only orientation has three inserts per row; with six rows it fits eighteen. The rotated-only orientation has four per row; with five rows it fits twenty.
3. With rotation enabled, the exact shelf-model optimum combines three original and three rotated rows: twenty-one inserts. The picture shows distinct material colors by orientation. The text ledger gives each row's top position, height, orientation and count.
4. Turn rotation off and Arrange. The result becomes eighteen, while the rotated grid remains a clearly labeled comparison only. Turning rotation on and arranging recovers the mixed result. An old receipt is marked pending immediately when fields change.
5. Try the Pocket notes preset on US Letter or Offcut tags on deliberately fictional stock. Enter bounded whole-mm insert dimensions, margin and gutter. For instance, a 300 × 300 mm shape does not fit the default A4 stock; the honest empty layout remains visible. An invalid numeric string is rejected and the old receipt is removed.

The default mixed-row result occupies exactly 42,000 mm² of a 62,370 mm² sheet, or 67.34% when rounded to two decimal places. The blank amount is 20,370 mm², including margin, gutters and all other unused space. None of these values is an environmental benefit, physical measurement, or manufacturing guarantee. The comparison is to the best permitted grid and not to a real-world alternative. No paper-cutting tools, machine settings, printer instructions, real operations or safety estimates are provided.

## Design and model

The visual plate is derived from calculation coordinates, never baked into a result screenshot. A separate original SVG cover provides a tactile registration-board metaphor. The interface uses ordinary labeled inputs, explicit buttons and an announced textual receipt and ledger. All geometry is held as integer tenths of a millimetre, retaining US Letter's 215.9 × 279.4 mm exactly.

```text
stock + margin + gutter
          |
  available row geometry
      /           \
 original row   rotated row
      \           /
  finite-height recurrence
          |
 mixed-row coordinates / textual ledger
          |
 count + area accounting + grid comparison
```

The recurrence optimizes fully populated horizontal rows, each of uniform orientation. Shapes may be rotated 90° only when selected. It ignores interleaved orientations within the same row, irregular shapes, nonrectangular stock, tool widths, grain, tolerances, print limits and physical tolerances. The area-only upper bound is deliberately not a guarantee of feasibility. [Model details](docs/MODEL.md) describe the recurrence, tie break, integer gutter treatment and independent oracle.

## Provenance and inspiration

The official [Library of Congress article about standardization](https://blogs.loc.gov/law/2017/12/standardization-and-the-law/) identifies A4 and US Letter dimensions. The [NIST international inch definition](https://www.nist.gov/pml/owm/si-units-length) gives the exact conversion to millimetres. Only the numeric facts have been transcribed; their prose and art are not incorporated. The offcut and all layouts are invented. [Provenance](docs/PROVENANCE.md) records units, distinctions and reproduction.

Inspired by the broad material-waste problem described in the official [Auckland University of Technology student hackathon](https://www.aut.ac.nz/news/stories/student-hackathon-works-to-reduce-waste) report. This original independent educational application is not a participant solution, submission, award, endorsed project or implementation of the event's partner's work. No participant code, images, datasets or designs were used.

## Verified source preview

The [live bench](https://brajesh31-dev.github.io/sheet-harbor/) has a verified final code baseline [437c511](https://github.com/brajesh31-dev/sheet-harbor/commit/437c511112cbbd73f43214b17dc4fec67c89326a), with successful [Pages checks](https://github.com/brajesh31-dev/sheet-harbor/actions/runs/52331273137) and [CodeQL](https://github.com/brajesh31-dev/sheet-harbor/actions/runs/52331273114). The nine native model/static tests include 864 independently checked layouts. Ten direct static paths matched the deployed bytes after the SVG correction; an unknown path returned the custom HTTP 404. The later canonical-test correction did not change those site bytes.

Actual live interaction checks recorded the default 21 inserts (18 original-only, 20 rotated-only) at 67.34% utilization; disabling rotation produced 18 at 57.72%. Invalid width `1e2` rejected the calculation and hid the stale plate. Reset restored 21. Selecting the US Letter preset displayed exact nominal dimensions 215.9 × 279.4 mm and 20 inserts in five rows at 66.31%.

An SVG visibility regression and one test-only incomplete hostname regex finding were corrected; the recorded security dashboard showed zero open CodeQL alerts and one resolved alert after reanalysis, without dismissal. See the [verification record](docs/TESTING.md) for scope and limits. Successful tests are not a certification of all browser, security or production properties.

## Maintain

- [Model and worked arithmetic](docs/MODEL.md)
- [Public definition provenance](docs/PROVENANCE.md)
- [Accessibility and limitations](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guidance](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No runtime dependencies, submitted data, local storage, accounts, backend or release/registry operation. The app resets on refresh. This is source preview only and does not grant a separate reuse license.
