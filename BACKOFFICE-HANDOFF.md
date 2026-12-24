# Agent Backoffice: Developer Handoff (Azure)

The design is finished and uses made-up data. Nothing is saved, sent or protected yet. This list is what turns it into a working system.

**Do not merge or publish the `backoffice*` files to `main`.** `main` is served publicly by GitHub Pages at globalflg.com, which can't require a login. The Backoffice should only be served from Azure, behind the login.

## Files

Plain HTML, CSS and JavaScript. No framework and no build step.

| Page | Files | Shows and saves |
|---|---|---|
| Dashboard | `backoffice.html` | Totals, to-do list, recent sales |
| Leads | `backoffice-leads.*` | `addLead`, `setStep`, `addNote`, `setDate` |
| Clients | `backoffice-clients.*` | `reviewDone`, `addNote` |
| Sales & Policies | `backoffice-sales.*` | `addPolicy`, `setStep`, `clearNeed`, `addNote` |
| Calendar | `backoffice-calendar.*` | `addEvent`, `moveEvent`, `markDone`, `removeEvent` |
| Commissions | `backoffice-commissions.*` | Read only. Totals add up from `PAYDAYS` and `YEAR` |
| Marketing | `backoffice-marketing.*`, `backoffice-qr.js` | Agent details, approved designs, follow-up plans on or off |
| My Team | `backoffice-team.*` | Team list, onboarding steps |
| Training | `backoffice-training.*` | Finished lessons |
| Tools | `backoffice-tools.*` | Nothing. Works in the browser only |
| Licenses & Contracts | `backoffice-licenses.*` | States, carrier contracts, documents |
| My Profile | `backoffice-profile.*` | Details, goals, notification choices |
| Support | `backoffice-help.*` | Opens an email. Nothing saved |

- Shared: `backoffice.css`, `backoffice.js` (menu, search, helpers), `backoffice-data.js` (sample clients, applications and the carrier list), `backoffice-search.js` (sample search list).
- The names in the table, such as `addLead`, are marked with comments in each script where the save belongs.
- `TODAY` in `backoffice.js` is fixed to the sample day. Change it to `new Date()`.
- Dashboard numbers and lists, the notifications, and the name in the top bar are written into the HTML. They need to come from the database. The top bar and menu repeat in all 13 pages.
- `backoffice-qr.js` is qrcode-generator 2.0.4 (MIT license), included unchanged.

## Suggested Azure setup

| Need | Azure service |
|---|---|
| Hosting and login check | Static Web Apps (Standard plan) or App Service |
| Agent accounts, passwords, two-step sign in | Microsoft Entra External ID |
| The API the pages call | Azure Functions, or an App Service API |
| Database | Azure SQL Database |
| Agent documents | Blob Storage, private containers, short-lived links |
| Keys and passwords | Key Vault, with managed identities |
| Reminder emails and texts | Communication Services |
| Errors and activity | Application Insights |

Use separate test and live environments. Put only made-up people in test.

## Build order

1. **Login.** The server must refuse every Backoffice page, script and API call without a signed-in agent. Hiding a page with JavaScript is not protection. Connect `agent-login.html` and Sign Out.
2. **Database and API**, for the tables below.
3. **Connect the pages**: Leads, Clients, Sales and Calendar first, then the rest.
4. **Website forms.** Set `ENROLL_URL` in `enroll.js` and `CONTACT_URL` in `contact.js` to API addresses. The `row` object in each file lists every field. Both include `referring_agent`, so the server can give the lead or new agent to the right person. Allow requests from `https://globalflg.com`, check every field again on the server, and limit repeated requests.
5. **Personal links.** Replace `SAMPLE` with each agent's own code in the Dashboard, Marketing and My Team.
6. **Documents, follow-up messages and notifications.**
7. **Carrier data and payments**, once FreedomLife defines its pay rules.

## Starting tables

Every business record needs `id`, `agent_id`, `created_at` and `updated_at`.

| Table | Main fields |
|---|---|
| agents | name, title, email, phone, city, bio, photo, link code, sponsor (who brought them in), role, onboarding step |
| leads | name, phone, email, city, state, policy wanted, source, step, next date |
| consents | person, kind (call, text, email), exact wording, date, source, date withdrawn |
| clients | name, contact details, client since, last review, birthday |
| loved_ones | client, name, relationship, birthday |
| policies | client, carrier, type, coverage, yearly premium, status, next step, dates |
| notes | lead, client or policy, text |
| events | kind, title, start, minutes, place, linked person, done |
| payments | payday, kind (new, renewal, team, taken back), policy, amount |
| advances | policy, amount paid, amount earned |
| licenses | state, number, status, good until |
| carriers, carrier_products | name, what they sell, states |
| contracts | agent, carrier, status, states |
| documents | kind, private file location, status, expires |
| lessons_done | lesson, date |
| message_plans, plan_messages | agent, on or off, what was sent and when |
| designs | wording, approved by, approved date |
| activity_log | who, what, which record, when |

Lead steps: New, Contacted, Appointment Set, Application Sent, Policy Sold.
Policy steps: Application Started, In Review, Approved, Active, Missed Payment.
New agent steps: Joined, Licensed, Contracted, Trained, First Sale.

Carriers: North American, Mutual of Omaha, National Life Group, F&G, Corebridge. What each one sells is in `CARRIERS` in `backoffice-data.js`. It came from public sources, so confirm it with each carrier.

## Rules the server must enforce

- An agent can only read and change their own records. Check this on every request, not just on the page.
- A team leader sees team totals and onboarding steps, never another agent's clients.
- Never store Social Security numbers, bank account numbers or health answers in these tables. Bank details belong with the payment provider.
- Encrypt data at rest and in transit, turn on backups, and test restoring one.
- Require two-step sign in, and sign people out after a period of inactivity.
- Send texts and calls only with recorded consent, and stop right away when someone opts out.
- Check uploads for type, size and viruses.
- Show personal text safely. The pages use `esc()` for this, so keep using it for any new field.

## FreedomLife still has to decide

- Pay rules: payday, commission rates, up-front pay, renewals, team pay. The Commissions page shows a sample setup.
- Compliance approval of the marketing, message and lesson wording.
- What counts as "sold" (the sample uses carrier approval).
- Whether the new agent steps above are right.
- Who can see all agents: an office or admin view is not designed yet.
- Which carriers can send policy and payment data automatically.

## Before opening it to agents

- [ ] A signed-out visitor gets the login page for every Backoffice address
- [ ] One agent can't open another agent's records by changing an address or id
- [ ] All sample people are gone, along with the "Sample Data" label
- [ ] Each form saves, and survives a page reload
- [ ] An attorney has reviewed privacy, record keeping, and call and text consent for the states you sell in
- [ ] An outside security test is done
