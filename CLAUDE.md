# Parava 2027 website: shared notes

This file is shared by every agent that edits this repo: Claude Code and Grok bot.
Both read it before starting and update it before finishing. Anoop owns all decisions.
The repo is public, so nothing private goes in here: no bank details, phone numbers or personal emails.

## What this is
- The site for Parava 2027, KoCatchis' ultimate frisbee tournament. Dates: 2-4 April 2027. Venue: High Range Club, Munnar, Kerala.
- Live at https://paravaultimate.com (GitHub Pages, repo `anooprajanm/parava-2027`, built from `main`, custom domain in `CNAME`).
- A static site: plain HTML, CSS and JS. No framework, no build step, no npm.
- Registration opened on 1 December 2026 at 7 PM IST. Teams are now registering through the site.

## Branches and going live
- **`main` = live.** Every push to `main` goes to paravaultimate.com within about a minute.
- **`dev` = shared working branch.** Both agents commit and push their work here.
- **Every push to `dev` updates the preview site** at https://anooprajanm.github.io/parava-preview/ within about 2 minutes (workflow `.github/workflows/preview.yml`). Anoop checks it there. After pushing, tell Anoop what to look at and on which page. If the "Preview from dev" run fails (Actions tab), say so.
- What Anoop has not yet approved is listed at https://github.com/anooprajanm/parava-2027/compare/main...dev
- **Nothing goes to `main` until Anoop says "Push live"** for that specific change. Approval for one change does not cover the next.
- To push live once Anoop says so:
  ```
  git fetch origin
  git merge-base --is-ancestor origin/main dev   # must succeed; if not, stop and tell Anoop
  git push origin dev:main
  ```
  Then confirm the GitHub Pages build finished and check the changed pages on the live site (add `?x=<random>` to dodge caches).
- Never force-push `main` or `dev`. Never rewrite history that is already pushed.

## Every session
1. **Before you start:** `git fetch origin && git switch dev && git pull --ff-only`. Read this file, including the change log at the bottom.
2. **While working:** change only what Anoop asked for. Leave neighbouring sections, pages and styles alone.
3. **Before you finish:** commit, add a line to the change log below, and `git push origin dev`. Nothing should be left only on one machine.
4. If `git pull` shows the other agent changed the same files, read their change log entry before editing.

## Standing rules from Anoop
- **Never invent facts.** No made-up numbers, dates, prices, names, rules or claims. If something is unknown, leave it out or mark it TBC and ask Anoop.
- **Ask one question at a time** when you need answers from Anoop.
- **Plan and confirm before building** anything bigger than a text fix.
- **Free solutions only.** No paid services, plugins or hosting.
- **Never send email automatically** on Anoop's behalf.
- **Don't change the registration API URL** in `site.js` (see Registration below).

## Writing style for site copy
- **No en dashes or em dashes anywhere on the site.** Use a plain hyphen for ranges (`2-4 April 2027`) or rewrite the sentence.
- No exclamation marks, no emoji.
- Plain, warm, specific. Indian English spelling (organise, colour).
- Dates as `1 December 2026`. Times as `7 PM IST`. Money as `₹2,000`.
- Curly apostrophes (’) in visible text, as the existing pages do.

## Files
| File | What it is |
|---|---|
| `index.html`, `home.css`, `home.js` | Home page: intro animation, hero, countdown, hold-to-pull easter egg |
| `about.html`, `tournament.html` (the "2027" page), `register.html`, `venue.html`, `families.html`, `gallery.html`, `hall-of-fame.html`, `volunteer.html`, `partners.html`, `faq.html`, `contact.html`, `privacy.html`, `404.html` | The other pages. Each page repeats the same nav and footer, so a nav or footer change means editing every page |
| `styles.css` | Shared styles for all pages |
| `site.js` | Shared script: nav, analytics, registration form, live team list, tea-leaf easter egg |
| `assets/` | Images, fonts, video. Photos from 2026 are in `assets/2026/`, team logos in `assets/teams/`, city line art in `assets/cities/`, drone footage in `assets/drone/` (720p MP4 plus a poster JPG per clip; no 1080p or WebM), drone footage in `assets/drone/` (720p MP4 plus a poster JPG per clip; no 1080p or WebM) |
| `apps-script/Code.gs`, `apps-script/SETUP.md` | The Google Apps Script behind registration. Editing these files does nothing by itself: the script runs from the Google Sheet, and only Anoop's team can redeploy it |
| `sitemap.xml`, `robots.txt` | For search engines. Add a page to the sitemap if you add a page |
| `_config.yml` | Keeps this notes file off the public site. Leave it in place |
| `.github/workflows/preview.yml` | Rebuilds the preview site on every push to `dev` |

