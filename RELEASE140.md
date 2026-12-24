# DartVibesNL 14.0 — Coach & Multiplayer
Release candidate; publish only after the branch CI verifies all supported browsers.
- Coach conversation, searchable game rules, local tournament follow-up, personal statistics, contextual drill recommendations, progress and match review, notebook, quiz and manual material A/B comparisons.
- Private online lobby: link, room code, QR, host approval, ready state, synchronized X01, reconnection while host remains open. Actual cross-network PeerJS connectivity depends on the network; CI uses simulated transport.
- Home: black/gold responsive dashboard with clear 501 action, live personal records, training, online, coach, lab, career and camera.
- Training: one set of existing routes, category tabs, quick launch and searchable existing cards; full game/favourites browser remains available. No game rules or score engines altered for the menu refresh.
- Existing saves remain on their original keys; new coach memory is profile-scoped, version-compatible and local. No unrestricted LLM or automatic technique diagnosis.
