# JB's Power Washing, LLC

React + Vite frontend for the JB's Power Washing business platform.

## Requirements

- Node.js 22.12+ recommended
- npm 10+

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Current implementation status

The project foundation includes application routing, separate public/customer/dashboard layouts, route placeholders, light/dark theme handling, notification primitives, global error handling, reusable feedback states, and the initial design tokens.

Authentication, authorization enforcement, customer workflows, business operations, payments, notifications to external channels, and persistent data are not connected to a backend yet. Frontend route guards and permission helpers are scaffolding only and must not be treated as production security controls.

## Source archive

Run `./scripts/make-source-zip.ps1` from PowerShell to create a source-only ZIP. Generated dependencies, build output, Git metadata, local environment files, and archives are excluded.
