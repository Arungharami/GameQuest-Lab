# GameQuest Lab 2027 — Dreamforge Studio
Companion software for **Game Development Adventure Workbook for Kids**, Code Quest Lab Volume 4, by Arun Kumar Gharami.

## First milestone
20 mission routes, 100 activity IDs, 30 playable parameterized templates across nine original game mechanics. Learners can adjust speed, goal, time and palette, play, restart, pause and export JSON game settings. Browser-local practice marks require no login. This is an educational prototype; the 250-page book, print QR codes, comprehensive project instructions and real-browser accessibility checks are not yet finalized.

## Run locally
```sh
node test.js
python3 -m http.server 8000 --directory public
```
Open http://localhost:8000/. Static server supports hash links such as /#m/01. Vercel rewrites /m/01, /a/01-01 and /p/01 to the app.

## Privacy and release
No tracking, external assets, accounts or private answer keys. All games are original simple models, not replicas of named commercial games. No audio. Keep private manuscript and print assets out of this public repo. Verify the actual deployment, browser behavior and physical QR scans before printing.
