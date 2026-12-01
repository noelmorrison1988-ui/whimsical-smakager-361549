# NM Edge — learning upgrade with quizzes

Open `/learn.html` after deploying to the existing Netlify project. The original `/index.html` video app includes a prominent link to the new learning area.

## What is included

- 8 starter lessons, 24 idea cards and 24 quiz questions with explanations.
- Quiz retries, saved scores and answer review; original question snapshots are retained.
- Topic discovery, personalised feed, learning paths, reading goals and progress history.
- Read/listen modes, device voices, speed selection and audio queue controls.
- Private ideas, notes, saved collections, search, backup/import and offline lessons.
- Client-side book-page OCR, with review before saving.
- Netlify-backed accounts, secure sessions, password recovery codes and learning sync.
- Opt-in community publishing, profiles, following, shared collections and reporting.
- Existing YouTube feed, TV controls, saved videos and 48-hour current-news feed.

## Deploy this source

1. Extract the ZIP and upload its contents into the existing GitHub repository, replacing matching files. Keep `netlify/functions/youtube.js` and the existing Netlify `YOUTUBE_API_KEY` environment variable.
2. Netlify reads `netlify.toml`, installs the locked dependencies, runs `npm run build`, publishes `public/` and bundles the functions. Use Node 22 or newer. The build needs normal npm registry access.
3. Open your existing app's `/learn.html` and verify account registration, sync, community posting and the existing video feed on the real hosting account.
4. On account creation, keep the displayed recovery code in a password manager. It is not included in learning backups.

The backend does not need an OpenAI key, Supabase project or new YouTube key. It relies on Netlify's built-in Blobs environment and the existing YouTube API configuration. Hosting/storage usage follows the owner's Netlify plan.

## Honest release status

The learning interface and core flows have been browser-tested locally, and 14 backend/data tests pass. Netlify account/storage integration and real camera OCR must be checked on the deployed hosting account. Local tests do not establish the availability of those external services.

This is a functional first release, not a reproduced commercial catalogue. Growing beyond the starter library requires original/licensed content, editorial work and further device testing. See `docs/LEARNING-UPGRADE.md` for the feature and verification details, including moderation and browser-audio limits.

## Local checks

```
npm ci
npm run check
npm test
npm run build
```

Serve `public/` for the learning interface. Static preview alone does not run Netlify account functions. Offline downloads exclude streamed videos, community responses and first-time OCR language data.
