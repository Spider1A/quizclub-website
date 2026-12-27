# Quizclub-website

Dit is een oefenproject voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. De repository is bedoeld om een bestaand project te onderzoeken en stap voor stap te verbeteren. Volg voor de oefeningen de pagina “Oefeningen module 8” op Canvas.

De namen en scores in dit project zijn verzonnen.

## Projectopbouw

- `app.js` start de HTTP-server, maakt de pagina’s en serveert CSS en JavaScript-bestanden.
- `lib/calculations.js` bevat de berekeningen voor totalen, slagen, medailles, winnaar en gemiddelde.
- `scores.json` bevat de scores van de huidige quizavond.
- `uitslagen.csv` bevat de gegevens voor het archief.
- `public/style.css` bevat de gewone vormgeving. `extra/thema-winter/` bevat een los thema dat niet door de huidige server is aangesloten.
- `lib/confetti.js` wordt op de homepage geladen en zorgt voor confetti in de browser.
- `tests/test.js` bevat automatische tests voor de berekeningen.
- `old_app.js` is een oudere, aparte serverversie; de huidige startinstructie gebruikt `app.js`.

## Server starten

De server verwacht een niet-lege `SITE_CODE`-waarde in `.env`. Maak het bestand vanuit `.env.example` en vul lokaal de waarde in:

```powershell
Copy-Item .env.example .env
```

Start daarna vanuit de projectmap:

```sh
node --env-file=.env app.js
```

Open vervolgens <http://localhost:3000>. De huidige server luistert op poort 3000. Als `SITE_CODE` ontbreekt, stopt `app.js` bij het opstarten.

De server luistert alleen op `127.0.0.1`. Met `PORT` kun je een andere poort instellen. `.env` wordt door Git genegeerd. Kies een nieuwe code als de oude code eerder gedeeld of vastgelegd is; verwijderen uit een bestand verwijdert die niet uit de Git-geschiedenis.

Het archief wordt eenmalig bij het starten ingelezen. Herstart de server na wijzigingen aan `uitslagen.csv`.

Gebruik een Node.js-versie die de optie `--env-file` ondersteunt. De projectbestanden vermelden geen minimale Node.js-versie.

`npm start` is op dit moment geen werkende startmethode: `package.json` verwijst naar `start.js`, maar dat bestand staat niet in de projectmap. De server- en testcode gebruiken Node.js-modules; de enige dependency in `package.json`, `left-pad`, wordt in de huidige code niet geïmporteerd.

## Tests uitvoeren

Voer vanuit de projectmap uit:

```sh
node tests/test.js
```

Voer de beveiligingscontroles uit met `node tests/security.test.js`. Die starten een lokale testserver met tijdelijke gegevens en een willekeurige testcode. Ze controleren de adminaanmelding, veilige HTML-uitvoer, archiefnamen, bestaande pagina's en het ontbreken van codes in logs.

De testfile gebruikt Node.js’ ingebouwde `assert`-module en test de berekeningen in `lib/calculations.js`. De tests controleren totalen, een gemiste ronde, de grens voor slagen, medaillegrenzen, gemiddelde en winnaar. Ze controleren ook dat de huidige scores 7 geslaagden uit 10 spelers en een gemiddelde van 24,9 opleveren. Bij een fout eindigt het commando met een foutstatus.

## Regels van de quiz

- Er zijn 2 rondes; elke ronde telt van 0 tot en met 20 punten.
- Totaal = ronde 1 + ronde 2.
- Geslaagd met een totaal van minstens 20.
- Gemiddelde = som van alle totalen gedeeld door het aantal spelers.
- Een gemiste ronde telt als 0.
- Medailles: goud vanaf 35, zilver vanaf 30, brons vanaf 25.
- Winnaar = hoogste totaal. Bij gelijk totaal wint de hoogste score in ronde 2; als die ook gelijk is, wint de eerste speler in de lijst.

## Pagina’s

- `/` toont de scores van de huidige quizavond, de winnaar, het aantal geslaagden en het gemiddelde.
- `/archief` toont spelers, quizavonden en gouden medailles uit `uitslagen.csv`.
- `/speler?naam=...` toont de archiefresultaten voor de opgegeven naam.
- `/admin/publiceer` vraagt via de browser om gebruikersnaam `admin` en als wachtwoord de lokale `SITE_CODE`. Een ontbrekende of onjuiste code geeft HTTP 401. Zet de code nooit in een URL. De code wordt niet gelogd of in de pagina opgenomen. De demo verstuurt geen uitslag naar een externe website. Bij externe hosting is HTTPS verplicht voor deze HTTP Basic-aanmelding; de lokale server biedt zelf geen TLS.

## Licentievermeldingen

De root-`LICENSE` vermeldt MIT. De kop van `lib/confetti.js` vermeldt AGPL-3.0 of later, terwijl de paginavoet “alle rechten voorbehouden” zegt. Deze verschillende licentievermeldingen moeten nog nagekeken en met elkaar in overeenstemming gebracht worden.

## Oefeningen en bijdragen

Maak een fork naar je eigen GitHub-account en werk daarin volgens de module-8-oefeningen op Canvas. Stuur geen pull requests naar deze repository; lever de URL van je eigen fork in.

Zie `NOTES.txt` voor losse projectnotities.
