//<script> // entferne im moodle textblock die ersten beiden "Forward-Slashes (//)" vor dem <script> Tag.


/*******************************************************
* CC-BY-SA bildungssprit | Falk Szyba @medienrocker *
*******************************************************/

/**************************************************
* Moodle Editor Switcher
* ===============================================
*
* BESCHREIBUNG:
* ===============================================
* Dieses Script fügt einen Button "Editor wechseln" in Moodle-Seiten ein.
* Der Button ermöglicht einen schnellen Wechsel zwischen verschiedenen
* Editoren (Standard/Atto/TinyMCE ↔ Plain-Text) ohne manuelles Navigieren
* zu den Einstellungen.
*
* FUNKTIONSWEISE:
* ===============================================
* 1. Button-Erstellung:
*    - Erstellt einen Button, der den aktuellen Editor anzeigt
*    - Zeigt an, zu welchem Editor beim Klick gewechselt wird
*    - Button ist nur im Bearbeitungsmodus sichtbar
*
* 2. Editor-Wechsel:
*    - Klick auf Button öffnet ein Overlay mit Iframe
*    - Lädt die Moodle-Einstellungsseite im Iframe
*    - Wechselt automatisch den Editor:
*      * Standard/Atto/Tiny → Plain-Text
*      * Plain-Text → Standard
*    - Speichert die Änderung automatisch
*    - Lädt die Seite neu, um Änderungen zu übernehmen
*
* 3. Sichtbarkeitssteuerung:
*    - Button wird nur angezeigt, wenn Bearbeitungsmodus aktiv ist
*    - Versteckt sich automatisch, wenn Bearbeitungsmodus deaktiviert wird
*
* BEDIENUNG:
* ===============================================
* - Button klicken: Öffnet Editor-Einstellungen im Overlay
* - ✕ Button: Schließt Overlay ohne Reload
* - "Save & Reload" Button: Schließt Overlay und lädt Seite neu
* - Außerhalb klicken: Schließt Overlay
*
* TECHNISCHE VORAUSSETZUNGEN:
* ===============================================
* - Funktioniert nur, wenn Moodle-Seite auf derselben Domain liegt
*   (Same-Origin-Policy für Iframe-Zugriff)
* - Selektoren müssen an die Moodle-Version angepasst werden
* - Script muss in Moodle-Seiten eingebunden werden
*
* ===============================================
* ANPASSUNG FÜR EIGENES MOODLE:
* ===============================================
*
* 1. MOODLE_IFRAME_URL:
*    const MOODLE_IFRAME_URL = 'https://ihr-moodle.de/user/editor.php';
*    → URL zur Seite mit den persönlichen Editor-Einstellungen
*    → Muss auf derselben Domain wie die Moodle-Seite liegen
*
* 2. EDITOR_SELECT_SELECTOR:
*    const EDITOR_SELECT_SELECTOR = '#id_preference_htmleditor';
*    → CSS-Selektor für das Dropdown zur Editor-Auswahl
*    → Standard für Moodle 3.x und 4.x
*
* 3. SAVE_BUTTON_SELECTOR:
*    const SAVE_BUTTON_SELECTOR = '#id_submitbutton';
*    → CSS-Selektor für den Speichern-Button
*    → Standard für Moodle 3.x und 4.x
*
* 4. EDITMODE_BUTTON_SELECTOR:
*    const EDITMODE_BUTTON_SELECTOR = 'ihre-editmode-button-id';
*    → ID des Edit-Mode-Buttons (Fallback-Funktion)
*    → Nur nötig, wenn automatische Erkennung fehlschlägt
*    → Kann auch leer gelassen werden, wenn nicht benötigt
*
* 5. EDITOR_VALUES:
*    const EDITOR_VALUES = {
*        standard: '',        // Standard-Editor (Moodle-Default)
*        atto: 'atto',       // Atto-Editor
*        tiny: 'tiny',       // TinyMCE-Editor
*        plain: 'textarea'   // Plain-Text-Editor (einfaches Textfeld)
*    };
*    → Werte können je nach Moodle-Version variieren
*
* ===============================================
* CODE-STRUKTUR:
* ===============================================
* Der Code besteht aus zwei IIFE-Blöcken (Immediately Invoked Function Expression):
*
* 1. Editor-Switcher (Zeilen ~48-374):
*    - Button-Erstellung und -Styling
*    - Editor-Erkennung
*    - Overlay und Modal-Verwaltung
*    - Automatischer Editor-Wechsel
*
* 2. Sichtbarkeitssteuerung (Zeilen ~383-437):
*    - Erkennung des Bearbeitungsmodus
*    - Dynamische Anzeige/Verstecken des Buttons
*    - MutationObserver für Änderungen
*
**************************************************/


