// German. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Anleitung",
 "faq": "FAQ",
 "tools": {
  "palette": {
   "p": [
    "Wähle eine Basisfarbe und ein Schema oder drücke auf den Button für eine Zufallsauswahl. Sperre deine Lieblingsfarben durch Kopieren: Die URL speichert die Palette, sodass du den Link einfach an Kollegen senden kannst.",
    "Beginne mit einer Hauptfarbe, füge ein ruhiges Neutral hinzu und reserviere die hellste Nuance für Buttons und Akzente. Eine gängige Proportion ist 60 % Hintergrund, 30 % Sekundärfarbe und 10 % Akzent."
   ],
   "q": [
    [
     "Wie viele Farben braucht eine Website?",
     "Meistens eine Hauptfarbe, eine Akzentfarbe, zwei oder drei Neutraltöne sowie separate Farben für Erfolg und Fehler. Der Rest sind hellere oder dunklere Abstufungen derselben Farben."
    ],
    [
     "Was ist der Unterschied zwischen den Schemata?",
     "Komplementärfarben stehen sich gegenüber und kontrastieren stark. Analoge Farben sind Nachbarn und wirken ruhig. Eine Triade besteht aus drei Farben im gleichen Abstand: lebendig, benötigt aber eine Hauptfarbe."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Lege die Textfarbe und den Hintergrund fest: Das Verhältnis ändert sich sofort von 1:1 (unsichtbar) bis 21:1 (Schwarz auf Weiß). Die Vorschau zeigt großen und normalen Text.",
    "WCAG empfiehlt mindestens 4,5:1 für normalen Text und 3:1 für großen Text sowie für Icons und Button-Rahmen. Der strenge AAA-Standard erfordert 7:1."
   ],
   "q": [
    [
     "Was gilt als großer Text?",
     "Ab 24 Pixeln oder etwa ab 19 Pixeln, wenn er fett gedruckt ist."
    ],
    [
     "Die Farbe gehört zur Marke, besteht aber den Kontrasttest nicht. Was kann ich tun?",
     "Nutze sie für große Überschriften und Dekoration und wähle für den Text eine dunklere oder hellere Stufe derselben Farbe. Oft reicht es, die Helligkeit um 10 % zu verändern."
    ]
   ]
  },
  "converter": {
   "p": [
    "Gib eine Farbe in beliebiger Form ein: HEX, rgb(), hsl(), oklch() oder als CSS-Name. Alle anderen Notationen erscheinen darunter, jeweils mit einem Kopier-Button.",
    "HEX und RGB beschreiben das Licht auf einem Bildschirm. HSL ist praktisch, wenn man „dieselbe Farbe, nur heller“ möchte. OKLCH macht das gleichmäßiger: Zwei Farben mit der gleichen Helligkeit wirken auch wirklich gleich hell."
   ],
   "q": [
    [
     "Warum weicht die Druckfarbe ab?",
     "Ein Bildschirm leuchtet, Farbe reflektiert nur. Die CMYK-Werte hier sind eine einfache Berechnung ohne Druckprofil; frage in der Druckerei nach deren Profil und einem Proof."
    ],
    [
     "Kann ich OKLCH jetzt in CSS verwenden?",
     "Ja, alle aktuellen Browser unterstützen es. Für sehr alte Browser setze eine HEX-Zeile darüber."
    ]
   ]
  },
  "picker": {
   "p": [
    "Ziehe ein Foto oder einen Screenshot hinein. Wir finden die Hauptfarben; ein Klick auf das Bild wählt die Farbe genau an diesem Punkt aus.",
    "Das Bild bleibt in deinem Browser: Es wird nichts hochgeladen, daher sind Arbeitsdateien hier sicher."
   ],
   "q": [
    [
     "Warum ist der gewählte Farbton nicht der, den ich sehe?",
     "Fotos haben Rauschen und Lichtvariationen: Benachbarte Pixel unterscheiden sich. Klicke mehrmals in die Nähe oder nutze eine Farbe aus der gefundenen Palette, da diese bereits gemittelt ist."
    ],
    [
     "Welche Formate sind möglich?",
     "JPEG, PNG, WebP, GIF und alles andere, was Ihr Browser öffnen kann."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Wählen Sie zwei oder drei Farben und einen Winkel, dann kopieren Sie das fertige CSS.",
    "Vergleichen Sie die beiden Modi. In sRGB treffen sich Blau und Gelb in einem Grauton; in OKLCH verläuft der Übergang über lebendige Farben und behält die Helligkeit bei."
   ],
   "q": [
    [
     "Wie vermeide ich sichtbare Streifen?",
     "Wählen Sie Farben, die nicht zu nah beieinander liegen, fügen Sie eine dritte Farbe in der Mitte oder etwas Rauschen hinzu."
    ],
    [
     "Ist der Text auf einem Farbverlauf lesbar?",
     "Prüfen Sie den Kontrast an den hellsten und dunkelsten Enden. Wenn einer nicht ausreicht, legen Sie eine halbtransparente Ebene unter den Text."
    ]
   ]
  }
 }
};
