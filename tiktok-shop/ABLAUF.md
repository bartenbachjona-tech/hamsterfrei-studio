# Technischer Ablauf (getestet 26.12.2026)

## Slides bauen
`pip install playwright pillow --break-system-packages` falls nötig (Chromium ist meist da). In `tiktok-shop/`: `python3 slides.py posts/<datum>.json` → `out/<id>_1.jpg`, `out/<id>_2.jpg`, `sheet.png`. Muster: `posts/vorrat.json`.
Hook-Typen: `chat` (name, uhr, status, akku, dark true/false, foto optional, msgs mit von = ich | andere Person | mid, text, t, geloescht) und `lock` (datum, uhr, bg CSS-Verlauf oder bgfoto, msgs). Neue Hook-Typen dürfen ergänzt werden. Produkt: bild, kopf, stil voll | karte, farbe, dreh, zoom.
Realismus prüfen: Uhrzeit oben = letzte Nachricht (oder später), Datum = Posting-Tag, Tippstil je Person glaubwürdig, Zeitabstände logisch, keine abgeschnittenen Texte, kein Text in den unteren 20 % oder ganz rechts (TikTok-Oberfläche).

## Produkte finden und Provision prüfen
- Fremde Posts: TikTok-Profil öffnen, `window.fetch` umhüllen, `/api/…item_list` und `/api/search/photo/full/` mitlesen, scrollen. Je Post: `stats`, `imagePost.images`, `anchors[].extra` (JSON) → `id` = Produkt-ID, darin `extra` (JSON) mit title und cover_url. cover_url ist per curl ladbar.
- Provision: https://shop.tiktok.com/streamer/showcase/product/list (als hamsterfrei) → „Neue Produkte hinzufügen“ → `https://shop.tiktok.com/view/product/<ID>` → „Produkt-URLs“. Zeigt Preis, Provision, Bestand. „Produkte hinzufügen“ legt es ins Schaufenster (Partner-AGB hat Jona am 26.12. freigegeben).

## Post planen
1. Chrome mit Konto hamsterfrei (26.12.: deviceId 2d7e7af3-dde1-4461-93af-738582ea1b9c). Konto prüfen: `JSON.parse(document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__').textContent).__DEFAULT_SCOPE__['webapp.app-context'].user.uniqueId`.
2. https://www.tiktok.com/tiktokstudio/upload?tab=photo → find „file input for photos“ → file_upload beide JPGs. Uploads gehen nur aus /home/claude/….
3. Titel (max. 90), Beschreibung: „Werbung | <Frage an die Zuschauer> <Hinweis: unten verlinkt>. Chat ist nachgestellt. #…“ (max. 5 Hashtags).
4. Sound: nur aus der lizenzfreien Bibliothek https://www.tiktok.com/tiktokstudio/sound-library, im Post über „Sound hinzufügen“ nach Titel + Künstler suchen. Bisher: „Piano in an Empty Room“ – Leo the Lumberjack. Zum Hook passend variieren.
5. Link hinzufügen → Produkte → Weiter → Produkt wählen → Weiter → Name kürzen (max. 30 Zeichen) → Hinzufügen.
6. Mehr anzeigen → „Beitragsinhalt offenlegen“ an → „Markeninhalt“. „KI-generierter Inhalt“ an, sobald ein KI-Bild vorkommt.
7. Zeitplan → Datum im Kalender → Uhrzeit: `button.TimePicker__item`, die ersten 24 = Stunden, danach Minuten in 5er-Schritten, per JS klicken.
8. VOR „Planen“ per JS prüfen (`main.innerText`, Leerraum normalisieren): Beschreibung, Sound, „2 Fotos hochgeladen“, Produktname, Datum, Uhrzeit, „Bestätigung der Nutzung von Musik“. Fehlt etwas: korrigieren, nicht planen.
9. Danach https://www.tiktok.com/tiktokstudio/content neu laden und kontrollieren, dass alle Posts mit richtiger Zeit drinstehen (Liste hinkt kurz hinterher; nie blind doppelt planen).
Klickpositionen immer per Screenshot/find bestimmen, die Fenstergröße kann sich ändern.

## Geplanten Post löschen (nur eigene Fehlversuche)
In Studio nicht möglich, Bearbeiten von Werbeposts nur in der App. Weg: https://www.tiktok.com/@hamsterfrei → Post anklicken → rechts „Löschen“ → bestätigen. Vorher Text und „Geplant für“ prüfen.

## Klickfolge stapeln
Am 26.12. liefen feste Koordinaten bei Fenster 1103x765 zuverlässig. Vor jedem Stapel `innerWidth` prüfen: Jona kann das Fenster jederzeit ändern, dann gehen Klicks daneben. „Planen“ nur per JS auslösen, nachdem die Prüfung aller Felder bestanden ist (sonst Fehler werfen, das stoppt den Stapel).

