# DartVibesNL 13.2 Alpha 2 — Advanced Bot Intelligence

## Scope
- One cached X01 checkout engine for standard, master and straight-out rules, including double-in. It searches legal routes for the available darts and favours useful setups and preferred doubles; 50 normally leaves a double with two or three darts.
- Shared stochastic dart model in the live X01 engines, checkout drills, Cricket/Tactics, and digital Career matches. No selected winner, no adjustment to match score or opponent's performance. In optional X01 form mode the form is sampled per leg, not per dart; custom scoring/finishing profiles remain independent. Existing replayed ghost visits remain recorded visits.
- 20–90 standard levels unchanged; previously capped custom averages now interpolate up to 110. Around the Clock retains its explicit per-dart target percentages. NPC season simulation's separate fast planning engine stays unchanged.
- Digital matches use synthetic coordinates within the sampled segment, and count the full three darts on a bust. Manual timing/minigame controls still use their original geometry.
- Big Fish only credits valid double-out finishes. Existing match data is never rewritten.
- Performance Lab → Bot Lab can sample 150 completed independent 501 legs using a fixed seed; it displays target/actual average, busts, aimed double hits, leg spread and fastest/slowest leg without saving the simulation.

## Verification and limitations
The independent balanced straight-in/double-out 501 calibration ran 3,000 legs for each of the 19 levels (57,000 legs), fixed seed. Weighted aggregate AVG ranged from 19.75 at 20 to 110.15 at 110; largest absolute observed deviation 0.73 points (75 → 74.27). This is a synthetic model, not measured professional-player data; short matches, different forms/styles, in/out rules, and short starting scores are not guaranteed to match the selected AVG. The live engine may occasionally switch to T19 after a T20. Match/season simulations may differ in implementation. No automatic camera AI, external model, or live release.