// ===============================================
// Editor Switcher - Hauptfunktionalität
// ===============================================
(function () {
    'use strict';

    // ===========================================
    // Konfigurationsvariablen
    // ===========================================
    // Diese Variablen müssen an das eigene Moodle angepasst werden
    const MOODLE_IFRAME_URL = 'https://lms.lernen.hamburg/user/editor.php';
    const EDITOR_SELECT_SELECTOR = '#id_preference_htmleditor';
    const SAVE_BUTTON_SELECTOR = '#id_submitbutton';
    const EDITMODE_BUTTON_SELECTOR = '693280e7291e4693280e67a28037-editingswitch'; // Fallback-ID für Edit-Mode-Button
    const EDITOR_VALUES = {
        standard: '',        // Standard-Editor (Moodle-Default)
        atto: 'atto',       // Atto-Editor
        tiny: 'tiny',       // TinyMCE-Editor
        plain: 'textarea'   // Plain-Text-Editor (Einfacher Text)
    };

    // ===========================================
    // Globale Variablen
    // ===========================================
    let overlay = null;
    const toggleButton = document.createElement('button');
    toggleButton.className = 'editor-switcher-btn standard';

    // ===========================================
    // CSS-Styles für den Button
    // ===========================================
    const buttonStyles = `
        .editor-switcher-btn {
            min-height: 80px;
            padding: 10px 15px;
            margin: auto;
            display: block;
            width: 100%;
            max-width: 300px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            font-size: 16px;
            line-height: 1.3;
            text-align: center;
            border: 2px solid transparent;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s ease;
            color: white;
            text-shadow: 0 1px 2px rgba(0,0,0,0.2);
        }

        .editor-switcher-btn:hover {
            border: 2px solid #333;
        }

        .editor-switcher-btn.standard {
            background: linear-gradient(to bottom, #0099ff 0%, #003399 100%);
        }

        .editor-switcher-btn.plain {
            background: linear-gradient(to bottom, #cc66ff 0%, #6600cc 100%);
        }

        .editor-switcher-btn.other {
            background: linear-gradient(to bottom, #0099ff 0%, #003399 100%);
        }
    `;

    // ===========================================
    // Helper-Funktionen
    // ===========================================

    /**
     * Injiziert die CSS-Styles für den Button in den Dokumentenkopf
     */
    function injectStyles() {
        const style = document.createElement('style');
        style.textContent = buttonStyles;
        document.head.appendChild(style);
    }

    /**
     * Erkennt den aktuell eingestellten Editor
     * Lädt die Editor-Einstellungsseite in einem versteckten Iframe
     * und liest den aktuellen Editor-Wert aus
     * 
     * @param {Function} callback - Callback-Funktion, die mit (editorName, editorValue) aufgerufen wird
     */
    function detectCurrentEditor(callback) {
        const tempIframe = document.createElement('iframe');
        tempIframe.style.display = 'none';
        tempIframe.src = MOODLE_IFRAME_URL;

        tempIframe.onload = function () {
            try {
                const iframeDoc = tempIframe.contentDocument || tempIframe.contentWindow.document;
                const editorSelect = iframeDoc.querySelector(EDITOR_SELECT_SELECTOR);

                if (editorSelect) {
                    const currentValue = editorSelect.value;
                    let editorName = 'Standard';

                    // Editor-Namen basierend auf Wert bestimmen
                    if (currentValue === EDITOR_VALUES.plain) editorName = 'Einfacher Text';
                    else if (currentValue === EDITOR_VALUES.atto) editorName = 'Atto';
                    else if (currentValue === EDITOR_VALUES.tiny) editorName = 'TinyMCE';

                    callback(editorName, currentValue);
                } else {
                    // Fallback: Standard-Editor annehmen
                    callback('Standard', '');
                }
            } catch (e) {
                console.error("Editor detection failed:", e);
                callback('Standard', '');
            } finally {
                // Iframe nach Verwendung entfernen
                if (tempIframe.parentNode) {
                    document.body.removeChild(tempIframe);
                }
            }
        };

        document.body.appendChild(tempIframe);
    }

    /**
     * Aktualisiert den Button-Text und die CSS-Klasse basierend auf dem aktuellen Editor
     * 
     * @param {string} editorName - Anzeigename des aktuellen Editors
     * @param {string} editorValue - Wert des aktuellen Editors
     */
    function updateButtonText(editorName, editorValue) {
        const button = document.querySelector('.editor-switcher-btn');
        if (!button) return;

        // Ziel-Editor bestimmen (Wechsel-Logik: Plain ↔ Standard)
        let targetEditorName;
        if (editorValue === EDITOR_VALUES.plain) {
            targetEditorName = 'Standard';
        } else {
            targetEditorName = 'Plain Text';
        }

        // Button-Text aktualisieren
        button.innerHTML = `
            <div style="line-height: 1.2;">
                <div style="font-weight: bold; font-size: 1.1em;">Aktueller Editor:<br>- ${editorName} -</div>
                <div style="font-size: 0.9em; opacity: 0.8;">Klick wechselt zu: → ${targetEditorName}</div>
            </div>
        `;

        // CSS-Klasse basierend auf Editor-Typ aktualisieren
        button.className = 'editor-switcher-btn';
        if (editorValue === EDITOR_VALUES.plain) {
            button.classList.add('plain');
        } else if (editorValue === EDITOR_VALUES.standard || editorValue === '') {
            button.classList.add('standard');
        } else {
            button.classList.add('other');
        }
    }

    // ===========================================
    // Overlay und Modal-Funktionen
    // ===========================================

    /**
     * Schließt das Overlay
     */
    function closeOverlay() {
        if (overlay && overlay.parentNode) {
            document.body.removeChild(overlay);
            overlay = null;
        }
    }

    /**
     * Erstellt das Overlay-Container-Element
     * @returns {HTMLElement} Das erstellte Overlay-Element
     */
    function createOverlay() {
        const overlayElement = document.createElement('div');
        overlayElement.style.position = 'fixed';
        overlayElement.style.top = '0';
        overlayElement.style.left = '0';
        overlayElement.style.width = '100%';
        overlayElement.style.height = '100%';
        overlayElement.style.backgroundColor = 'rgba(0,0,0,0.7)';
        overlayElement.style.zIndex = '9998';
        overlayElement.style.display = 'flex';
        overlayElement.style.flexDirection = 'column';
        overlayElement.style.alignItems = 'center';
        overlayElement.style.justifyContent = 'center';
        return overlayElement;
    }

    /**
     * Erstellt das Modal-Container-Element
     * @returns {HTMLElement} Das erstellte Modal-Element
     */
    function createModal() {
        const modal = document.createElement('div');
        modal.style.backgroundColor = 'white';
        modal.style.borderRadius = '8px';
        modal.style.boxShadow = '0 0 20px rgba(0,0,0,0.5)';
        modal.style.width = '80%';
        modal.style.maxWidth = '1000px';
        modal.style.height = '80%';
        modal.style.maxHeight = '800px';
        modal.style.display = 'flex';
        modal.style.flexDirection = 'column';
        modal.style.overflow = 'hidden';
        modal.style.position = 'relative';
        return modal;
    }

    /**
     * Erstellt den Modal-Header mit Titel und Buttons
     * @param {HTMLElement} modal - Das Modal-Element, zu dem der Header hinzugefügt wird
     * @returns {Object} Objekt mit header, closeButton und reloadButton
     */
    function createModalHeader(modal) {
        const header = document.createElement('div');
        header.style.padding = '15px';
        header.style.borderBottom = '1px solid #e0e0e0';
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.backgroundColor = '#f5f5f5';

        const title = document.createElement('h3');
        title.textContent = 'Editor Settings';
        title.style.margin = '0';
        title.style.padding = '0';

        const closeButton = document.createElement('button');
        closeButton.textContent = '✕';
        closeButton.className = 'btn btn-danger';
        closeButton.style.borderRadius = '50%';
        closeButton.style.width = '40px';
        closeButton.style.height = '40px';
        closeButton.style.display = 'flex';
        closeButton.style.alignItems = 'center';
        closeButton.style.justifyContent = 'center';
        closeButton.style.fontSize = '18px';
        closeButton.style.cursor = 'pointer';
        closeButton.title = 'Schließen ohne Speichern';

        const reloadButton = document.createElement('button');
        reloadButton.textContent = 'Save & Reload';
        reloadButton.className = 'btn btn-success';
        reloadButton.style.borderRadius = '50px';
        reloadButton.title = 'Fenster schließen und Seite neu laden, um die Änderungen zu speichern';

        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.alignItems = 'center';
        buttonContainer.style.gap = '10px';
        buttonContainer.appendChild(reloadButton);
        buttonContainer.appendChild(closeButton);

        header.appendChild(title);
        header.appendChild(buttonContainer);

        return { header, closeButton, reloadButton };
    }

    /**
     * Erstellt das Iframe und konfiguriert den automatischen Editor-Wechsel
     * @param {HTMLElement} modal - Das Modal-Element
     * @param {HTMLElement} iframeContainer - Der Container für das Iframe
     * @returns {HTMLElement} Das erstellte Iframe-Element
     */
    function createIframeWithAutoSwitch(modal, iframeContainer) {
        const iframe = document.createElement('iframe');
        iframe.src = MOODLE_IFRAME_URL;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';

        // Wenn Iframe geladen ist, Editor automatisch wechseln
        iframe.onload = function () {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                const editorSelect = iframeDoc.querySelector(EDITOR_SELECT_SELECTOR);

                if (editorSelect) {
                    const currentEditor = editorSelect.value;

                    // Editor-Wechsel-Logik: Standard/Atto/Tiny → Plain, Plain → Standard
                    if (
                        currentEditor === EDITOR_VALUES.standard ||
                        currentEditor === EDITOR_VALUES.atto ||
                        currentEditor === EDITOR_VALUES.tiny
                    ) {
                        editorSelect.value = EDITOR_VALUES.plain;
                    } else {
                        editorSelect.value = EDITOR_VALUES.standard;
                    }

                    // Change-Event auslösen, damit Moodle die Änderung registriert
                    const event = new Event('change');
                    editorSelect.dispatchEvent(event);

                    // Speichern-Button klicken
                    const saveButton = iframeDoc.querySelector(SAVE_BUTTON_SELECTOR);
                    if (saveButton) {
                        saveButton.click();
                    }

                    // Overlay schließen und Seite neu laden nach kurzer Verzögerung
                    setTimeout(() => {
                        closeOverlay();
                        window.location.reload();
                    }, 1000);

                    // Button nach erfolgreichem Wechsel aktualisieren
                    setTimeout(() => {
                        detectCurrentEditor(updateButtonText);
                    }, 2000);
                }

                // Info-Nachricht im Iframe anzeigen
                const infoMessage = document.createElement('div');
                infoMessage.innerHTML = '<div style="background-color: #d1ecf1; color: #0c5460; padding: 10px; margin: 10px; border-radius: 5px; text-align: center;">' +
                    '<strong>Automatische Umschaltung:</strong> ' +
                    'Der Editor wird automatisch gewechselt und die Seite neu geladen.' +
                    '</div>';
                iframeDoc.body.insertBefore(infoMessage, iframeDoc.body.firstChild);
            } catch (e) {
                console.error("Could not modify iframe content:", e);

                // Fehlermeldung im Modal anzeigen
                const errorMessage = document.createElement('div');
                errorMessage.innerHTML = '<div style="background-color: #f8d7da; color: #721c24; padding: 10px; margin: 10px; border-radius: 5px; text-align: center;">' +
                    '<strong>Fehler:</strong> ' +
                    'Der Editor konnte nicht automatisch gewechselt werden. Bitte versuchen Sie es manuell.' +
                    '</div>';
                modal.insertBefore(errorMessage, iframeContainer);
            }
        };

        return iframe;
    }

    /**
     * Fügt Event-Listener für das Overlay hinzu
     * @param {HTMLElement} overlayElement - Das Overlay-Element
     * @param {HTMLElement} closeButton - Der Schließen-Button
     * @param {HTMLElement} reloadButton - Der Reload-Button
     */
    function attachOverlayEventListeners(overlayElement, closeButton, reloadButton) {
        // Schließen-Button: Overlay schließen ohne Reload
        closeButton.addEventListener('click', function () {
            closeOverlay();
        });

        // Reload-Button: Overlay schließen und Seite neu laden
        reloadButton.addEventListener('click', function () {
            closeOverlay();
            window.location.reload();
        });

        // Klick außerhalb des Modals: Overlay schließen
        overlayElement.addEventListener('click', function (e) {
            if (e.target === overlayElement) {
                closeOverlay();
            }
        });
    }

    /**
     * Öffnet das Overlay mit Editor-Einstellungen
     */
    function openEditorSettings() {
        // Wenn Overlay bereits offen ist, schließen
        if (overlay && overlay.parentNode) {
            closeOverlay();
            return;
        }

        // Overlay und Modal erstellen
        overlay = createOverlay();
        const modal = createModal();
        const { header, closeButton, reloadButton } = createModalHeader(modal);

        // Iframe-Container erstellen
        const iframeContainer = document.createElement('div');
        iframeContainer.style.flex = '1';
        iframeContainer.style.overflow = 'hidden';

        // Iframe mit automatischem Editor-Wechsel erstellen
        const iframe = createIframeWithAutoSwitch(modal, iframeContainer);
        iframeContainer.appendChild(iframe);

        // Modal zusammenbauen
        modal.appendChild(header);
        modal.appendChild(iframeContainer);
        overlay.appendChild(modal);

        // Event-Listener hinzufügen
        attachOverlayEventListeners(overlay, closeButton, reloadButton);

        // Overlay zur Seite hinzufügen
        document.body.appendChild(overlay);
    }

    // ===========================================
    // Initialisierung
    // ===========================================
    injectStyles();
    detectCurrentEditor(updateButtonText);
    toggleButton.addEventListener('click', openEditorSettings);

    // Button zum Dokument hinzufügen
    document.currentScript.parentNode.insertBefore(toggleButton, document.currentScript.nextSibling);
})();


