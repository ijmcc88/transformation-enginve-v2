# Transformation Engine v2

Root-static Vercel app for the Fitness Programme.

## Deploy

Upload the contents of this folder to the root of a GitHub repository, then import/deploy that repository in Vercel.

Repository root should contain:

- package.json
- vercel.json
- build.mjs
- index.html
- app.js
- engine.mjs
- styles.css
- manifest.webmanifest
- icon.svg
- sw.js
- test.mjs

## Build

```bash
npm run build
```

The build command runs self-tests and copies static files into `dist/`.

## v2 features

- Plan length selection: 1 to 4 weeks
- Programme/workout/diet template labels in weekly report
- Future-only rescheduling with historical locking
- Workout completion and manual locking
- Diet day completion controls
- Diet status controls: on-plan, flexible/off-plan, protein-protection, travel/social
- Weekly report blocked if an on-plan diet day is incomplete without a variance note
- Warning if more than 2 off-plan/flexible diet days occur in a week
- Tickable shopping list with persistent local state
- Weekly report remains the main export for ChatGPT interpretation
- Improved professional/mobile-first aesthetics

## Notes

Data is stored locally in the browser via localStorage. Desktop and phone data do not sync automatically.
