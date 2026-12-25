// German. Machine translation checked by rules; made by tools/biosphere/translate.mjs.
export default {
 "nav": {
  "home": "Simulator",
  "ecosystem": "Ökosystem",
  "science": "Wissenschaft",
  "results": "Ergebnisse",
  "about": "Über das Projekt",
  "privacy": "Datenschutz",
  "contact": "Kontakt",
  "lang": "Sprache",
  "menu": "Menü",
  "skip": "Zum Inhalt springen",
  "moto": "Die Natur im Gleichgewicht halten",
  "foot": "BioSphere ist ein kostenloses Modell eines Kelpwaldes, das auf veröffentlichten Forschungsdaten basiert. Die Unterwasserbilder wurden mit KI erstellt; die Zahlen stammen aus dem Modell."
 },
 "home": {
  "title": "Kelpwald-Simulator: Was passiert ohne Seeotter?",
  "description": "Entfernen Sie die Seeotter und beobachten Sie, wie sich der Kelpwald Jahr für Jahr verändert. Ein kostenloses interaktives Modell von Seeottern, Seeigeln und Kelp auf Basis veröffentlichter Forschung.",
  "chip": "Marines Ökosystem",
  "h1": "Der Wald ruht",
  "h2": "auf Seeottern",
  "lead": "Seeotter fressen Seeigel, und Seeigel fressen Kelp. Was passiert mit dem Unterwasserwald, wenn sein Beschützer verschwindet?",
  "whyH": "Warum ist das wichtig?",
  "why": "Seeotter halten die Seeigel in Schach. Ohne sie kann der Wald zu kahlem Fels werden, und er kehrt nicht von selbst zurück.",
  "more": "Mehr erfahren",
  "down": "Nach unten scrollen",
  "tryH": "Drei Experimente zum Start",
  "tryT": "Jedes startet sofort im Simulator oben.",
  "tries": [
   [
    "Seeotter entfernen",
    "Der Wald bleibt jahrelang bestehen, während sich die Seeigel vermehren. Dann geht er innerhalb weniger Monate verloren."
   ],
   [
    "Einen einzelnen Seeotter zurückbringen",
    "Ein Seeotter pro km² auf kahlem Fels. Sehen Sie, wie viele Jahre der Wald benötigt."
   ],
   [
    "Seeigel von Hand sammeln",
    "Menschen übernehmen die Arbeit der Seeotter. Der Wald kehrt zurück, aber was passiert, wenn sie aufhören?"
   ]
  ],
  "run": "Starten",
  "howH": "So lesen Sie die Szene",
  "how": [
   "Ein Seeotter im Wasser steht für einen Seeotter pro km² Meer.",
   "Ein Seeigel auf den Felsen steht für 40 g Seeigel pro m², maximal 28 Seeigel auf dem Bildschirm.",
   "Die Pflanzen werden weniger, wenn der Anteil des Waldes sinkt. Wenn der Wald verloren ist, tritt kahler Fels hervor."
  ],
  "numsH": "Zwei Zahlen, die alles entscheiden",
  "nums": [
   [
    "700 g/m²",
    "Bei etwa dieser Masse an Seeigeln geht der Wald verloren."
   ],
   [
    "70 g/m²",
    "Nur unter diesem Wert kehrt der Wald zurück. Das ist zehnmal weniger."
   ]
  ]
 },
 "ui": {
  "play": "Simulation starten",
  "pause": "Pause",
  "settings": "Einstellungen",
  "now": "Aktueller Zustand",
  "otters": "Seeotter",
  "urchins": "Seeigel",
  "kelp": "Kelp",
  "perKm": "pro km²",
  "perM": "g pro m²",
  "ofFull": "eines vollen Waldes",
  "control": "Modell steuern",
  "gone": "Seeotter entfernen",
  "ret": "Seeotter zurückbringen",
  "add": "Seeigel hinzufügen",
  "change": "Kelp ändern",
  "year": "Jahr",
  "from": "Neustart",
  "ahead": "Vorspulen",
  "years": "Jahre",
  "chart": "Seeotter, Seeigel und Kelp über die Jahre",
  "scale": "Diagramm-Skala: 100 entspricht {o} Seeottern pro km², {u} g Seeigel pro m², einem vollen Wald.",
  "next": "Gestrichelte Linien: Was passiert, wenn sich nichts ändert.",
  "lost": "Der Kelpwald geht verloren",
  "back": "Der Kelpwald kehrt zurück",
  "save": "Ergebnis speichern",
  "saved": "In „Ergebnisse“ gespeichert",
  "csv": "Tabelle herunterladen",
  "share": "Link kopieren",
  "copied": "Link kopiert",
  "close": "Schließen",
  "scene": "Unterwasser-Kelpwald: Seeotter, Seeigel und Kelp folgen dem Modell",
  "set": {
   "ret": "Anzahl der zurückzubringenden Seeotter",
   "orca": "Schwertwale fressen Seeotter, Anteil pro Jahr",
   "hunt": "Menschen jagen Seeotter, Anteil pro Jahr",
   "cull": "Menschen sammeln Seeigel, Anteil pro Jahr",
   "kelp": "Aktueller Kelpbestand",
   "speed": "Geschwindigkeit, Jahre pro Sekunde",
   "add": "Anzahl der hinzuzufügenden Seeigel"
  },
  "ev": {
   "gone": "Seeotter entfernt",
   "ret": "Seeotter zurückgebracht",
   "add": "Seeigel hinzugefügt",
   "kelp": "Kelp verändert",
   "orca": "Schwertwale",
   "hunt": "Jagd",
   "cull": "Seeigel sammeln"
  },
  "st": {
   "forest": "Kelpwald",
   "change": "Veränderung",
   "barren": "Kahler Fels"
  },
  "say": {
   "calm": [
    "Der Kelpwald beruht auf Seeottern",
    "Es gibt genug Seeotter, daher bleibt die Zahl der Seeigel gering: {u} g pro m². Entfernen Sie die Seeotter und sehen Sie, was passiert."
   ],
   "alone": [
    "Keine Seeotter. Der Kelpwald steht noch.",
    "Nichts hält die Seeigel zurück. Aktuell gibt es {u} g pro m². Bei fast 700 g wird der Kelpwald nicht überleben."
   ],
   "fewer": [
    "Seeotter verschwinden",
    "Es bleiben {o} Seeotter pro km². Seeigel: {u} g pro m²."
   ],
   "many": [
    "Der Kelpwald hält noch, aber es gibt viele Seeigel",
    "Aktuell gibt es {u} g pro m². Bei etwa 700 g ist der Kelpwald verloren."
   ],
   "dying": [
    "Der Kelpwald stirbt",
    "Seeigel: {u} g pro m². Dieser Prozess geht schnell, etwa ein halbes Jahr."
   ],
   "growing": [
    "Der Kelpwald kehrt zurück",
    "Es gibt nur wenige Seeigel: {u} g pro m². Junger Kelp hat Zeit zu wachsen."
   ],
   "bare": [
    "Seeigel haben den Kelpwald gefressen",
    "Sie hungern, aber sie leben: {u} g pro m². Der Kelpwald kehrt nicht von allein zurück."
   ],
   "way": [
    "Der Rückweg ist lang",
    "Der Kelpwald ging bei etwa 700 g Seeigel pro m² verloren und kehrt erst unter 70 g zurück. Aktuell sind es {u}."
   ]
  }
 },
 "eco": {
  "title": "Seeotter, Seeigel und Kelp: So funktioniert der Kelpwald",
  "description": "Wer frisst wen in einem Kelpwald, warum Seeotter ihn schützen und warum ein verlorener Wald nicht von selbst zurückkehrt.",
  "h": "Ein Wald mit drei Akteuren",
  "lead": "Vor der Küste Alaskas hängt das Schicksal des Kelpwalds von einer Kette aus drei Gliedern ab. Entfernt man das oberste, bricht das unterste zusammen.",
  "who": [
   [
    "Seeotter",
    "Er hat keine dicke Fettschicht und hält sich durch viel Nahrung warm: etwa ein Viertel seines Körpergewichts pro Tag. Wo viele Seeotter leben, gibt es nur wenige Seeigel."
   ],
   [
    "Seeigel",
    "Er frisst Kelp. Wenn niemand Seeigel jagt, vermehren sie sich und fressen die lebenden Pflanzen. Ohne Nahrung schrumpfen sie und hungern, doch sie können jahrelang auf kahlem Fels überleben."
   ],
   [
    "Kelp",
    "Große Braunalgen, die einen echten Wald bilden: Sie bieten Schatten, Schutz und Nahrung für Fische. Kelp wächst schnell, aber junge Pflanzen brauchen einen Platz ohne Seeigel."
   ]
  ],
  "orcaH": "Was auf den Aleuten geschah",
  "orca": "In den 1990er Jahren sank die Zahl der Seeotter dort jedes Jahr um etwa ein Viertel. Forscher führten dies auf Schwertwale zurück, die begannen, Seeotter zu fressen. Die Seeigel vermehrten sich, und die Kelpwälder um die Inseln wichen kahlem Fels.",
  "twoH": "Zwei stabile Zustände",
  "two": [
   "Sowohl der Kelpwald als auch der kahle Fels sind stabil: Jeder Zustand erhält sich selbst. Deshalb erfolgt der Wechsel plötzlich und der Rückweg ist lang.",
   "Ein Wald geht verloren, wenn etwa 700 g Seeigel pro m² vorhanden sind. Um ihn zurückzubringen, reicht es jedoch nicht, auf 699 g zu sinken. Die Zahl der Seeigel muss unter etwa 70 g fallen, also zehnmal niedriger.",
   "Einen lebenden Wald zu schützen ist daher viel einfacher, als einen verlorenen wiederherzustellen."
  ],
  "factsH": "Zahlen",
  "facts": [
   [
    "Seeotter im Gleichgewicht mit ihrer Nahrung",
    "4,2 pro km²"
   ],
   [
    "Nahrung eines Seeotters pro Tag",
    "20–33 % des Körpergewichts"
   ],
   [
    "Verlust eines Waldes",
    "etwa 6 Monate"
   ],
   [
    "Rückkehr eines Waldes",
    "etwa 18 Monate, nachdem die Seeigel weniger geworden sind"
   ]
  ],
  "askH": "Fragen",
  "ask": [
   [
    "Kann der Wald ohne Seeotter zurückkehren?",
    "Ja, wenn etwas anderes die Seeigel entfernt, zum Beispiel Menschen, die sie sammeln. Im Modell kehrt der Wald zurück, aber er lebt nur, solange das Sammeln anhält."
   ],
   [
    "Warum nicht einfach nur wenige Seeotter zurückbringen?",
    "Das geht, aber es dauert länger. Im Modell benötigt ein Seeotter pro km² etwa {few} Jahre, um den Wald zurückzubringen, und eine vollständige Population etwa {back}."
   ],
   [
    "Gilt das für jedes Meer?",
    "Nein. Die Schwellenwerte wurden an vielen Küsten ermittelt, und die Seeotterzahlen stammen aus Alaska. Andere Orte haben andere Fressfeinde für Seeigel."
   ]
  ],
  "open": "Simulator öffnen"
 },
 "sci": {
  "title": "Wie das Kelpwald-Modell funktioniert: Gleichungen, Quellen, Grenzen",
  "description": "Gleichungen, jede Konstante mit ihrer Quelle, ein Vergleich mit veröffentlichten Daten und eine ehrliche Liste dessen, was das Modell nicht leisten kann.",
  "h": "Worauf die Zahlen beruhen",
  "lead": "Das Modell nutzt drei Gleichungen. Jede Konstante ist markiert: veröffentlicht, abgeleitet, angepasst oder von uns angenommen.",
  "eqH": "Gleichungen",
  "eq": [
   "Seeotter: Ihre Zahl wächst bis zu einer durch Nahrung gesetzten Grenze und sinkt durch Schwertwale und Jagd.",
   "Seeigel: Junge Tiere siedeln sich an und erwachsene Tiere nehmen an Gewicht zu, solange Kelp vorhanden ist; Seeotter und Menschen entfernen sie.",
   "Kelp: Er wächst in Richtung eines vollen Waldes und wird von Seeigeln gefressen; immer treffen einige Sporen ein."
  ],
  "step": "Die Berechnung läuft in Ihrem Browser mit einem Schritt von einem halben Tag.",
  "constH": "Konstanten",
  "col": [
   "Konstante",
   "Wert",
   "Status"
  ],
  "status": {
   "source": "veröffentlicht",
   "derived": "abgeleitet",
   "fitted": "angepasst",
   "assumed": "angenommen"
  },
  "consts": {
   "collapse": "Seeigel, bei denen der Wald verloren geht, g/m²",
   "recover": "Seeigel, unter deren Wert er zurückkehrt, g/m²",
   "otterK": "Seeotter im Gleichgewicht, pro km²",
   "otterR": "Wachstum der Seeotter-Population, Anteil pro Jahr",
   "orca": "Rückgang der 1990er Jahre, Anteil pro Jahr",
   "h": "Halbsättigung der Beweidung",
   "kelpR": "Wachstumsrate des Kelps, pro Jahr",
   "supply": "Ankunft junger Seeigel, g/m² pro Jahr",
   "urchinG": "Wachstum der Seeigelmasse, Anteil pro Jahr",
   "urchinMax": "Grenzwert der Seeigelmasse, g/m²",
   "starved": "Wachstum ohne Nahrung, Anteil",
   "urchinCalm": "Seeigel bei Seeottern, g/m²",
   "mass": "Gewicht eines Seeotters, kg",
   "ration": "Tägliche Nahrung, Anteil am Körpergewicht",
   "diet": "Seeigel in der Nahrung im Gleichgewicht, Anteil",
   "spores": "Ankunft von Sporen, Anteil pro Jahr"
  },
  "checkH": "Vergleich mit veröffentlichten Daten",
  "checkCol": [
   "Vergleichsobjekt",
   "Veröffentlicht",
   "Modell",
   "Hinweis"
  ],
  "checks": [
   [
    "Verlust des Kelpwaldes, Monate",
    "Das Modell wurde auf diesen Wert angepasst"
   ],
   [
    "Rückkehr des Kelpwaldes, Monate",
    "Das Modell wurde auf diesen Wert angepasst"
   ],
   [
    "Von wenigen Seeigeln bis zur Überbeweidung, Jahre",
    "Das Modell wurde auf diesen Wert angepasst"
   ],
   [
    "Seeotter nach zehn Jahren Rückgang, %",
    "Unabhängige Prüfung: stimmt überein"
   ],
   [
    "Verlust des Kelpwaldes auf Adak, Jahre",
    "Unabhängige Prüfung: stimmt nicht überein"
   ]
  ],
  "adak": "Der Kelpwald auf Adak Island ging etwa sieben Jahre nach Beginn des Rückgangs verloren. Im Modell dauert es länger. Wir zeigen diese Abweichung auf, anstatt sie zu verbergen: Die reale Insel hatte lokale Bedingungen, die das Modell nicht kennt.",
  "limH": "Was das Modell nicht leisten kann",
  "lim": [
   "Es ist keine Vorhersage für eine bestimmte Bucht. Stürme, warmes Wasser, Fische und andere Fressfeinde sind nicht berücksichtigt.",
   "Die Schwellenwerte sind Durchschnittswerte über viele Küsten und Seeigelarten hinweg.",
   "Ein Teil der Quellen wurde nur in Zusammenfassung gelesen, nicht im Volltext. Sie sind in der Liste markiert."
  ],
  "srcH": "Quellen",
  "read": {
   "text": "vollständig gelesen",
   "summary": "in Zusammenfassung gelesen"
  }
 },
 "res": {
  "title": "Ergebnisse: fünf Experimente mit einem Kelpwald",
  "description": "Fünf fertige Experimente, berechnet vom Modell: ohne Seeotter, mit Schwertwalen, mit Rückkehr der Seeotter, mit Entfernung der Seeigel. Vergleichen Sie diese mit Ihren eigenen Ergebnissen.",
  "h": "Was die Experimente zeigen",
  "lead": "Fünf fertige Durchläufe desselben Modells mit einer Dauer von jeweils {n} Jahren. Öffnen Sie einen davon im Simulator und ändern Sie ihn.",
  "names": {
   "gone": "Seeotter verschwinden sofort",
   "orca": "Schwertwale fressen ein Viertel der Seeotter pro Jahr",
   "back": "Alle Seeotter kehren zum kahlen Fels zurück",
   "few": "Ein Seeotter pro km² kehrt zum kahlen Fels zurück",
   "cull": "Menschen sammeln Seeigel, keine Seeotter"
  },
  "lost": "Der Kelpwald geht nach {y} Jahren verloren",
  "back": "Der Kelpwald kehrt nach {y} Jahren zurück",
  "end": "Am Ende: {o} Seeotter pro km², {u} g Seeigel pro m², Kelp {k}%",
  "open": "Im Simulator öffnen",
  "mineH": "Meine Ergebnisse",
  "none": "Noch nichts gespeichert. Starten Sie die Simulation und drücken Sie „Ergebnis speichern“.",
  "keep": "Gespeicherte Ergebnisse bleiben nur in diesem Browser.",
  "del": "Löschen",
  "csv": "Tabelle herunterladen",
  "year": "Jahr {y}",
  "sumH": "Was daraus folgt",
  "sum": [
   "Der Verlust kommt spät und schnell: Jahre des Schweigens, dann nur wenige Monate.",
   "Der Rückweg hängt davon ab, wie viele Seeotter zurückkehren.",
   "Das Sammeln von Seeigelern hilft nur, solange es andauert."
  ]
 },
 "pages": {
  "about": [
   "Über BioSphere",
   "BioSphere zeigt, wie eine einzige Art ein ganzes Ökosystem zusammenhält. Sie verändern das Meer, und das Modell berechnet die Folgen.",
   "Das Modell basiert auf veröffentlichten Forschungsarbeiten. Jede Konstante hat eine Quelle oder einen Hinweis, dass wir sie angenommen haben.",
   "Die Unterwasserbilder wurden mit KI erstellt und dienen als Illustrationen. Die Anzahl der Seeotter, Seeigel und Pflanzen in der Szene folgt der Berechnung.",
   "Die Website ist kostenlos und benötigt kein Konto. Sie ist Teil des Disserio-Projekts."
  ],
  "privacy": [
   "Datenschutz",
   "Die Website hat keine Konten und fragt nicht nach Ihrem Namen oder Ihrer E-Mail-Adresse.",
   "Die Berechnung läuft in Ihrem Browser. Gespeicherte Ergebnisse und die gewählte Sprache werden nur auf Ihrem Gerät gespeichert; Sie können diese in den Browsereinstellungen löschen.",
   "Cloudflare stellt die Seiten bereit und sieht technische Daten wie die IP-Adresse. Anhand des Landes hilft es, die Sprache auszuwählen."
  ],
  "contact": [
   "Kontakt",
   "Einen Fehler in den Zahlen oder der Übersetzung gefunden? Schreiben Sie uns, wir werden ihn prüfen und korrigieren.",
   "E-Mail: info@soavtor.org"
  ]
 },
 "nf": [
  "Diese Seite ist weggeschwemmt worden",
  "Diese Seite existiert nicht. Der Kelpwald ist noch an seinem Platz.",
  "Zum Simulator"
 ]
};
