# Parava 2027 registration: setup

The registration form on the site sends each team to a Google Sheet in the club account
(paravaultimate@gmail.com) through a small Google Apps Script ([Code.gs](Code.gs)).
Do this once for a **test** sheet (used by the preview site) and once for the **live** sheet
(used by paravaultimate.com). Takes about 15 minutes each.

## 1. Create the sheet and paste the script
1. Sign in to Google as **paravaultimate@gmail.com**.
2. Create a Google Sheet named `Parava 2027 registrations - TEST` (or `- LIVE`).
3. In the sheet: **Extensions > Apps Script**. Delete what is there, paste all of `Code.gs`, press **Save**.

## 2. Run setup once
1. In the Apps Script editor, pick `setup` in the function list and press **Run**.
2. Google asks for permission (Sheets, Drive, Gmail, triggers). Choose the club account,
   **Advanced > Go to project (unsafe)**, then **Allow**. "Unsafe" only means Google hasn't reviewed this private script.
3. The sheet now has a `Registrations` tab, and Drive has a folder `Parava 2027 registration files - ...`.
4. The two host teams are already in the sheet as **Confirmed**: KoCatchis (P27-001) and KiduCatchis (P27-002), both Kochi.
   No emails go out for them. Their **Amount due** reads `Host team`; leave that as it is, it is how the script recognises them.

## 3. Fill in the script properties
**Project Settings (gear icon) > Script properties > Edit**:

| Property | Value |
|---|---|
| `OPEN_AT` | Live: `2026-12-01T19:00:00+05:30`. Test: any past time, e.g. `2026-11-01T00:00:00+05:30` |
| `CLUB_EMAIL` | Inbox that gets a new-registration alert (default: the club account) |
| `SITE_URL` | Live: `https://paravaultimate.com`. Test: `https://anooprajanm.github.io/parava-preview` |
| `CONTACTS` | e.g. `Anand (WhatsApp +91 98xxx xxxxx) or Manu (WhatsApp +91 98xxx xxxxx)` - used in emails |
| `NEXT_ID` | Leave as set. New team IDs from the form are random (`P27-` plus four characters) and do not use this; `addHosts()` still uses it if the host rows are added. |
| `HELD_SLOTS` | `4`: slots held for teams based outside India. Set to `0` on the day the held slots are released |
| `FOLDER_ID` | Leave as set (Drive folder for proofs and logos) |

## 4. Deploy as a web app
1. **Deploy > New deployment > Select type: Web app**.
2. Execute as: **Me (paravaultimate@gmail.com)**. Who has access: **Anyone**.
3. **Deploy**, then copy the **Web app URL** (ends in `/exec`).
4. Send that URL to Anoop. It goes into `REG.api` at the top of `site.js`
   (test URL on the preview site, live URL on paravaultimate.com).

After any later change to `Code.gs`: **Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy**.
The URL stays the same.

## 5. Share the sheet
Share the sheet with Anand and Manu as **Editors**. Don't share the Drive folder publicly:
payment proofs stay private; only logo files are set to "anyone with the link" by the script.

## Daily verification (Anand and Manu)
1. New rows arrive with Status **Pending**, and an alert email goes to `CLUB_EMAIL`.
   They show on the site under "Awaiting verification" in the order they arrived (`Submitted` column).
2. Open the **Payment proof** link and match the **Payment reference** and **Amount due** against the bank account:
   - India-based teams: INR 12,000 by UPI.
   - Teams outside India: USD 150 by wire, full amount received (they pay all charges, type OUR).
3. Set **Status**:
   - **Confirmed** - payment matches and the team has a slot (see "How the 24 slots work" below).
   - **Waitlist** - payment matches but there is no slot for the team. Payment is refunded if no slot opens.
   - **Rejected** - write the reason in **Notes** *first*, then set Rejected. Then WhatsApp the contact person.
   - **Withdrawn** - the team pulled out (no email is sent).
4. The contact person gets an email automatically for Confirmed, Waitlist and Rejected, and the site updates within a minute.
   **Last email sent** records it, so changing the same status again doesn't re-send.
   The public GET `?action=teams` list is only Pending and Confirmed teams; waitlisted teams are not included. A `waitlist` field is the count of Waitlist rows.
5. Add confirmed captains to the captains' WhatsApp group.

### How the 24 slots work
- **2 host teams**: KoCatchis and KiduCatchis, already Confirmed.
- **4 held slots** for teams based outside India. Their first 4 confirmed teams take these.
- **18 open slots** for everyone, in queue order. Teams from outside India beyond the first 4 compete for these like everyone else.
- So: confirm an India-based team only while fewer than 18 teams are confirmed in the open slots; after that, Waitlist.
  The site shows how many held slots are still free.
- **Releasing the held slots** (date to be announced): set `HELD_SLOTS` to `0`, then move the first Waitlist teams to
  Confirmed, in queue order, for each held slot that was not taken.

Rules: never delete rows or re-sort the sheet by hand; don't edit the ID or Submitted columns.
When a confirmed team withdraws, set it to Withdrawn and move the first Waitlist team to Confirmed.

## Before going live (by 1 December, 7 PM IST)
- Code.gs changed on 30 November (host teams, held slots). On an existing sheet: paste the new `Code.gs`, Save,
  run `addHosts` once, add `HELD_SLOTS` = `4` in Script properties, then **Manage deployments > New version**.
- Test sheet: run dummy teams end to end from the preview site (India and outside India, with and without logo, a rejection).
- Live sheet: set up fresh (steps 1-5) with `OPEN_AT` = `2026-12-01T19:00:00+05:30`; put the live URL in `site.js` on main.
- Gmail sends up to about 100 emails a day from a free account: enough for 24 teams plus the waitlist.
