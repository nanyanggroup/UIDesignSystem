# The distribution runs on Windows; product adapters still need integration

Distribution and Web checks verified **2026-12-17** on Windows x64 with Node 24.19, installed Microsoft Edge and Playwright 1.58.2. WPF/ffmpeg/Dinggao results below were exercised on 2026-12-16 with .NET SDK 8.0.425/WindowsDesktop 8. No consuming project, global skill, MCP client configuration, remote or production system was changed. This is a distribution/fixture verification report, not acceptance of AutoMatePro or AichaNexus.

| Check | Actual result | Boundary |
| --- | --- | --- |
| `npm.cmd run check` | Strict UTF-8, nonempty text, JSON/JS syntax, current whitespace, six canonical skill contracts and internal relative links/anchors checked | Generated dependencies/build/evidence and `.git`/`.amp` excluded; immutable historical whitespace retained |
| `npm.cmd test` | Nine regression tests cover copy/dry-run/idempotence, Chinese/space paths, resource self-containment, collisions, edited project files, junctions, unsafe/dangling destinations, invalid input, validator negative controls and contrast CLI | Tests use temporary projects and remove them; no real client discovery or model behavior eval |
| Original preservation | All 35 manifest entries match SHA-256 | Both local skills remain untouched; replaced files have archived baselines; line endings pinned for fresh checkout |
| Playwright Edge matrix | 15 cases passed across 1440×900 desktop, 390×844 phone emulation and reduced-motion preference; tests assert the actual media preference | Desktop Edge emulation is not a real phone or Safari/Firefox coverage |
| Web assertions | Exact `07` excludes `A07`, durable reload readback, five dialog Escape cycles/focus, 30%/70% tab reversal continuity, third-target final intent, live reduced-motion cancellation and keyboard selection, console/overflow checks | localStorage and linear WAAPI fixture only; no server write, actual batch engine, spring velocity, drag/re-grab or physical-device performance |
| Web images | Default/saved/preview at all three configurations, desktop/phone interrupted tabs, settled tabs and reduced keyboard state inspected; keyboard capture keeps the full outward focus ring | Captures illustrate layout; executed geometry/media/semantic assertions establish the covered behavior, not product acceptance |
| WPF harness | Built and ran; real STA window, named controls, routed Click and `Saved 07` assertion; default/saved PNGs inspected | Bypasses OS mouse hit testing; no persistence, native dialog, IME, screen reader, DPI matrix or product bootstrap |
| ffmpeg PowerShell helper | Help, real conversion, overwrite refusal and missing-input failure exercised; 5×3 contact sheet inspected, GIF decoded as 36 frames / about 3 seconds | Synthetic test-pattern input validates conversion only; static GIF preview is not a normal-speed product-motion review |
| Dinggao probe | Anonymous initialize/list HTTP 200, server dinggao 1.0.0, protocol 2025-03-26, five tool names | No Pro token, paid source, client installation or network reliability guarantee |
| Motion / affectUI discovery | Anonymous initialize/list and free documentation retrieval HTTP 200; Motion resource read and affectUI free registry also HTTP 200 | No installer, paid source, client settings, renderer package or consuming application changed; details in the [optional guide](../integrations/motion-ecosystem.md) |
| Avalonia adapter | Integration recipe supplied and reviewed | Not run: no application-specific Avalonia test builder, version-matched packages or real host wired |
| Maestro / Expo | Source-controlled Maestro adapter and device/release recipe supplied | Not run: Maestro CLI, seeded target app and attached device were not available; Windows cannot host iOS simulator |

## What the negative controls establish

The validator rejects invalid UTF-8, empty files, absent relative paths, broken Markdown/HTML anchors and missing reference definitions. The installer refuses a late collision before installing anything and keeps user edits. It rejects a pre-existing parent junction and a dangling destination link rather than redirecting writes or destroying data. Matching links/copies are idempotent. Its copied resources have no broken internal links even without this source repository.

The original upgrade also passed validation and all nine tests in an independent filesystem checkout from the staged Git index (79 files, 69 relative-link targets). This checked that `.gitattributes` preserves original hashes after checkout, rather than only in the author's current worktree. The follow-up adds one optional guide; the current root validator and installer tests check that distribution's source and installed links. Diff whitespace checks exclude byte-preserved historical skill/baseline files; new operational files pass without that exception.

For the new interruption negative control, replacing the rendered start transform with the stored destination made both desktop reversal tests fail at the continuity assertion: 179.2px jump at 30%, 76.8px at 70%, against a 0.75px tolerance. The correct implementation was restored and the full matrix rerun. Tests pause/seek a real browser animation then resume playback; this establishes position continuity, not spring velocity preservation.

Asserting the actual reduced-motion preference exposed an ignored top-level `use.reducedMotion` option in the previous config. Playwright 1.58.2 accepts it under `use.contextOptions`; after that fix, the reduced project exercises instant endpoints and the dynamic preference test verifies cancellation. Merely naming a project "reduced" is no evidence of emulation.

The contrast CLI returns success for black/white at 21:1, failure for white/white at 4.5:1 and an argument error for transparent input. It does not certify alpha, gradients or material backgrounds. The media helper returns failure rather than overwrite existing evidence.

The first Web runs found a bad closed-dialog locator assumption and the fixture's missing favicon. The final driver checks the actual keyboard route and the fixture provides an inline favicon; console errors were not filtered away. The WPF fixture needed an explicit namescope before registering named controls. Those were corrected and their same scenarios rerun.

## Reproduce before adapting

Use the commands in the [root quick-start](../README.md), then [choose the real-host recipe](../verification/README.md). The distribution's root checks need no npm packages. Web uses its checked-in lockfile and installed Edge. WPF needs an interactive Windows desktop, not Session 0. Choose new evidence directories and inspect captures before recording a visual pass.

For media validation only, a temporary npm-packaged Windows ffmpeg binary (`@ffmpeg-installer/win32-x64` 4.1.0, fetched with scripts disabled and registry integrity) was used because PATH had no ffmpeg and Playwright's encoder lacks tile/palette filters. It is an old binary and is **not** bundled or recommended as a production dependency. A current Gyan full-build download timed out; no global installation was attempted. Teams should use a reviewed current full ffmpeg build that supports the documented filters.

The link checker covers the repository's Markdown inline/reference destinations and quoted HTML href/src attributes, including ordinary Markdown heading and HTML id/name anchors. It does not crawl external sites, execute computed URLs, audit arbitrary CSS imports or implement every Markdown renderer extension. There are no known broken internal relative links in the checked distribution. A source comparison is not a full upstream security audit.

## Remaining acceptance belongs to the product

Fill the [acceptance slice](../templates/acceptance.md) with the real launch/reset/test commands. Wire actual data and windows/routes; assert partial failure, cancellation, retry, file/API persistence and no repeated successful writes. Add relevant OS accessibility/IME/DPI cases and physical release-device measurements. No cross-model skill effectiveness claim is made: the user requested no additional threads, and no model eval was run.
