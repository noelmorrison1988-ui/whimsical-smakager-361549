# EDGE by NM learning upgrade

The original video player now links to `/learn.html`. The learning area adds topic discovery, reading cards, original book notes, device speech, guided paths, personal ideas, private reflections, collections, offline downloads, OCR book notes, quizzes and learning history. It links back to the original saved-video and 48-hour-news feeds. Existing video bookmarks are bridged into learning-account sync.

## Content and quizzes

The initial catalogue contains 117 lessons, 351 original idea cards and 351 multiple-choice questions. Every question includes an explanation. Attempts preserve the question snapshot, answers, score and timestamp; users can review or retry them. Two lessons are original reading notes on public-domain works with links to the source. This repository contains no extracted Deepstash catalogue, artwork, private API or code.

Adding curated lessons requires editing `assets/content.json` with unique lesson/idea IDs and a quiz. `npm test` validates all bundled questions. A large ongoing catalogue, editorial workflow, licensed modern-book coverage and automatic AI summarisation remain future content work; they are not represented by fake content counts or generated community activity.

## Accounts and cloud features

`netlify/functions/edge.mjs` uses Netlify Blobs via a tested, independently injectable handler in `server/edge-core.mjs`. Netlify provisions its runtime context on deployment; no new vendor API key is embedded in the browser. Existing `YOUTUBE_API_KEY` is unchanged.

- Username/password accounts with scrypt password hashes, a one-time recovery code, hashed opaque session tokens and Secure/HttpOnly/SameSite cookies.
- Origin checking, JSON/body limits, atomic account creation, authentication throttling and password-change session invalidation.
- Private learning sync merges records by timestamp, with tombstones and conditional-write retries. Independent device quiz attempts are retained. Concurrent edits to the same note/collection use the newest record; exports provide an additional user-controlled backup.
- Cloud snapshots have a 1.8 MB safety limit. This is a small-app implementation, not an unlimited-scale database.
- Community publishing is opt-in and requires confirmation. Profiles, follow lists, original posts, shared collections, private saves, unpublishing and reporting are implemented. Private reflections and quiz results are never included in public posts.
- A report is stored in the Blobs `reports/` prefix for owner review; a dedicated moderation dashboard is not included. Enable a public community only with an appropriate moderation process.
- New accounts import guest data. Existing-account sign-in uses that account's own state. Sign-out switches to the separate guest namespace. Learning backups exclude authentication credentials and recovery codes.
- Production uses store `nm-edge-production`. Each preview uses `nm-edge-<DEPLOY_ID>` and cannot overwrite production learning. Preview accounts do not transfer to production.

## Build and deploy

```
npm ci
npm run check
npm test
npm run build
```

Netlify reads `netlify.toml`, installs locked dependencies, publishes `public/`, and bundles the existing YouTube function plus the new learning function. The backend source, tests and dependencies are excluded from the static publish directory. Runtime: Node 22 or newer.

After deployment, verify registration/login/logout/recovery, account sync from two devices, publication/unpublishing, and the existing YouTube feed. Unit tests exercise the real handler against an in-memory Blobs adapter; they do not establish that the hosting account's live storage is provisioned or that billing/configuration permits requests.

## Offline, listening and scanning

The service worker caches only the learning shell and starter content. It never caches account APIs or community responses. Download success is acknowledged only after all shell assets are cached. Personal learning uses localStorage with explicit backup/import. Videos still need the network. New site versions must bump the service-worker cache name.

Audio uses device speech synthesis with speed and voice selection, pause/resume and lesson queues. Voice quality, background playback and offline availability depend on the browser and installed voices; no studio audio catalogue is claimed.

Book recognition uses the pinned Tesseract.js dependency. The build copies its browser worker and WebAssembly core into public/vendor; the first English scan downloads language data. A selected photo is processed locally and is never uploaded to Edge storage. Users review and save OCR text privately. Device support and actual photograph recognition need physical-device verification.

## Verification performed

- Syntax checks, content validation and backend/core automated tests.
- Browser checks of Discover, reading a lesson, a deliberately imperfect quiz submission (2/3 = 67%), explanations, saved quiz history, private idea creation and collection creation.
- Local preview is static: hosted account/storage integration has not been verified there.

## Additional work before claiming complete Deepstash parity

A full-scale curated catalogue, continuous content delivery, native Android packaging/background-audio behaviour, production moderation operations, full analytics and broader device/accessibility verification. This release is the functional foundation for that expanded scope, not a claim that every Deepstash behaviour or subscription service has been reproduced.


## Review and video navigation update

The learning header and primary navigation now both expose Watch videos, and the original player links back to Read & quiz. The original video catalogue, playback controls, TV mode and 48-hour news discovery remain intact.

Review uses saved, available ideas. New saves are immediately due; after revealing a card, Needs practice schedules one day, Remembered schedules at least three days (doubling the previous interval), and Easy schedules at least seven days (tripling it), capped at 60 days. Reviews are stored in the `reviews` state section, backed up and merged across signed-in devices. Unsave or delete an idea to remove it from review. The home screen shows a due count and a shortcut. Mobile keeps Watch videos, Discover, My library, Review and Quizzes visible, with the remaining destinations in settings.


## People, free narration and share images