// ===============================================
// Sichtbarkeitssteuerung - Edit-Mode-Erkennung
// ===============================================
/**
 * Dieser Block steuert die Sichtbarkeit des Editor-Switcher-Buttons.
 * Der Button wird nur angezeigt, wenn der Bearbeitungsmodus in Moodle aktiv ist.
 * 
 * Funktionsweise:
 * - Sucht nach dem Edit-Mode-Toggle (Checkbox)
 * - Zeigt Button nur an, wenn Bearbeitungsmodus aktiv ist
 * - Versteckt Button, wenn Bearbeitungsmodus deaktiviert ist
 * - Überwacht Änderungen mit MutationObserver und Event-Listenern
 */
(function () {
    'use strict';

    // ===========================================
    // Konfiguration
    // ===========================================
    // Diese Variable wird aus dem ersten IIFE-Block übernommen
    // Falls die automatische Erkennung fehlschlägt, wird diese ID verwendet
    const EDITMODE_BUTTON_SELECTOR = '693280e7291e4693280e67a28037-editingswitch';

    // ===========================================
    // Helper-Funktionen
    // ===========================================

    /**
     * Findet den Edit-Mode-Toggle (Checkbox) auf der Seite
     * Sucht zuerst in einem Formular mit editmode.php, dann nach spezifischen Checkbox-Attributen
     * 
     * @returns {HTMLElement|null} Das gefundene Toggle-Element oder null
     */
    function findEditModeToggle() {
        // Suche nach Formular mit editmode.php
        const editForm = document.querySelector('form[action*="editmode.php"]');
        if (editForm) {
            return editForm.querySelector('input[type="checkbox"][name*="setmode"], input[type="checkbox"][id*="editingswitch"]');
        }
        return null;
    }

    /**
     * Aktualisiert die Sichtbarkeit des Editor-Switcher-Buttons
     * basierend auf dem Status des Bearbeitungsmodus
     */
    function updateButtonVisibility() {
        const toggle = findEditModeToggle();
        const button = document.querySelector('.editor-switcher-btn');

        if (button) {
            // Wenn kein Edit-Mode-Toggle gefunden wurde → Button verstecken (keine Bearbeitungsrechte)
            if (!toggle) {
                // Fallback: Versuche über spezifische ID zu finden
                const toggleById = document.getElementById(EDITMODE_BUTTON_SELECTOR);
                if (toggleById) {
                    button.style.display = toggleById.checked ? 'block' : 'none';
                } else {
                    button.style.display = 'none';
                }
                return;
            }

            // Sichtbarkeit basierend auf Checked-Status des Toggles
            button.style.display = toggle.checked ? 'block' : 'none';
        }
    }

    // ===========================================
    // Initialisierung und Überwachung
    // ===========================================

    // Initiale Prüfung nach kurzer Verzögerung (wenn DOM vollständig geladen ist)
    setTimeout(updateButtonVisibility, 500);

    // MutationObserver: Überwacht Änderungen an Checkbox-Attributen
    const observer = new MutationObserver(updateButtonVisibility);
    observer.observe(document.body, {
        attributes: true,      // Überwache Attribut-Änderungen
        subtree: true,         // Überwache auch Kind-Elemente
        attributeFilter: ['checked']  // Nur 'checked'-Attribut überwachen
    });

    // Event-Listener: Reagiert auf Checkbox-Änderungen
    document.addEventListener('change', function (e) {
        if (e.target.matches('input[type="checkbox"][id*="editingswitch"]')) {
            updateButtonVisibility();
        }
    });
})();




