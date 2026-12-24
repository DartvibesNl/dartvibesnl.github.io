# DartVibesNL 14.2 Alpha 1–2
- Alpha 1: profile-specific Player DNA, 0–100 internal rating curves and explicit minimum samples; actual 501 straight-in/double-out only. Optional projection fields distinguish known solo/multiplayer and known decider legs; no score history migration or rewrite. Calendar week (Monday), month, year, all, custom bounds; historical navigation. Unclassified old rows excluded from filtered match/training views. All-time includes undated rows; dated views do not.
- Alpha 2: two cards for selected and previous period, per-profile preferences, local PNG export, six evidence lines; overall only when all six known. No inferred pressure, target or simulated human scores. Pressure and setup are limited indicators, not causal measurements.
- Coach Alpha 2: recognizes greetings, compound greeting + dart statement, acknowledgement and Player DNA queries; keeps tournament and health checks, offline only. A truly generative coach requires a separately secured service; no API secrets or external data transfer were added.
- Browser tests cover all existing modes plus DNA period selection, filter, previous comparison, PNG, no history writes, reload, profile isolation, six screen widths, greeting. Main stays untouched until explicit release.

## Alpha 3 — Progress and targeted coaching
- Six historical calendar cards or same-length custom ranges, selected skill or overall, no fabricated points for missing data. All-time view uses last six calendar months. Each bar opens its period.
- Comparison shows signed changes for matching profile/filter/same scoring basis, including unknown when one period lacks measurements. Overall comparison only when every dimension matches. Current and previous can have different sample sizes.
- Training focus uses highest/lowest measured rating only, offers existing game routes with a concrete measurement; no causal claims. Coach recognizes Player DNA advice and change questions without modifying scores or creating plans automatically.

## Alpha 4 — Speelstijl en kaartontwerp
- Voorlopige relatieve speelstijl vanaf drie meetbare vaardigheden; gelijke topwaardes en kleine spreiding krijgen geen kunstmatige winnaar. OVR-drempel blijft ongewijzigd.
- Automatische stijlkleuren of vier handmatige kleuren, per profiel, ook in de PNG-export.

## Alpha 5 — Persoonlijke plannen
- Coach maakt een gericht planvoorstel uit bestaande statistieken, expliciete trainingsfocus of laagste beschikbare DNA-rating. Opslaan is een bewuste actie, met bevestiging bij vervangen; dezelfde bestaande planopslag en voortgang.
- Player DNA kan de gekozen focus doorgeven aan de bestaande Trainingsplan-categorie. Geen tweede planning, geen automatisch trainingsschema of verplichte sessies.

## Alpha 6 — Verbinding met carrière en Performance Lab
- Player DNA toont herkomst van geregistreerde carrière-uitkomsten over alle saves, met navigatie naar Career Mode en Personal Coach; de coach kan uitleggen welke gegevens wel/niet meetellen.
- Geen nieuwe of dubbele carrièremotor, geen wijzigingen aan carrière-saves of ratings op basis van simulaties.

## Alpha 7 — Uitgebreid coachgeheugen en gesprek
- Vier gestructureerde, lokaal opgeslagen, zelfgemelde voorkeuren (doelgemiddelde, favoriete dubbel, dartgewicht en shaftlengte), zichtbaar en apart wisbaar. Oude chats krijgen lege velden; geen externe verwerking. Notebook en bestaande toernooireflectie blijven behouden.
- Extra herkenning van gewone begroetingen, algemene verbeterdoelen, links/rechts afwijkende worpen, veel lage beurten en frustratie bij sport. Verduidelijkt in plaats van een technische oorzaak te verzinnen.
- Coachplan, carrièredatabronnen en bestaande kennisbank in dezelfde conversatierouter; gezondheidsroute en bestaande spelregelfuncties blijven prioritair. Offline regelgebaseerd, geen LLM.

## 14.2 Beta 1
- Compactere DNA-kaarten met optionele meetdetails, ontbrekende waarden blijven expliciet zichtbaar. Responsive filtergrid, grotere bedieningselementen, flexibele kaartacties en leesbare chat.
- Voorbeeldvragen blijven beschikbaar na een gesprek. Coach bewaart expliciet opgegeven doelgemiddelde ook via de bestaande gemiddeldeconversatie; doelvergelijking vermeldt opgeslagen metingen en eigen meldingen afzonderlijk. Losse coachvoorkeuren kunnen worden vergeten.
- Alpha 7: alle 111 unit-/regressietests en volledige Chromium / Firefox / WebKit-matrix geslaagd (run 51593520050). Beta wordt apart getest. Geen publicatie op main.

## 14.2 Release Candidate 1
- Beta 1: Chromium en Firefox geslaagd; WebKit vond horizontale overflow bij Player DNA op 320 px (run 51597901398). De release werd tegengehouden.
- Smalle layout gebruikt eenvoudige volle-breedte filters, flex-navigatie met datum op eigen regel, expliciete begrenzing van kaartacties en krimpbare gridkolommen. Geen globale overflow-maskering.
- Browsertest geeft bij regressie nu ook de overlopende DNA-elementen en documentbreedte. Publicatie uitsluitend na geslaagde drie-engine-matrix.
