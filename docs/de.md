# JUDO i-soft

Überwachen Sie Ihre JUDO i-soft Enthärtungsanlage in Gladys: Salzstand, verbleibende Salztage, Wasserzähler und Regenerationszyklen. Die Daten stammen aus der JUDO-Cloud (myjudo.eu); die Anlage muss mit Ihrem JUDO-Konto verbunden sein.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **JUDO i-soft** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Reiter **Konfiguration** und tragen Sie ein:

- **JUDO-Konto** und **Passwort**: das Konto der JUDO-App. Das Passwort wird als Geheimnis gespeichert.
- **Salzwarnung (Tage)**: Der Auslöser „Salz wird knapp“ greift unter dieser Anzahl Tage (Standard 14).
- **Aktualisierungsintervall (s)**: wie oft die Cloud gelesen wird (Standard 300, mindestens 60).

Mit **Verbindung testen** prüfen Sie das Konto. Öffnen Sie danach den Reiter Erkennung und fügen Sie Ihre Anlage(n) hinzu.

## Geräte

Jede Anlage liefert: Salzstand (%), Salzreichweite (Tage), Wasserzähler (m³), Regeneration läuft (ja/nein) und Anzahl der Regenerationen. Alle Werte sind schreibgeschützt.

## Szenen und Dashboards

- Auslöser: **Regeneration gestartet** und **Salz wird knapp** (mit Anlage und verbleibenden Tagen als Variablen).
- Aktion: **Enthärtungsanlagen aktualisieren** liest die Cloud sofort und liefert die Zahl der gelesenen Anlagen.
- Widget **Enthärtungsanlage**: Live-Werte je Anlage, Regenerationsstatus und eine Schaltfläche zum Aktualisieren.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-judo-i-soft/issues).
