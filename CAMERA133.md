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