## Conventions
- **Version tags.** CSS and JS are linked with `?v=YYYYMMDD` plus a letter, e.g. `styles.css?v=20261201m`. When you change any CSS or JS file, bump the tag to a new value in **every** `.html` file, or visitors keep the old cached file. Current tag: `20261220a`.
- **Images.** Resize photos before adding them: about 1600 px on the long side, JPEG quality around 80. Never commit camera originals (they are 5-10 MB). Every `<img>` needs a real `alt`.
- Keep existing line endings (LF) and indentation. No new libraries or external scripts.
- Phones matter most: check that a change works at about 375 px wide as well as on desktop.
- Don't name component part numbers, prices or partner deals that Anoop hasn't published.

## Registration (handle with care)
- The form on `register.html` posts to a Google Apps Script web app. The URL is `REG.api` at the top of `site.js`, around line 137.
- **The live site must use the LIVE script URL** (the one starting `AKfycbzkF`). Never replace it.
- The same script returns the public team list shown on the 2027 page. GET `?action=teams` returns Pending and Confirmed teams (not Waitlist rows) and a `waitlist` count. Until the live script is redeployed, the site still falls back to counting Waitlist entries in `teams`.
- **Held slots.** 4 of the 24 slots are held for teams based outside India. They are released by setting `HELD_SLOTS` to `0` in the Apps Script properties, which Anoop's team does in Google. The site follows within a minute. `REG.held` in `site.js` is only a fallback.
- **Home hero slots line.** Once registration is open, the homepage hero shows how many teams have confirmed and how many slots are left for Indian teams. It uses `held` from the teams API (or `REG.held` if the server does not send it). Confirmed teams from outside India take held slots first, and only reduce the Indian count once those are full. When `held` is 0, the line counts every remaining slot.
- The preview site (`anooprajanm/parava-preview`) is built automatically from `dev`. The workflow hides it from search engines and switches registration to the TEST script URL, so test sign-ups never reach the live sheet. Nobody edits the preview repo by hand. Don't change the workflow without asking Anoop, and never put the TEST URL in `site.js`.

## Analytics and search
- Umami (free tier) is loaded from `site.js` (`UMAMI` constant). It tracks the registration funnel.
- Google Search Console is verified by a meta tag in `index.html`, and the sitemap is submitted. Keep that tag in place.

## Waitlist on the 2027 page
The waitlist is a count only ("N teams on the waitlist"), hidden when there are none. It does not list teams or cities. The count uses the API `waitlist` field when that is a number; otherwise it counts Waitlist entries still in `teams`.

## Team names hidden until Anoop says so
- The public team list shows every team except the two hosts as "Team from <city>". `REG.reveal` in `site.js` turns names and logos back on. Don't set it to `true` without Anoop's go-ahead.

## Hint cards (2027 page, confirmed teams)
- The confirmed list is a grid of numbered cards, in the order teams signed up. The two hosts keep their name and logo. Every other team is a hint card: "A team from <City> is in", or "Another team from <City> is in" when that city (hosts count) has already appeared, with line art of the city. Teams outside India read "<City>, <Country>" and get the generic art.
- After the confirmed teams come up to 4 locked cards ("Team N" with a lock) and a "+N more" card, so the grid always adds up to the 24 slots. The heading line is "24 slots. N confirmed. X to go.", computed from the server's `cap`.
- City art is `assets/cities/<key>.svg` (key = the `CITIES` key in `site.js`), one landmark scene per city. Add the key to `ART` in `site.js` when you add a file. Draw in a 220 x 100 box (2.2:1, the card ratio) with strokes in `currentColor`, palms and trees as filled `currentColor` shapes, soft fills at low `fill-opacity`, and the sun as `fill="var(--yellow,#FFE95D)"`, so it works in dark mode. Keep each file under 15 KB. Cities without a file, and teams outside India, get `generic.svg` (tea hills and a disc).
- When `REG.reveal` is `true`, every card shows the team name and logo and the "not revealing" line hides.

## Map of confirmed teams (2027 page)
- An India map below the hint cards puts a dot on each city with confirmed teams, with the number when a city has more than one. Hosts count. Teams with a country (outside India) are left off until we switch to a world map.
- A city shows only if it is in `CITIES` in `site.js` (name, latitude, longitude). Other spellings go in `ALIASES`. When a team is confirmed from a new city, add it there.
- The outline is Natural Earth's India-view boundary (public domain), simplified and inlined in `tournament.html`. Keep India's official boundary if it is ever redrawn. `MAP` in `site.js` must match the outline.

