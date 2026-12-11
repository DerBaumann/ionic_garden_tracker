# Garten-Tracker

Diese App sollte als ein kleines Logbuch für den eigenen Garten dienen!

Ich habe selbst einen Garten, aber hatte immer wieder Probleme, an das Giessen meiner
Pflanzen zu denken oder meine Pflanzen auseinander zu halten.

Das Ziel ist es, eine App zu entwickeln, welche mir bei der Behebung dieser Probleme
dient. In dieser App sollte ich in der Lage sein, jede Pflanze in meinem Garten
zu erfassen.

Dies soll sie tun, indem sie mich, durch Push-Benachrichtigungen, daran erinnert,
meine Pflanzen zu versorgen oder mir erlaubt, meine Pflanzen mit Bildern zu versehen.

Dazu soll alles auch offline zugänglich sein, damit ich auch ohne Internet auf
mein Logbuch zugreifen kann.

## Features

### Muss

- Übersicht an Pflanzen
- Bilder von Pflanzen
- Trackt wann zuletzt gegossen und (in Zukunft) gedüngt (falls erforderlich,
  trackt auch Art von Dünger)
  - Schickt Benachrichtigung, wenn diese wieder fällig sind.
- Speichert diese Lokal (cache)

### Potenzielle Erweiterungen

- Gruppierung in Beete
- Dünger
- Dokumentation von wilden Pflanzen (und Pilzen), welche in Beeten wachsen
- Mehrere Bilder

## Screens

- Liste
- Details
- Neue Pflanze
- Einstellungen

## Geräteschnittstellen

- Kamera: Für Bilder
- Benachrichtigungen: Für Errinerungen
- Offline Speicher: Cache
- Network: Kontrolle, ob Internet vorhanden ist

## ERM

```aml
plants
  id serial pk
  name varchar(255)
  description text nullable
  image text
  watering_interval_days int
  last_watered timestamp nullable
  weeks_until_harvest int nullable
  seeding_time date=`now()` # alter kann daraus berechnet werden
  health int=`10` # 0 - 10
  growth_state growth_state(seed, seedling, vegetative, flowering, fruiting, mature)=`'seed'`
  created_at timestamp=`now()`
  updated_at timestamp=`now()`
```

![Erm](./docs/assets/Erm.png)

## Skizzen

![Tabs](./docs/assets/Tabs.png)

![Liste](./docs/assets/Liste.png)

![Details](./docs/assets/Details.png)

![Neue_Pflanze](./docs/assets/Neue_Pflanze.png)

![Einstellungen](./docs/assets/Einstellungen.png)

## User Stories

- Als Nutzer möchte ich eine Übersicht, all meiner Pflanzen, damit ich weiss,
  welche Pflanzen ich in der App registriert habe.
- Als Nutzer möchte ich, dass meine Pflanzen mit Bilder versehen werden, damit
  ich diese einfacher finden kann.
- Als verpeilter Nutzer möchte ich speichern, wie oft ich meine Pflanzen giessen
  muss und wie oft, damit ich immer den Überblick behalte, welche noch Wasser benötigen
- Als vergesslicher Nutzer möchte ich, dass mich die App per Notification errinert,
  wenn eine Pflanze gegossen werden muss, damit ich nicht vergesse, meine Pflanzen
  zu giessen
- Als Nutzer möchte ich, dass die App meine Daten offline speichert, damit ich immer
  Zugang zu meiner Garten-Datenbank habe.

## Tasks

- [x] Set up Tabs
- [x] Supabase
  - [x] Create Project
  - [x] Create Table
  - [x] Connect App to Supabase
- [ ] Screens
  - [x] List
  - [x] Details
  - [x] New
  - [x] Edit
  - [ ] Settings
    - [ ] Benachrichtigungs Toggle
    - [x] Appname & Author
- [x] Services
  - [x] PlantService
  - [x] PlantCache
  - [x] WateringReminder
  - [x] Supabase
  - [x] Theme
- [x] Components
  - [x] PlantCard
  - [x] HealthBar
  - [x] PlantForm
    - [x] Bei Edit "Pflanze existiert" Checkbox entfernen
  - [x] DatePickerButton
- Device APIs
  - [x] Camera
  - [x] Notifications
  - [ ] Offline Storage
    - [ ] Bild Cache.
    - [ ] Bei Neuverbindung Bilder neu laden
    - [ ] Bei Formular Warnung anzeigen, dass die App offline ist.
- [x] Styling
- [x] Splash Screen
- [x] Dark theme
- [x] Android integration

## Fazit

Die Entwicklung dieser App war durchaus sehr stressig! Ich musste immer wieder
auf KI zurückgreifen, um überhaupt im zeitlichen Rahmen zu bleiben.
Trotzdem bin ich recht zufrieden mit dem Resultat!

Ich denke, dass dieses Thema eins sein wird, mit dem ich mich auch in Zukunft etwas
tiefer reinlesen werde, wobei ich hierfür wahrscheinlich eher auf Flutter
(mir vertrauter) oder Kotlin Multiplatform (native Android Entwicklung + Cross Platform)
zurückgreifen werde, ausser es kommt irgendwann ein ähnliches Framework für
Rust raus.
