# DartVibesNL 13.3 Camera Alpha 1

Experimental **local computer vision**, not a trained neural recognition model. It automatically detects candidate changes, estimates a visible shaft endpoint and maps it through a five-tap perspective calibration to a numbered board segment. This is a fixed single-camera prototype. A dart that is hidden by other darts, a bad camera angle, severe glare, a bounce-out or a moved board may require manual scoring. No actual physical dart footage or camera accuracy dataset was supplied; synthetic tests cannot establish real-world accuracy.

## Setup
1. Open Camera Lab or the Camera control in the X01 match settings. Start the camera and grant camera permission on your own device.
2. Keep the whole board visible, camera stationary, and use bright stable lighting. Tap the bull centre and the outer rim of D20, D6, D3 and D11 in that order. Select the direction the dart point faces in the image.
3. Remove darts and capture the empty board. Throw one dart, allow a stable image, then throw the next. The system proposes the score automatically.
4. Review the individual segments. If needed, point at the actual tip or select a manual segment. Manually entered or uncertain camera positions are excluded from heatmaps. Take over the score and confirm it using the existing match controls. There is deliberately no unattended score booking in this alpha.
5. The standalone Lab records only explicitly confirmed positions. A match capture is attached only to a matching eligible individual visit with the exact score and dart count. A corrected, incomplete or bust visit cannot introduce camera coordinates into match statistics. Existing saves and prior heatmap formats are retained.

Camera frames are processed locally in memory. An explicit optional photo download stays on the user's device. No backend, cloud AI, camera upload, external dependency, or automatic physical accuracy guarantee. Camera stops on close, page loss, orientation change or track disconnection. Existing scoring always remains available.

## Test coverage
Synthetic images: board perspective, 20 sectors, double/triple/bull, adjacent wires, multiple objects, illumination, stationary frames, new dart detection, duplicate rejection, corrected-position exclusion. Chromium browser: synthetic canvas media stream, calibration clicks, automatic score suggestions, manual miss, data confirmation and track shutdown. Firefox/WebKit: existing responsive UI and regressions; real physical camera testing still required on actual devices.

## Alpha 2 – continuous capture
- The camera and five-point calibration remain in memory across visits of the same numbered X01 match or Camera Lab profile. Apply proposes the score and minimizes the panel; the normal match booking button remains mandatory. The small camera dock reopens or explicitly stops capture. Leaving the match, changing profile, finishing the match, closing the page or hiding the tab stops capture. Returning after a stop requires fresh calibration.
- Empty-board comparison rejects partial removals and mixed changes. Contrast-based shadow/endpoint review uses conservative heuristics; genuinely dark darts or bad directions can still need manual confirmation. Distributed rim anchor patches flag likely camera movement when sufficient texture is available. These are not a trained classifier or a guarantee of correct recognition.
- Camera selection switches between individually available video inputs (not simultaneous multi-camera fusion); switching requires recalibration. Visual zoom does not crop or change the calibrated image coordinates. Diagnostic brightness/detail/glare and per-dart confidence labels are heuristic, not measured probabilities.
- Heatmap data stays confirmed-only and existing saves retain their original format. No media upload or new dependencies. Camera remains active while minimized only in the same session, with an explicit stop control.
- Physical phone/webcam testing, especially dark shafts, wires, overlapping darts and camera movement, remains required before main release.

## Alpha 3 – Menu & Camera presentation
- The five existing navigation IDs remain in place. Home and Play have their own presentation; the desktop navigation uses a sidebar at wide widths and the existing mobile bottom bar remains intact.
- Home uses actual stored 501 observations, not the mockup's demo numbers. Unknown records appear as a dash. Existing resume cards, library search, game variants, online/local tools, coach, career, and profile routes remain available.
- Camera AutoScore is linked from Home, Play, More and the eligible numeric X01 scoreboard. Camera Lab reads the existing local profile projection directly rather than requiring users to make a shadow backup first. Data Foundation backup remains available.
- Camera setup, live scoring and diagnostics now share the same camera component and MediaStream. Camera recognition itself is unchanged from Alpha 2; no trained model or real-camera accuracy claim.
- This branch must pass the existing three-browser regression suite and new navigation/camera menu assertions before release. Main remains untouched.