People & relationships adds six original lessons: active listening, assertiveness, boundaries, gentle conflict, everyday connection and repair. Each has three idea cards and three explained quiz questions. Selected lessons link to further reading from Barnard College and The Gottman Institute; these are original educational notes and examples, not Deepstash catalogue imports. The same public source types (books, articles, podcasts and videos) can support editorial work, but no Deepstash content API or internal pipeline is integrated, and automatic source-to-lesson generation is not claimed.

Listening remains free and device-based, as requested. Automatic selection favours English voices with natural/neural/enhanced labels when present, waits for asynchronous voice discovery, and offers a preview. Sentence-sized chunks, a 0.95 default rate and brief pauses improve delivery. Installed voice quality, background operation and actual Samsung audio remain device-dependent; no cloud narration or paid service is enabled.

Share opens an image/text choice. Images render locally as 1080×1350 portrait or 1080×1080 square PNGs in olive or plum, with Edge branding, an orbital emblem and source credit. Users can edit an excerpt, preview, use native file sharing or download a PNG. Private reflections are excluded. Overflow is rejected rather than silently clipping. Actual share-sheet availability depends on the browser; the local browser verified a PNG download, both layout previews and the settings UI.


## Workplace Edge content expansion

Adds 14 original lessons, 42 idea cards and 42 explained quiz questions. A dedicated Workplace Edge page groups Workplace Politics, Corporate Jargon and Career Skills, with topic filters, search, a home shortcut, settings link and a guided learning path. It covers influence maps, gossip and credit, common meeting/delivery/financial terminology, managing up, cross-team influence, negotiation, feedback, difficult colleagues, meetings, email, career visibility and presenting to decision-makers. Definitions are general educational explanations; the scenarios do not claim to describe an employer’s specific policies. All existing listening, saving, reviews, image sharing and quizzes apply to the new lessons.


## Personal growth and book ideas expansion

Adds 16 lessons with 48 cards, practical prompts and 48 explained quiz questions: four interpersonal lessons, four life skills lessons, four confidence lessons and four selected-book-idea lessons. Personal Growth has topic filters, author/content search, home and settings shortcuts and four guided paths. Existing classic book notes also appear in its book filter.

New book lessons cover selected ideas from Atomic Habits (the author’s published Chapter 2 excerpt), Mindset (concepts cross-checked against Stanford’s explanation), How to Live on 24 Hours a Day (a selected premise and labelled modern application, with the 1910 preview) and The Enchiridion (selected sections, Carter translation via MIT). Each has an explicit scope note and source attribution. These are concise original educational notes and quizzes, not complete modern-book synopses or copied catalogue text. Confidence lessons offer ordinary practice prompts, not promises of treatment or guaranteed outcomes.


## Leadership, careers, business and the 33-book collection

Adds twelve applied lessons: two each for Leadership, Team Management, Interviews, Salary Negotiation, Entrepreneurship and Sales. Six guided paths connect these modules to relevant book notes. Salary notes concern preparation and comparing terms; they make no salary guarantee or jurisdiction-specific legal/tax claim.

The Book Shelf contains the three reference titles (Building a StoryBrand, Atomic Habits and The Millionaire Next Door) and 30 related selections. Two existing book lessons are reused; 31 new selected-idea lessons add 93 cards and 93 explained questions. With the applied modules, this update adds 43 lessons, 129 cards and 129 questions. Total catalogue: 87 lessons, 261 cards and 261 questions.

`assets/books.json` records title, author, category, source URL, lesson link, selection reason and scope for all 33 entries. `docs/BOOK-COLLECTION.md` lists the collection. The selection is curated by topic relevance, not a claimed objective top-30 sales ranking. Book notes paraphrase a small selection of concepts checked against public author/publisher overviews or excerpts. Edge exercises and quizzes are original applications. No full modern books, paid summaries or third-party cover artwork are republished. Covers on the shelf are original typographic UI artwork.

Book Shelf has category and author/title search, direct read and quiz controls, source links, and reference/related labels. The catalogue is cached for offline access with the existing learning shell. Existing saves, reading history, quiz history, reviews, listening and image sharing work with the new lesson IDs. New library navigation is available on desktop, the home banners and learning settings; mobile retains its existing compact bottom navigation.


## Expanded searchable Book Shelf

Adds 30 selected-book lessons with 90 cards and 90 explained questions: the three latest image titles (Think and Grow Rich, Good to Great, Secrets of the Millionaire Mind), The Diary of a CEO, six Robin Sharma books and 20 additional related bestselling/popular titles. Total shelf: 63 books. Total learning catalogue: 117 lessons, 351 cards and 351 questions.

Shelf counts now derive from the catalogue. Contextual search labels identify title, author and topic search. A shared search helper supports multiple words, accents, punctuation and titles such as The 5AM Club entered as 5 AM. Metadata records requested, reference, Sharma and additional-pick groups plus source/evidence links. Existing stable lesson IDs and learning history remain intact.

All new notes distinguish selected public overview concepts from original Edge applications. Memoirs, philosophy and money-mindset books are framed as perspectives for reflection, not universal guarantees, clinical claims or investment instructions. The additional selections use historical bestseller or publisher/author sales evidence, not a claim of current chart position.
