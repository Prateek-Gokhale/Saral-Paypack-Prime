# Saral PayPack Prime

A web payroll prototype with password sign-in, company-level sharing, employee records, attendance, salary editing, bilingual payslips and Excel exports. Cloudflare Workers serves the UI and API. D1 holds accounts, sessions, memberships and versioned company records.

## Get started

With Node.js 22.13 or newer, run the following from the project root.

~~~sh
npm ci
npm start
~~~

Open [the local application](http://127.0.0.1:4274). Windows users can also double-click start.cmd. The first launch creates a local D1 database in .wrangler/state. Keep that folder to retain the local data. Run npm test for the calculation suite.

1. Choose **Create an account**, enter a unique username and a password, and submit. You are signed in automatically and taken straight to an empty dashboard called **My Company**.
2. To create another company, choose **File → New Company**. Enter the company name and starting month. Leave sample data unchecked to start empty. The optional demo creates 788 fictional employees in December 2026.
3. Use **File → New Company** to create more companies. Use **File → Company** to switch. The company owner can choose **Manage access** to add a registered username or remove a member. Verify the username with the intended person first. All members have full payroll read, edit and export permissions.
4. Saved edits are shared by users of the same server. Refresh to see changes from other users. Conflicting writes require reloading. The Exit command signs out. Sessions expire after eight hours.

## Hosting

The [earlier GitHub Pages demo](https://prateek-gokhale.github.io/Saral-Paypack-Prime/) runs entirely in the browser. Its IndexedDB records and earlier local SQLite data are separate and are never automatically uploaded.

For a new Worker deployment, sign into Wrangler, create the D1 database, and replace the placeholder database_id in wrangler.json with the returned ID. Keep the same ID for every subsequent deployment.

~~~sh
npx wrangler login
npx wrangler d1 create saral-paypack-prime
npm run deploy
~~~

The deploy script creates missing tables without resetting existing records. Local development and remote D1 are separate. The current model stores one compressed state per company with a 1.8 MB compressed limit. Keep backups. The Backup command downloads unencrypted JSON. There is no automated restore or recovery UI.

## Scope

Use fictional data until the payroll formulas, identity verification, account recovery, granular member permissions, backup restoration and audit requirements have been reviewed. Registration is open. The app does not provide email verification or password resets. The company mailbox is visible to all members. Revoking access blocks subsequent server requests and cannot recall information already viewed or downloaded. Sample licence and vendor references are illustrative.


With the local server running, run npm run test:accounts to check account isolation, access grants and revocation, stale writes and login persistence. This test creates fictional accounts locally.
