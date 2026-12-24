# DartVibesNL 14.1 Fullscreen
- Problem: earlier tests measured the fixed fullscreen shell but did not check whether actual score/entry surfaces extended into the available space.
- Shared focus layout now stretches score and input tracks; extra/drill modes expand score cards and buttons, while retaining access to optional digital boards and undo. Native fullscreen continues to use the existing toggle and falls back to viewport focus where unsupported.
- X01 numeric, Cricket/Tactics, legacy score/keypad, Road to 10, mini-session games, arcade and standalone practice dialogs use the new responsive layout. No scoring engine, bot engine, data migration or save keys were changed.
- Compact screens retain scroll only as a safety fallback when intrinsic content, optional boards or accessibility text cannot fit. Native browser chrome/OS fullscreen support depends on device/browser.
- Browser suites now check content geometry in nine viewport sizes and iterate the existing game catalog across six viewport sizes, including actual input/undo and fullscreen shell measurements. Previous Alpha 2 coach tests remain part of the CI matrix.