## Ergänzt 28.12.2026
- Neue Hook-Typen in slides.py: `notiz` (titel, datum, punkte mit ok, schluss, cursor) und Gruppenchat (`chat` mit `gruppe` = Name → Farbe, Umfrage über `opt` in einer Nachricht). Muster: `posts/2026-12-29.json`.
- Haltezeit je Post: https://www.tiktok.com/tiktokstudio/analytics/<Post-ID>, Reiter Zuschauer*innen für Alter und Geschlecht.
- Views fremder Posts schnell: auf tiktok.com `fetch('/@konto/video/<ID>')` und im HTML nach `"stats":{` suchen. Datum = `new Date(Number(BigInt(id)>>32n)*1000)`.
- Fenster 1489x717, Klickfolge: Beschreibung 700,285 · Sound 440,464 · Suche 744,181 · erster Treffer 909,240 · 20 Ticks scrollen · Link 440,337 · Weiter 936,433 · Papa 235,370 / Mama 235,461 · Weiter 1227,613 · Hinzufügen 930,456 · Zeitplan 390,492 · „Mehr anzeigen“ per JS und ganz nach unten · Offenlegen 496,470 · Datum 388,239 · Markeninhalt 309,549 · Uhrzeit 580,239. Nach der Soundsuche Screenshot, Künstler prüfen. Der Schalter für Offenlegung muss VOR dem Datum an sein.
- Titel leer lassen, damit „Werbung“ am Anfang steht.
- Meldet die Upload-Seite einen nicht gespeicherten Beitrag: ansehen, als Entwurf speichern, nicht verwerfen.
- https://shop.tiktok.com/view/product/<ID> zeigte ein Captcha. Nicht lösen, nicht umgehen. Preis, Provision und Bestand stehen auch in der Schaufensterliste.

## Ergänzt 28.12.2026, abends
- NIE viele TikTok-Seiten gleichzeitig abrufen. 30 parallele `fetch` lösten „Access Denied“ für ganz tiktok.com aus, auch für Studio. Fremde Views höchstens einzeln, mit mehreren Sekunden Pause, maximal 8 pro Lauf, und erst NACH dem Terminieren.
- Neue Bausteine in slides.py: `sprache` (Dauer) in einer Chat-Nachricht, `text` (Zeilen) in `notiz`, Typ `papier` (handgemalter Balkenvergleich). Muster: `posts/2026-12-30.json`.
- JS-Ausgaben im Browser werden bei 1.000 Zeichen abgeschnitten, also stückweise lesen.
- Klickfolge vom 28.12. (1489x717) lief wieder, mit einer Änderung: „Hinzufügen“ (Link), „Zeitplan“ und „Mehr anzeigen“ per JS über den Text klicken, DANACH 20 Ticks scrollen. Sonst liegen die Knöpfe 33 px versetzt, nah an „Veröffentlichen“.
- Vorschau rechts prüfen: Text darf nicht unter Herz- und Kommentar-Symbol liegen (rechte ca. 170 px von 1080, ab Höhe 950).
- Offener Hinweis „nicht gespeicherter Fotobeitrag“ am 28.12. abends stammt von eigenen Neu-Uploads, kann ignoriert werden.

## Ergänzt 29.12.2026
- Neue Bausteine in slides.py: `anruf` (Dauer) in einer Chat-Nachricht, `farben` (bg, me, ln) für eigene Chat-Hintergründe, Typ `strichliste`. Muster: `posts/2026-12-31.json`.
- Marktsuche ohne Extra-Abrufe: auf der Suchseite `window.fetch` einmal umhüllen, danach neue Suchbegriffe nur noch über das Suchfeld eingeben (Seite nicht neu laden). So liest man Views, Likes und Shares der ersten Treffer mit. Kurze Begriffe nehmen, lange liefern 0 Treffer.
- Beim Planen gibt es zwei Höhen: Steht „Plane mindestens 15 Minuten im Voraus“ rot unter dem Datum, liegen Datum und Uhrzeit bei y=218 (31. im Kalender: 478,477), sonst bei y=239 (478,497). Markeninhalt VOR dem Datum bei 309,549 anklicken, per JS reagiert der Haken nicht. Prüftext „Bestätigung der Nutzung von Musik“ erscheint nur mit gesetztem Haken.
- Fenster kann beim Öffnen 1489x774 sein und wird beim Upload zu 1489x717.

## Ergänzt 30.12.2026
- Neuer Hook-Typ `gross` in slides.py: herangezoomter Chat-Ausschnitt ohne Kopfzeile, Parameter farben, schrift, breite, oben. Muster: `posts/2027-01-01.json`.
- Ganze Klickfolge (1489x717) lief 4 Mal fehlerfrei in zwei Stapeln pro Post: Upload bis Soundsuche, dann Screenshot, dann der Rest samt Prüfung und „Planen“. Dateifeld war immer ref_98, trotzdem per find bestätigen. Nach dem Sound-Suchtext Enter drücken. 1. Januar im Dezember-Kalender: 516,497.
- `/search/photo` leitet jetzt auf „Für dich“ um. Stattdessen das normale Suchfeld nutzen und `/api/search/` mitlesen.
- Beim Papa-Buch endet der vorgeschlagene Produktname auf „ -“, Namen neu tippen.