## Easter eggs (don't break them)
- **Drone footage:** clips are `<video data-drone muted loop playsinline preload="none" poster=… data-src=…>`; `site.js` ("Drone footage") loads and plays them when scrolled into view, one video at a time page-wide. The home hero loop (`data-drone-hero`, behind the hero) plays on wide screens only, after the first-visit intro, and not for reduced motion, data saving or 2G/3G; otherwise the poster shows. Used on the home hero, Venue (finding your way, travel and stay), and Tournament (divisions row, spirit strip, register band). No on-page credit yet.
- **Home:** press and hold the thrower illustration in the hero (or hold the spacebar near the top of the page). The disc (`assets/art/pull-disc.png`) flies and a note shows the distance.
- **Venue:** a small tea leaf at the end of the map caption opens a thank-you note.

## Open decisions (waiting on Anoop)
Don't fill these in on the site until Anoop answers.
1. What the registration fee covers, the meal cost, and how athletes opt in to meals
2. Maximum squad size
3. Rules and game format
4. Where to stay (the Venue page says more is coming)
5. Written venue address
6. Whether the kids' clinic is confirmed
7. About page wording: "one field" vs four, "took flight!", and spaced hyphens
8. Whether to drop "by a date to be announced" from the rules list on the Register page

## Later
- Add partner logos to `partners.html` as partners sign (deadline for interest: 31 December 2026).
- Release the held slots when Anoop gives the date.

