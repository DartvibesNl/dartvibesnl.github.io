# PDC Live Centre — gratis modus

## Kosten en databronnen
DartVibesNL gebruikt voor deze versie geen betaald Sportradar-abonnement en vraagt geen API-sleutel. Er worden dus geen betaalde API-aanroepen gedaan.

De site linkt rechtstreeks naar de openbare officiële PDC-pagina's:
- Live scores en uitslagen: https://livescores.pdc.tv/
- Toernooikalender en Tournament Hubs: https://livescores.pdc.tv/calendar
- Rankings / Order of Merit: https://www.pdc.tv/rankings
- PDC-toernooien en nieuws: https://www.pdc.tv/

De openbare PDC-pagina's zijn de bron voor actuele gegevens. De site doet niet alsof die informatie automatisch in DartVibesNL staat wanneer er geen betrouwbare gratis feed beschikbaar is.

## Wat werkt in de gratis versie
- PDC Live Centre met tabs voor Live, Programma, Uitslagen, Rankings en Spelers.
- Rechtstreekse links naar de officiële PDC-livescores en rankings.
- Spelersportretten worden gezocht via Wikimedia Commons. Alleen afbeeldingen met een herkende open licentie (CC BY / CC BY-SA / CC0 / Public Domain) worden getoond, met bron- en licentievermelding.
- Als er geen betrouwbare gegevens zijn, toont de site een duidelijke melding in plaats van verzonnen scores of statistieken.

## Grenzen van gratis openbare gegevens
De PDC biedt openbare webpagina's met live scores en rankings, maar geen algemeen toegankelijke, gratis officiële API voor het volledig automatisch inladen van alle wedstrijddata. Daarom zijn deze onderdelen in de gratis versie niet gegarandeerd ingebouwd:
- Automatische live scores in de DartVibesNL-interface.
- Een complete automatische kalender van alle Majors en European Tours.
- Automatische wedstrijdstatistieken zoals 3-dart average, 9-dart average, hoogste finish, 180s en checkoutpercentage.
- Pijl-voor-pijl scoreverloop en minimumaantal darts per leg.

Die gegevens worden alleen in de app getoond wanneer een betrouwbare, toegestane openbare bron beschikbaar is. Er worden geen betaalde diensten aangezet zonder expliciete toestemming.

## Workflows
De optionele feed-workflows zijn handmatig gestart en niet ingepland. Zonder een geldige provider-sleutel doen ze geen API-aanroepen. In de gratis modus hoeven ze niet gestart te worden.

## Privacy en veiligheid
- Geen API-sleutels in HTML, JavaScript of openbare bestanden.
- Geen geheime gegevens in de browser.
- Geen gekopieerde PDC-portretten zonder geldige licentie.