// ***************************************
// Visibility Control based on Edit Mode
// ***************************************

(function () {
    // Funktion zum Finden des Edit-Mode-Toggles
    function findEditModeToggle() {
        const editForm = document.querySelector('form[action*="editmode.php"]');
        if (editForm) {
            return editForm.querySelector('input[type="checkbox"][name*="setmode"], input[type="checkbox"][id*="editingswitch"]');
        }
        return null;
    }

    // Funktion zur Button-Sichtbarkeit
    function updateButtonVisibility() {
        const toggle = findEditModeToggle();
        const button = document.querySelector('.editor-switcher-btn');

        if (button) {
            // Wenn kein Edit-Mode-Toggle existiert → Button verstecken (keine Rechte)
            if (!toggle) {
                button.style.display = 'none';
                return;
            }

            // Wenn Toggle existiert → Sichtbarkeit nach Checked-Status
            button.style.display = toggle.checked ? 'block' : 'none';
        }

        // Fallback: Suche über spezifische ID (auskommentiert)
        if (!toggle) {
            const toggleById = document.getElementById('EDITMODE_BUTTON_SELECTOR');
            if (toggleById && button) {
                button.style.display = toggleById.checked ? 'block' : 'none';
            } else if (!toggleById && button) {
                button.style.display = 'none';
            }
        }
    }

    // Initial Check
    setTimeout(updateButtonVisibility, 500);

    // MutationObserver für dynamische Änderungen
    const observer = new MutationObserver(updateButtonVisibility);
    observer.observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ['checked']
    });

    // Event Listener auf Checkbox-Änderungen
    document.addEventListener('change', function (e) {
        if (e.target.matches('input[type="checkbox"][id*="editingswitch"]')) {
            updateButtonVisibility();
        }
    });
})();

// entferne im moodle textblock die  beiden "Forward-Slashes (//)" in der Zeile drunter, vor dem </script> Tag.
// </script> 