## Change log
Newest first. One line per session: date, who, what changed, and whether it is live.
- 2026-12-20, Grok: reverted the temporary 7 December contact swap on the Register page: the line above the WhatsApp buttons says "Message Anand or Manu on WhatsApp." again, the button is back to "Anand, +91 88264 20897" linking to wa.me/918826420897, and the Apps Script CONTACTS default is back to Anand (WhatsApp +91 88264 20897). Manu’s number is unchanged. Version tag 20261220a. Preview only, not live yet (dev).
- 2026-12-12, Grok: home numbers section layout rebalanced: heading and paragraph on the left, the thrower illustration top right, the team discs in a row below. The dashed flight line now goes to the frisbee in the illustration and down to the 2027 disc without crossing text, and leaves to the right past the labels. Fixed the hold-to-pull easter egg, which stopped working when the illustration left the hero. Version tag 20261212c. Live (548bae0).
- 2026-12-12, Grok: home hero illustration (the thrower card) removed from the hero in favour of the drone video, on desktop and mobile; the hero is now one column with the text on the left. The illustration moved to the home numbers section (“One of India’s largest…”), under its paragraph, on the plain off-white background. The hold-to-pull easter egg still works on the illustration there. Version tag 20261212b. Live (e2a17d0).
- 2026-12-12, Grok: added the new drone footage. Home hero now has the highlight loop as a full-screen background (wide screens, ~30% dark overlay, cream hero text, pause button; poster only on small screens and for reduced motion). Venue: three clips under "Finding your way around" and two under "Travel and stay". Tournament: two clips under "Divisions and awards", a spirit-circle strip, and a clip behind the register band. Files in `assets/drone/` (27 MB, 720p MP4 plus posters). One video plays at a time. Version tag 20261212a. Live (110476d).
- 2026-12-07, Grok: temporary: the Register page line above the WhatsApp buttons now says "Message Anoop or Manu on WhatsApp." until 20 December 2026. Revert to "Message Anand or Manu on WhatsApp." Version tag 20261207d. Live (c1fad8e).
- 2026-12-07, Grok: temporary: the Register page WhatsApp button and the Apps Script CONTACTS default now show Anoop in place of Anand, until 20 December 2026. Revert to "Anand, +91 88264 20897" / wa.me/918826420897 (and Anand in the CONTACTS default). Live emails still use the existing CONTACTS script property until it is updated in Google; do not rerun setup(). Version tag 20261207d. Live (76a4ff6).
- 2026-12-07, Grok: temporarily replaced Anand’s WhatsApp number with Anoop’s until 20 December 2026, on the Register page button and in the Apps Script CONTACTS default. Old number to revert: +91 88264 20897 (wa.me/918826420897). Live emails still use the existing CONTACTS script property until it is updated in Google; do not rerun setup(). Version tag 20261207d. Live (cf89df3).
- 2026-12-03, Grok: when no slots are left, the home hero puts "We will email you if a slot opens." on the registration deadline line and hides the yellow pill, so the message is not repeated. Version tag 20261203b. Live (260d1c7).
- 2026-12-02, Grok: when no slots are left, the home hero now says "Registration is still open. We will email you if a slot opens." instead of asking teams to join the waitlist. Version tag 20261202i. Live (7d0cd35).
- 2026-12-02, Grok: new registration IDs from the form are random (`P27-` plus four unambiguous characters, for example P27-K7Q2) so a team cannot read its queue order from the ID. Already issued IDs are left as they are. Live (60b58ef).
- 2026-12-02, Grok: registration-received email and the on-page success line no longer mention queue position (the club alert still does); the public teams API no longer lists waitlisted teams and adds a `waitlist` count, and the 2027 page uses that count with a fallback to the old shape. Version tag 20261202h. The script changes are in the repo only until Anoop's team pastes Code.gs, Saves, and deploys a new web app version. Live (2da808f).
- 2026-12-02, Grok: 2027 page waitlist is now a count only ("N teams on the waitlist"), with no team or city list; the Waitlist status email no longer mentions queue order or a public waitlist. Version tag 20261202g. The email change is in the repo only until Anoop's team pastes Code.gs and Saves in the live Apps Script. Live (164a03d).
- 2026-12-02, Grok: Home hero slots line now reports how many slots are left for Indian teams, leaving out the slots held for teams based outside India (`held` from the teams API, fallback `REG.held`). Version tag 20261202e. Live (0a12d46).
- 2026-12-02, Grok: Register page intro and the FAQ “How do I register my team?” now say registration is now open, and still give the 15 January 2027 close date. Live (f1451ff).
- 2026-12-02, Grok: 2027 page register band now says registrations are now open, and still gives the 15 January 2027 close date. Live (d0dc26e).
- 2026-12-02, Grok: Home hero shows a live line for how many teams have confirmed and how many slots are left, once registration is open, linking to the Register page. Version tag 20261202b. Live (788b7d2).
- 2026-12-01, Grok: 2027 page confirmed list is now numbered hint cards: hosts named with logos, other teams as "A team from <City> is in" with a landmark line drawing of the city (`assets/cities/`: Kochi, Bangalore, Goa, Pune, Ahmedabad, Chennai, Mumbai, Delhi, Hyderabad, Kolkata, Mysuru, Thiruvananthapuram, Coimbatore, plus a tea-hills generic), then 4 locked cards and a "+N more" card; heading "24 slots. N confirmed. X to go." and a short intro; map moved below the cards; host logos no longer clipped. Version tag 20261201s. Not live yet (dev).
- 2026-12-01, Grok: added a Coming from abroad card to the Venue travel section (flights into COK, visas, airport transfers, money and phones, and a short trip suggestion), with links from the Register page and the FAQ. Live (5781c0f).
- 2026-12-01, Claude: 2027 page shows an India map beside the confirmed list, with a dot per city (number when more than one team), no city names on the map. Version tag 20261201q. Live (`0ec60ec`).
- 2026-12-01, Claude: 2027 page team list hides every team name and logo except the two hosts: teams show as "Team from <city>" (country underneath for teams outside India) in all three lists. Switch: `REG.reveal` in `site.js`, set to `true` only when Anoop says names can go public. Names still travel in the Apps Script data. Version tag 20261201o. Live (`0cc0bfb`).
- 2026-12-01, Grok: added the registration deadline (15 January 2027 at 7 PM IST) to the Register page intro and rules, the 2027 page registration band, the FAQ and the home countdown label; bumped version tag to 20261201m. Live (`21078fa`).
- 2026-12-01, Grok: Home page countdown label keeps "1 December" on one line on phones (non-breaking space). Live (`9070ea0`).
- 2026-12-01, Grok: About page "Our crew" now lists Anoop, Antony and Tithi for Partnerships and Doreen, Rohit, Rakhi and Arya for Media. Live (`1c26f63`), along with Claude's notes, `_config.yml` and preview workflow commits.
- 2026-12-01, Claude: added the workflow that rebuilds the preview site from `dev` on every push. Not live (it only runs on `dev`).
- 2026-12-01, Claude: set up this shared notes file, the `dev` branch and `_config.yml`. Not live yet: `main` gets them on the next "Push live".
- 2026-12-01, Claude: removed the 2026 cities list from the 2027 page and swapped the About page team photo to `assets/2026/p26-3624.jpg`. Live (`c0f94e8`).
- 2026-12-01, Claude: added both easter eggs. Made the held-slot and Register wording formal and removed the refund line. Live.
- 2026-12-01, Claude: opened registration with the live Apps Script, added the countdown, Umami and Search Console, and redesigned the Partners page. Live.
