export default { faqH: 'Fragen',
  'gear-generator': { h: 'Maße gängiger Sätze', cols: ['Satz', 'Ergebnis'], rows: [
    ['Zwei Zahnräder: 18 und 36 Zähne, Modul 2', 'Übersetzung 2, Achsabstand 54 mm, Außendurchmesser 40 und 76 mm'],
    ['Zwei Zahnräder: 20 und 40 Zähne, Modul 1', 'Übersetzung 2, Achsabstand 30 mm, Außendurchmesser 22 und 42 mm'],
    ['Zahnrad im Hohlrad: 18 und 36 Zähne, Modul 2', 'Übersetzung 2, Achsabstand 18 mm, das Hohlrad misst außen 87 mm'],
    ['Planetensatz: Sonne 18, Planeten 18, Modul 2', 'Das Hohlrad bekommt 54 Zähne, Übersetzung 4 bei festem Hohlrad']], faq: [
    ['Wie wähle ich den Modul?', 'Der Modul ist die Größe eines Zahns. Der Teilkreisdurchmesser ist Modul mal Zähnezahl, der Außendurchmesser ist zwei Module größer. Beide Räder brauchen denselben Modul. Auf einem Tischdrucker gelingt ein Modul ab 1 sauberer.'],
    ['Wie ersetze ich ein kaputtes Zahnrad?', 'Zählen Sie die Zähne, messen Sie den Außendurchmesser und teilen Sie ihn durch die Zähnezahl plus zwei. Das ergibt den Modul. Prüfen Sie dann den Eingriffswinkel: Die meisten Räder haben 20°, alte oft 14,5°.'],
    ['Warum kommt eine Warnung bei wenigen Zähnen?', 'Bei 20° wird der Zahnfuß unter 18 Zähnen dünner, weil das Werkzeug einen Teil davon wegnimmt. Das Rad läuft weiter gleichmäßig, ist aber schwächer. Nehmen Sie mehr Zähne oder einen Winkel von 25°.'],
    ['Warum lassen sich manche Planetensätze nicht montieren?', 'Die Zähne von Sonne und Hohlrad zusammen müssen sich durch die Zahl der Planeten teilen lassen. Bei 18 und 54 Zähnen passen drei Planeten gleichmäßig, fünf nicht.'],
    ['Welche Datei brauche ich?', 'STL für den 3D-Drucker, DXF für CAD und Laserschnitt, SVG für Zeichnung und Laser. Die Dateien kommen in einem Archiv, jedes Rad einzeln, in Millimetern.']] },
  worksheets: { h: 'Worum es in den Aufgaben geht', cols: ['Aufgabe', 'Beispiel mit Antwort'], rows: [
    ['Motor: Hubraum, Verdichtung, Kolbengeschwindigkeit', 'Bohrung 80 mm, Hub 90 mm: 452 cm³'],
    ['Getriebe: Übersetzung eines Planetensatzes, Zähne eines Planeten', 'Sonne 24, Hohlrad 72 Zähne: Der Träger dreht sich 4-mal langsamer'],
    ['Differenzial: Drehzahl des äußeren Rads in der Kurve', 'Radius 10 m, im Mittel 400 U/min: 430 U/min'],
    ['Bremse: Kraft am Belag, Wärme, Bremsweg', '90 km/h, Verzögerung 5 m/s²: 62,5 m'],
    ['Pumpe: Förderstrom und Leistung', '30 l/min bei 200 bar: 10 kW'],
    ['Elektromotor: Frequenz des Stroms, Leistung', '10 N·m bei 3000 U/min: 3,14 kW']], faq: [
    ['Bekommt jeder andere Zahlen?', 'Ja. Art und Reihenfolge der Aufgaben sind gleich, nur die Zahlen ändern sich. So ist die Arbeit für alle gleich schwer, und Abschreiben hilft nicht.'],
    ['Kann ich dasselbe Blatt noch einmal drucken?', 'Ja. Kopieren Sie den Link: Er enthält die Themen, die Zahl der Aufgaben und ihre Werte. Öffnen Sie ihn später, erhalten Sie dasselbe Blatt.'],
    ['Für welches Alter ist das gedacht?', 'Die Aufgaben brauchen Flächen, Umrechnung von Einheiten, Leistung und Energie. Das passt zu den letzten Schuljahren und zum ersten Jahr einer technischen Ausbildung.'],
    ['Wie speichere ich es als PDF?', 'Klicken Sie auf „Drucken oder als PDF speichern“ und wählen Sie im Druckfenster das Speichern als PDF. Menü und Schaltflächen werden nicht gedruckt.'],
    ['Was geht ohne den Tarif Werkstatt?', 'Eine Variante mit bis zu 13 Aufgaben und beliebig viele neue Blätter. Mehrere Varianten auf einmal und die Seite mit Lösungen gehören zum Tarif.']] },
  practice: { h: 'So läuft die Übung ab', cols: ['Schritt', 'Was passiert'], rows: [
    ['Wählen', 'Ein Mechanismus oder alle sechs zusammen'],
    ['Antworten', 'Zehn Fragen: fünf mit dem Bild eines Teils, fünf mit seiner Aufgabe. Zu jeder gibt es vier Antworten'],
    ['Prüfen', 'Die richtige Antwort erscheint sofort'],
    ['Wiederholen', 'Am Ende sehen Sie die verfehlten Teile mit Links zum 3D-Modell']], faq: [
    ['Sind die Fragen immer gleich?', 'Nein. Teile und Reihenfolge der Antworten werden jedes Mal neu gezogen. Die falschen Antworten stammen aus demselben Mechanismus, Raten nach dem Thema hilft also nicht.'],
    ['Was lerne ich zuerst?', 'Öffnen Sie den Motor im Labor, zerlegen Sie ihn und sehen Sie sich jedes Teil an. Üben Sie dann diesen einen Mechanismus und erst danach alle.'],
    ['Bleibt mein Ergebnis gespeichert?', 'Das beste Ergebnis bleibt in diesem Browser. Ein Konto brauchen Sie nicht.'],
    ['Eignet es sich für den Unterricht?', 'Ja. Zehn Fragen dauern ein paar Minuten, und es läuft auf Handys und auf dem Bildschirm im Klassenraum.']] } };
