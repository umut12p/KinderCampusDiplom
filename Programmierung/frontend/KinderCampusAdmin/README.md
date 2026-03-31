# KinderCampus Admin

Admin-Panel für die KinderCampus Informations-App.

## Features

- **Dashboard**: Übersicht über News, Events, Benutzer und Kategorien
- **News-Verwaltung**: Erstellen, Bearbeiten und Löschen von News-Beiträgen
- **Event-Verwaltung**: Erstellen, Bearbeiten und Löschen von Events
- **Speiseplan**: Hochladen und Verwalten von Wochenplänen
- **Kategorien**: Verwaltung von Kategorien für Inhalte
- **Benutzer**: Anzeige aller Benutzer und Admin-Rechte-Verwaltung
- **Dark Mode**: Unterstützung für helles und dunkles Design

## Installation

```bash
# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npm start
```

## Technologien

- React Native mit Expo
- Expo Router (File-based Routing)
- TypeScript
- Supabase (Backend & Auth)

## Projektstruktur

```
KinderCampusAdmin/
├── app/                    # Screens und Navigation
│   ├── (tabs)/            # Tab-Navigation (Dashboard, News, Events, Mehr)
│   ├── auth/              # Login-Screen
│   ├── news/              # News CRUD
│   ├── events/            # Events CRUD
│   ├── meals/             # Speiseplan-Verwaltung
│   ├── categories/        # Kategorien-Verwaltung
│   ├── users/             # Benutzer-Verwaltung
│   └── settings/          # Einstellungen
├── components/            # Wiederverwendbare Komponenten
├── constants/             # Farben und Konstanten
├── context/               # React Context (Auth, Settings)
├── hooks/                 # Custom Hooks für Daten
├── lib/                   # Supabase Client
└── types/                 # TypeScript Types
```

## Anmeldung

Die App erfordert Admin-Rechte. Ein Benutzer muss in der `profiles`-Tabelle das Feld `is_admin` auf `true` gesetzt haben, um auf alle Funktionen zugreifen zu können.
