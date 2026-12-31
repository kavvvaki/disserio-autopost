// = labels; # tool | head of the table; a row of the example; ? question | answer
export default `
= Ein Beispiel | Das Beispiel ist erfunden. | Fragen
# cites | In der Arbeit | Was die Prüfung meldet
„Die Preise stiegen um ein Drittel [27].“ Das Verzeichnis hat 25 Einträge. | Der Verweis 27 führt ins Leere.
Eintrag 14 steht im Verzeichnis, wird im Text aber nie erwähnt. | Die Quelle wird nicht verwendet.
Die Einträge 6 und 19 beginnen mit demselben Autor und Titel. | Die Quelle steht doppelt im Verzeichnis.
? Welche Zitierweisen werden erkannt? | Nummern in eckigen Klammern, auch [3, S. 14] und [1, 3–5], sowie Nachname mit Jahr wie (Smith, 2020). Fußnoten werden nicht mit dem Verzeichnis verglichen.
? Warum wurde mein Literaturverzeichnis nicht gefunden? | Es braucht eine eigene Überschrift, zum Beispiel „Literaturverzeichnis“. Sonst ist nicht erkennbar, wo der Haupttext endet.
? Wird geprüft, ob es eine Quelle wirklich gibt? | Nein, hier werden nur Text und Verzeichnis verglichen. Ob ein Werk existiert, zeigt die Quellenprüfung: Sie sucht jeden Eintrag in Crossref und OpenAlex.
# repeats | Erste Stelle | Zweite Stelle
Kapitel 1: „Kleine Firmen haben selten ein eigenes Budget für die Schulung ihrer Mitarbeiter.“ | Kapitel 3: „Kleine Firmen haben selten ein eigenes Budget für die Schulung ihrer Mitarbeiter.“ Eine genaue Wiederholung.
Kapitel 1: „Leiter kleiner Betriebe erfahren von neuen Vorschriften meistens durch ihren Steuerberater.“ | Fazit: „Durch ihren Steuerberater erfahren Leiter kleiner Betriebe meistens von neuen Vorschriften.“ Fast eine Wiederholung.
? Ist eine Wiederholung in der eigenen Arbeit ein Plagiat? | Innerhalb einer Arbeit nicht. Leser bemerken sie aber, und sie kostet Platz. Meist genügt an einer der beiden Stellen ein kurzer Hinweis auf die andere.
? Muss ich jede Wiederholung löschen? | Nein. Eine Definition oder das Ziel der Arbeit darf bewusst zweimal stehen, etwa in Einleitung und Fazit. Sehen Sie sich beide Stellen an und entscheiden Sie.
? Wird derselbe Gedanke in anderen Worten gefunden? | Nur wenn die Sätze die meisten Wörter gemeinsam haben. Ein ganz neu formulierter Gedanke wird nicht erkannt.
# grammar | Vorher | Nachher
Die Ergebnisse wurde verglichen , und und der Unterschied ist klein. | Die Ergebnisse wurden verglichen, und der Unterschied ist klein.
Wir befragten 40 Lehrkräfte (aus drei Schulen. | Wir befragten 40 Lehrkräfte (aus drei Schulen).
? Was wird sofort gefunden und was erst mit der Tiefenprüfung? | Rechtschreibung, doppelte Wörter, Leerzeichen und Klammern prüft der Browser sofort. Fehler wie „die Ergebnisse wurde“ findet die Tiefenprüfung mit einem Sprachmodell.
? Bekomme ich die Word-Datei mit markierten Korrekturen zurück? | Ja. Wenn Sie eine DOCX-Datei hochgeladen haben, stehen die Korrekturen als Änderungen im Überarbeitungsmodus darin. In Word nehmen Sie jede einzeln an oder lehnen sie ab.
? Ein Name oder Fachwort ist markiert. Was tun? | Nehmen Sie das Wort mit einem Klick in Ihr Wörterbuch auf. In diesem Browser wird es dann nicht mehr markiert.
# short | Vorher | Nachher
Es ist wichtig zu erwähnen, dass an der durchgeführten Umfrage 86 Personen teilnahmen und dabei festgestellt wurde, dass zwei Drittel von ihnen seltener Fertiggerichte kaufen. | Von den 86 Befragten kaufen zwei Drittel seltener Fertiggerichte.
? Kann ich eine genaue Wortzahl vorgeben? | Nein. Der Text wird meist um ein Viertel bis ein Drittel kürzer, die neue Länge sehen Sie gleich. Reicht das nicht, kürzen Sie das Ergebnis noch einmal oder streichen Sie selbst einen ganzen Punkt.
? Was bleibt unverändert? | Verweise, Zitate, Links und Wörter, die Sie schützen. Überschriften, kurze Zeilen und das Literaturverzeichnis bleiben, wie sie sind. Ein Absatz, der einen Verweis oder eine Zahl verloren hat, wird nicht übernommen.
? Eignet sich das für ein Abstract? | Als erster Entwurf. Prüfen Sie, ob Ziel, Methode und Hauptergebnis noch da sind: Ohne Ergebnis hilft ein Abstract kaum.
# expand | Vorher | Nachher
Die Umfrage lief im Mai. Wenige Antworten: Prüfungen. | Die Umfrage lief im Mai. Es kamen wenige Antworten, weil zu dieser Zeit die Prüfungen stattfanden.
? Kommen Fakten hinzu, die ich nicht geschrieben habe? | Das Modell darf es nicht, und ein Absatz mit einer neuen Zahl wird abgelehnt. Eine Erklärung kann trotzdem weiter gehen, als Sie wollten. Lesen Sie sie wie den Text eines Mitautors.
? Erreiche ich damit den geforderten Umfang? | Ein zu knapper Gedanke lässt sich ausführen. Fehlen ganze Teile, helfen mehr Wörter nicht: Ergänzen Sie ein eigenes Beispiel, Daten oder einen Vergleich.
? Für welche Texte eignet es sich? | Für Notizen, Gliederungen und Beschreibungen, bei denen der Zusammenhang bisher nur in Ihrem Kopf steht.
# simple | Vorher | Nachher
Das Präparat ist bei Personen mit eingeschränkter Nierenfunktion kontraindiziert. | Nehmen Sie dieses Mittel nicht, wenn Ihre Nieren nicht gut arbeiten.
Die Zahlung hat innerhalb von zehn Kalendertagen nach Erhalt der Rechnung zu erfolgen. | Zahlen Sie innerhalb von zehn Tagen, nachdem Sie die Rechnung bekommen haben.
? Bleibt die Bedeutung genau erhalten? | Weitgehend, aber ein einfacher Satz verliert immer Feinheiten. Vergleichen Sie bei Medizin und Recht jeden Absatz mit dem Original.
? Was geschieht mit Fachbegriffen? | Sie können Wörter angeben, die bleiben sollen. Diese bleiben Buchstabe für Buchstabe erhalten, ebenso Verweise und Zitate.
? Ist das dasselbe wie Kürzen? | Nein. Ein einfacher Text kann länger sein, weil ein Begriff erklärt und ein langer Satz geteilt wird.
# trans | Bleibt unverändert | Warum
[12], (Smith, 2020) | Verweise müssen weiter zum Verzeichnis passen.
„ReLU“, „Kaizen“ | Begriffe, die Sie von der Übersetzung ausgenommen haben.
10.1038/nature14539, Webadressen | Ein geändertes Zeichen macht den Link unbrauchbar.
? Kann ich eine ganze Word-Datei übersetzen? | Ja, öffnen Sie die Datei und wählen Sie die Sprache. Das Modell hat ein Tageslimit, eine lange Arbeit kann also mehrere Tage brauchen.
? Was passiert, wenn eine Zahl verloren geht? | Die Zahlen beider Texte werden verglichen. Fehlt eine, bleibt der Absatz in der Ausgangssprache und wird markiert.
? Kann ich die Übersetzung an eine Zeitschrift schicken? | Lesen Sie sie vorher, am besten mit einer Fachperson. Am häufigsten sind Fehler bei Begriffen, für die es eine feste Übersetzung gibt.
# struct | In der Arbeit | Was die Prüfung meldet
Auf Abschnitt 2.1 folgt Abschnitt 2.3. | Abschnitt 2.2 fehlt.
Das Fazit macht 2 % des Textes aus. | Das Fazit ist sehr kurz.
Es gibt keine Überschrift für die Methoden. | Kein Methodenteil gefunden.
? Woran wird ein Abschnitt erkannt? | An der Überschrift: an einer Nummer, einem üblichen Namen wie „Einleitung“ oder „Ergebnisse“ oder einer Zeile in Großbuchstaben. Ein Abschnitt mit ungewöhnlichem Namen kann als fehlend gelten.
? Wie lang soll eine Einleitung sein? | Das bestimmen Ihre Vorgaben. Bei Arbeiten über 3000 Wörtern weisen wir auf eine Einleitung über 15 % und ein Fazit unter 3 % des Textes hin. Das ist ein Hinweis, keine Regel.
? Funktioniert es auch für Zeitschriftenartikel? | Ja. Manche Zeitschriften verbinden aber Ergebnisse und Diskussion oder verzichten auf ein eigenes Fazit. Solche Hinweise können Sie übergehen.
# goals | Aufgabe in der Einleitung | Im Fazit
Das Lesetempo der Schüler an zwei Schulen vergleichen. | Gefunden: „Das Lesetempo der Schüler an den zwei Schulen unterscheidet sich um neun Wörter pro Minute.“
Ratschläge für Eltern vorbereiten. | Kein passender Satz. Entweder fehlt die Antwort, oder sie ist ganz anders formuliert.
? Welche Teile der Einleitung werden gesucht? | Relevanz, Ziel, Aufgaben, Gegenstand, Hypothese, Methoden, Neuheit und praktischer Nutzen. Nicht jede Hochschule verlangt alles davon.
? Warum wurden meine Aufgaben nicht gefunden? | Sie werden als Liste nach Wörtern wie „Forschungsfragen“ oder „folgende Ziele“ erkannt. Schreiben Sie jede in eine eigene Zeile oder trennen Sie sie mit Semikolon.
? Die Antwort steht im Fazit, wurde aber nicht erkannt. Ist das schlimm? | An sich nicht. Wenn Sie im Fazit die Wörter der Aufgabe aufgreifen, findet aber auch die Prüfungskommission die Antwort schneller.
# methods | In der Arbeit | Was die Prüfung meldet
Einleitung: „120 Studierende nahmen teil.“ Kapitel 3: „118 Studierende wurden befragt.“ | Die Zahlen weichen ab. Erklären Sie, wer ausgeschieden ist, oder korrigieren Sie eine davon.
Über die Einwilligung der Teilnehmer steht nichts da. | Keine Angabe zu Einwilligung oder Ethik gefunden.
? Was gehört in den Methodenteil? | Wer und wie viele teilnahmen, womit die Daten erhoben wurden, wann und wo das war und wie sie ausgewertet wurden. Bei Personen auch, wie sie zugestimmt haben.
? Ich habe keine Teilnehmer. Was mache ich mit diesen Hinweisen? | Übergehen Sie sie. Beschreiben Sie bei Texten, Archiven oder Modellen stattdessen, wie und warum das Material ausgewählt wurde.
? Wird meine Statistik beurteilt? | Nein. Es wird nur erkannt, ob eine Auswertung erwähnt ist, nicht ob der Test zu Ihren Daten passt.
# figs | In der Arbeit | Was die Prüfung meldet
Auf Tabelle 4 folgt Tabelle 6. | Nummer 5 fehlt.
„Siehe Abbildung 9“, aber diese Abbildung gibt es nicht. | Der Text verweist auf eine Abbildung, die fehlt.
Tabelle 3 hat keinen Titel und wird nie erwähnt. | Zwei Hinweise: Beschriftung ohne Titel und keine Erwähnung im Text.
? Werden Nummern nach Kapiteln erkannt? | Ja. Tabelle 2.1, Tabelle 2.2 und so weiter werden innerhalb jedes Kapitels gezählt.
? Warum wurde meine Beschriftung nicht erkannt? | Sie muss in einer eigenen Zeile stehen und mit „Tabelle“ oder „Abbildung“ und einer Nummer beginnen. Text in einem Bild wird hier nicht gelesen.
? Muss jede Tabelle im Text erwähnt werden? | Die meisten Vorgaben verlangen es. Ohne Erwähnung wissen Leser nicht, wozu die Tabelle dient.
# terms | In der Arbeit | Was die Prüfung meldet
„BIP“ steht auf Seite 4 und wird auf Seite 11 erklärt. | Die Abkürzung wird später erklärt, als sie zuerst vorkommt.
„Online-Umfrage“ 14-mal, „Onlineumfrage“ 3-mal. | Zwei Schreibweisen eines Begriffs.
? Wie führe ich eine Abkürzung ein? | Beim ersten Mal ausgeschrieben, die Kurzform in Klammern: Bruttoinlandsprodukt (BIP). Danach nur noch die Kurzform.
? Warum werden manche Abkürzungen nicht markiert? | Allgemein bekannte wie EU, UN oder PDF werden ausgelassen. Verlangt Ihre Hochschule auch dafür eine Erklärung, prüfen Sie sie selbst.
? Wozu dienen die häufigen Wortpaare? | Sie zeigen, wovon die Arbeit wirklich handelt. Fehlt dort ein Schlagwort, gehört es vielleicht nicht in die Liste.
# norm | Einstellung | Vorgabe APA 7 / Vorgabe GOST 7.32-2017
Papier und Ränder | Letter, rundum 25,4 mm / A4, links 30, rechts 15, oben und unten 20 mm
Schrift | Times New Roman 12 / Times New Roman 14
Zeilenabstand und Einzug | 2,0 und 12,7 mm / 1,5 und 12,5 mm
? Meine Hochschule hat eigene Vorgaben. Was nun? | Ändern Sie jede beliebige Zahl in der Tabelle. Ihre Werte bleiben in diesem Browser gespeichert, die nächste Datei wird gleich damit geprüft.
? Warum nur Word-Dateien? | Ein PDF bewahrt das Aussehen der Seite, aber nicht ihre Einstellungen. Ränder und Abstände lassen sich nur aus einer DOCX-Datei genau lesen.
? Werden Literaturverzeichnis und Titelblatt geprüft? | Nein. Verglichen werden die Einstellungen der Seite und des Haupttextes. Das Titelblatt prüfen Sie am besten anhand des Musters Ihres Instituts.
# topdf | Datei | Wo die Umwandlung geht
DOCX | Am Computer und am Handy
DOC, ODT, RTF | Am Computer
DOCX mit Diagrammen, Formeln oder Fußnoten | Am besten am Computer: Die einfache Umwandlung am Handy zeichnet sie womöglich nicht
? Sehen die Seiten aus wie in Word? | Meistens ja. Seltene Schriften werden ersetzt, dann können sich Zeilen verschieben. Die Seiten werden vor dem Herunterladen angezeigt, sehen Sie sie durch.
? Wird mein Dokument hochgeladen? | Nein. Der Browser lädt das Umwandlungsprogramm und arbeitet auf Ihrem Gerät. Deshalb kann der erste Start länger dauern.
? Wie groß darf die Datei sein? | Bis 20 MB. Ist sie größer, komprimieren Sie zuerst die Bilder in Word.
# toword | Im PDF | In der Word-Datei
Eine Tabelle mit Rahmen | Eine echte Tabelle, die Zellen lassen sich bearbeiten
Eine nummerierte Liste | Eine Word-Liste
Eine Formel | Eine Textzeile, die Formel muss neu eingegeben werden
Eine Seite als Foto | Erkannter Text, den Sie prüfen sollten
? Warum sieht die Word-Datei etwas anders aus? | Ein PDF speichert Buchstaben an festen Punkten und kennt keine Absätze. Absätze, Spalten und Tabellen werden neu zusammengesetzt, kleine Verschiebungen sind möglich.
? Was tun bei einem PDF mit Passwort? | Öffnen Sie es dort, wo Sie das Passwort kennen, speichern Sie eine Kopie ohne Passwort und laden Sie diese hoch.
? Ich will nur ein Wort ändern. Brauche ich Word? | Nein. Der PDF-Editor ändert Text direkt auf der Seite.
# ocr | Foto | Was Sie erwarten können
Gleichmäßiges Licht, die Seite füllt das Bild | Wenige Fehler
Schiefe Seite, grauer Hintergrund | Lesbar, sehen Sie den Text durch
Unscharfes Foto, Schatten auf den Zeilen | Viele Fehler, besser neu aufnehmen
Handschrift | Wird nicht unterstützt
? Wie fotografiere ich eine Seite richtig? | Legen Sie das Blatt flach ans Fenster, halten Sie das Handy gerade darüber und füllen Sie das Bild mit der Seite. Ohne Blitz: Auf glänzendem Papier hinterlässt er einen weißen Fleck.
? Kann ich mehrere Fotos auf einmal wählen? | Ja, bis zu 60. Sie werden in der gewählten Reihenfolge zu Seiten einer Word-Datei.
? Die Buchstaben stimmen nicht. Was tun? | Prüfen Sie die Sprache unter dem Ergebnis. Wurde die falsche verwendet, wählen Sie eine andere, und die Seite wird neu gelesen.
# count | Was gezählt wird | Wie
Wörter | Alles zwischen zwei Leerzeichen, wie in Word
Seite | 1800 Zeichen mit Leerzeichen
Autorenbogen | 40 000 Zeichen mit Leerzeichen
Lesezeit | 200 Wörter pro Minute
? Warum zeigt ein anderer Zähler etwas anderes? | Meist wegen Wörtern mit Bindestrich, Zahlen und einzeln stehenden Zeichen. Wir zählen wie Word, weil Hochschulen damit vergleichen.
? Zählt das Literaturverzeichnis mit? | Das steht in Ihren Vorgaben. Setzen Sie das Häkchen, dann wird ein Verzeichnis mit eigener Überschrift nicht mitgezählt.
? Wozu dienen die häufigen Wörter? | Sie zeigen, was Sie zu oft verwenden. Ist es kein Fachbegriff Ihres Themas, ersetzen Sie es an einigen Stellen.
# gost | Ändert sich | Bleibt
Ränder und Papierformat | Ihre Wörter
Schrift, Größe und Zeilenabstand des Haupttextes | Stärke und Platz der Überschriften
Einzug und Ausrichtung der Absätze | Tabellen und Bilder
? Kann meine Datei beschädigt werden? | Das Original bleibt unberührt, Sie laden eine neue DOCX-Datei herunter. Behalten Sie die alte, bis Sie das Ergebnis geprüft haben.
? Werden Überschriften automatisch nummeriert? | Nein. Das Werkzeug stellt Seite und Text ein. Die Nummern prüft „Arbeitsstruktur“.
? Kann ich die Vorgaben meiner Hochschule nutzen? | Ja. Beginnen Sie mit APA 7 oder GOST 7.32-2017 und ändern Sie die abweichenden Zahlen. Der Browser merkt sie sich.
# merge | Dateien | Ergebnis
Titelblatt.pdf + Arbeit.pdf + Anhang.pdf | Ein PDF, die Seiten bleiben unverändert
Kapitel 1.docx + Kapitel 2.docx | Eine Word-Datei mit der Gestaltung von Kapitel 1
Kapitel 1.docx + Anhang.pdf | Geht nicht direkt: Wandeln Sie die Word-Datei zuerst in PDF um
? Ist die Reihenfolge wichtig? | Ja, die Dateien werden von oben nach unten verbunden. Ordnen Sie sie vorher mit den Pfeilen.
? Laufen die Seitenzahlen durch? | Im PDF bleiben die gedruckten Zahlen jeder Datei. In Word prüfen Sie die Nummerierung nach dem Verbinden.
? Gibt es eine Grenze? | Bis zu 20 Dateien und zusammen 100 MB. Ein PDF mit Passwort speichern Sie vorher ohne Passwort.
# cut | Sie schreiben | Sie bekommen
5 | Seite 5
1-3, 7 | Die Seiten 1, 2, 3 und 7
10-12, 1 | Die Seiten 10, 11, 12 und danach Seite 1
? Kann ich nur ein Kapitel verschicken? | Ja. Geben Sie seine Seiten als Bereich an, etwa 24-41, und laden Sie sie als eine Datei herunter.
? Welche Nummer gilt: die gedruckte oder die in der Datei? | Die in der Datei. Haben Titelblatt und Inhalt keine gedruckte Nummer, weicht die Zählung ab.
? Leidet die Qualität? | Nein. Die Seiten werden unverändert kopiert und nicht neu komprimiert.
# pull | Im PDF | Im Text
„Das Experi-“ am Zeilenende, „ment dauerte“ in der nächsten Zeile | „Das Experiment dauerte“
Weiße Buchstaben zwischen den Zeilen | Ein Hinweis, dass die Datei verborgenen Text enthält
? Warum liefert das PDF keinen Text? | Seine Seiten sind wahrscheinlich Bilder. Öffnen Sie es mit „Scan und Foto in Word“, dort wird der Text erkannt.
? Bleiben Tabellen erhalten? | Nur ihre Wörter. Brauchen Sie Zeilen und Spalten, nehmen Sie „PDF zu Word“.
? Wofür ist reiner Text nützlich? | Für Übersetzung, Notizen und Suche oder wenn eine Website nur einfachen Text annimmt.
`;
