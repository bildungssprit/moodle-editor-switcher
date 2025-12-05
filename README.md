# 🔄 Moodle Editor-Switcher

Schneller Wechsel zwischen Moodle-Editoren per Button-Klick – ohne Umweg über die Einstellungen.

![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC%20BY--SA%204.0-lightgrey.svg)
![Moodle](https://img.shields.io/badge/Moodle-3.x%20%7C%204.x-orange)

---

## 🎯 **Wofür ist das?**

Du möchtest in Moodle eigenen HTML- oder JavaScript-Code einfügen (z.B. ein KI-generiertes Lernspiel)?  
**Problem:** TinyMCE und Atto löschen beim Speichern strikt JavaScript-Code und viele HTML-Tags.

**Lösung:** Mit diesem Script wechselst du per Klick zwischen:
- **Standard/TinyMCE/Atto** → Code wird gefiltert ❌
- **Plain-Text (Einfacher Text)** → Code bleibt unverändert ✅

---

## ✨ **Features**

- ✅ **Ein-Klick-Wechsel** zwischen Editoren
- ✅ **Nur für Trainer sichtbar** (im Bearbeitungsmodus)
- ✅ **Automatische Anzeige** des aktuellen Editors
- ✅ **Keine Admin-Rechte** nötig (läuft auf Kursebene)
- ✅ **Responsive Design** mit modernem UI

---

## 📥 **Installation**

### **1. Code herunterladen**
Lade die Datei [`editor-switcher.js`](editor-switcher.js) herunter.

### **2. Moodle-URL anpassen**
Öffne die Datei und ändere **Zeile 116**:
```javascript
const MOODLE_IFRAME_URL = 'https://DEINE-MOODLE-URL.de/user/editor.php';
```

Ersetze `DEINE-MOODLE-URL.de` durch deine Moodle-Instanz.

### **3. In Moodle einfügen**
1. Aktiviere den **Bearbeitungsmodus** in deinem Kurs
2. Füge einen **Textblock** in der Seitenleiste hinzu
3. Stelle sicher, dass **"HTML-Format"** ausgewählt ist (Dropdown unter dem Editor)
4. Füge den **kompletten Code** (inkl. `<script>`-Tags) ein
5. Speichern ✅

---

## 🎬 **Video-Tutorial**

📺 **[Screencast auf YouTube ansehen](#)** *(Link zum Tutorial-Video)*

---

## ⚙️ **Erweiterte Anpassungen**

Du kannst im Code folgende Parameter anpassen:

| Parameter | Zeile | Beschreibung |
|-----------|-------|--------------|
| `MOODLE_IFRAME_URL` | 116 | URL zu `/user/editor.php` |
| `EDITOR_VALUES` | 120-125 | Editor-IDs (je nach Moodle-Version) |
| Button-Farben | 137-172 | CSS-Gradient anpassen |

Alle Parameter sind im Code ausführlich kommentiert.

---

## 🔧 **Technische Voraussetzungen**

- **Moodle 3.x oder 4.x** (getestet)
- **Trainer-Rechte** im Kurs
- **Same-Origin-Policy** (Script muss auf gleicher Domain laufen)
- **HTML-Format** für Textblöcke aktiviert

---

## 📋 **Wichtiger Hinweis**

⚠️ **Stelle sicher, dass das Format-Dropdown unter dem Textfeld auf "HTML-Format" steht!**  
Nur so erlaubt Moodle die Ausführung von JavaScript.

---

## 🛡️ **Sicherheit & Best Practices**

- ⚠️ **Mache immer eine Sicherungskopie** deines Kurses vor Änderungen
- 🔒 **Prüfe eingebetteten Code** aus externen Quellen (auch KI-generiert)
- 📝 **Teste in einem Testkurs** bevor du es produktiv einsetzt

---

## 🤝 **Beitragen**

Verbesserungsvorschläge? Issues oder Pull Requests sind willkommen!

1. Fork das Repository
2. Erstelle einen Feature-Branch (`git checkout -b feature/AmazingFeature`)
3. Commit deine Änderungen (`git commit -m 'Add some AmazingFeature'`)
4. Push zum Branch (`git push origin feature/AmazingFeature`)
5. Öffne einen Pull Request

---

## 📜 **Lizenz**

Dieses Projekt steht unter der **CC BY-SA 4.0 Lizenz** (Creative Commons Attribution-ShareAlike 4.0 International).

👤 **Autor:** Falk Szyba ([@medienrocker](https://github.com/medienrocker)) | [bildungssprit](https://bildungssprit.de)

---

## 🐛 **Bekannte Probleme & FAQ**

<details>
<summary><strong>Button wird nicht angezeigt</strong></summary>

- Prüfe, ob der Bearbeitungsmodus aktiviert ist
- Prüfe, ob "HTML-Format" ausgewählt ist
- Überprüfe die Browser-Konsole auf Fehler (F12)
</details>

<details>
<summary><strong>Editor wechselt nicht automatisch</strong></summary>

- Prüfe die URL in Zeile 116 (muss auf deine Moodle-Instanz zeigen)
- Prüfe, ob die Selektoren zu deiner Moodle-Version passen (Zeile 117-119)
</details>

<details>
<summary><strong>Code wird beim Speichern gelöscht</strong></summary>

- Stelle sicher, dass "HTML-Format" aktiv ist
- Wechsle zum Plain-Text-Editor VOR dem Einfügen
</details>

---

## 💡 **Credits**

Entwickelt für die **Bildungscommunity** – weil Moodle manchmal ein bisschen Hilfe braucht. 😉

**Gefällt dir das Tool?** ⭐ **Star das Repo!**
```
