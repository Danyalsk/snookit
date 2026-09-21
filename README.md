# Snook.it

Snook.it is an Expo application for managing snooker and pool tables, live sessions, waitlists, bookings, and session history.

## Development

```bash
npm install
npm start
```

Platform shortcuts are available through `npm run android`, `npm run ios`, and `npm run web`.

Before committing, run the full static check:

```bash
npm run check
```

## Project structure

- `app/` contains the Expo Router screens and navigation layouts.
- `components/` contains table visuals and cross-platform UI adapters.
- `store/` owns application state and domain mutations.
- `types/` contains shared domain models.
- `utils/` contains reusable session and billing logic.

Native builds are configured in `app.json` and `eas.json`.
