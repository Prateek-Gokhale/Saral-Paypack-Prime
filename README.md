# Saral PayPack Prime

**A web payroll prototype for Indian businesses.** Choose a company and a pay month, record attendance, enter earnings and deductions, then review each employee’s take-home pay. You can print payslips and download reports for review.

[Open the browser demo](https://prateek-gokhale.github.io/Saral-Paypack-Prime/) · [Read the v21.00 reference notes](public/release-notes-v21.pdf) · [Run the full app](#run-the-full-app) · [See the technology list](#technology-in-plain-language)

> **Use fictional information only.** This is an independent prototype based on supplied screenshots and release notes. The calculations are examples. The app does not transfer money, file returns or establish payroll compliance.

## Which version should I use?

| Version | How to open it | Where your work is saved |
| --- | --- | --- |
| **Public browser demo** | [Open the demo](https://prateek-gokhale.github.io/Saral-Paypack-Prime/) and click **Login** with the prefilled sample account. | In that browser profile on that device. Clearing site data can erase the records. Other devices do not see your changes. |
| **Full app on your computer** | Start the app using the instructions below. Create your own account. | In a local database on the computer running the app. Records survive browser reloads and server restarts. |
| **Full app on a shared server** | Requires a Cloudflare deployment. The public demo link still opens the browser-only version. | In the deployed Cloudflare D1 database. Authorized accounts using the same deployment can share company records across devices. |

These are separate copies. Changes in the demo, an earlier SQLite file or a local development database do not automatically move to the shared server.

![Dashboard with the pay month, employee count, events, alerts and payroll shortcuts](docs/dashboard.png)

## Try a payroll run

1. **Choose a company.** The demo starts with 788 fictional employees. In the full app, registration signs you in immediately and opens an empty **My Company**. Use **File → New Company** to create another business. Tick the sample option to explore December 2026 with example records.
2. **Choose the period.** Click **New Month** to open or create the month you want to pay employees for.
3. **Check employee details.** Open **Employee** to add a person or select an existing name. **Employee 360°** brings together salary, department, leave and reimbursement history.
4. **Record attendance.** In **Leave Summary**, select an employee and enter paid leave or unpaid days. Unpaid days reduce the salary calculation.
5. **Review the amounts.** In **Salary Editor**, enter items such as overtime, bonuses, loan deductions, tax and reimbursements. Save and check the recalculated net pay.
6. **Prepare outputs.** Use **Salary Sheet** for the whole company or **Pay Slip** for one person. Payslips support English and nine Indian languages, including two languages on the same payslip. Use **Print / PDF** to print or save a PDF through the browser.
7. **Finish the month.** Review the processing checklist, download a **Backup**, then use **Lock Month** to prevent payroll edits. Locking also saves a copy of the employee details for that period. Unlocking removes that snapshot.

### A simple salary example

Suppose an employee worked the full month with ₹20,000 basic pay. The example assumes no deductions other than the ₹1,000 entered below.

| Item | How the prototype calculates it | Amount |
| --- | --- | ---: |
| Basic pay | Full month | ₹20,000 |
| House rent allowance (HRA) | 40% of basic pay | ₹8,000 |
| Other allowance | 10% of basic pay | ₹2,000 |
| **Gross pay** | Earnings before deductions | **₹30,000** |
| Deductions | Subtract ₹1,000 | −₹1,000 |
| Reimbursement | Add back an approved expense | +₹500 |
| **Net pay** | Amount shown as take-home pay | **₹29,500** |

The [calculation code](public/pay.js) adjusts basic pay for joining dates, leaving dates and unpaid days using calendar days. It includes illustrative **PF** (Provident Fund) and **ESI** (Employees’ State Insurance) calculations when enabled. **TDS** (tax deducted at source) and **PT** (professional tax) amounts are entered manually. Check formulas and eligibility independently before relying on any figures.

### Reports and shortcuts

| Key | Opens | What you can do |
| --- | --- | --- |
| F3 | Report Writer | Pick the columns you want to see or export. |
| F4 | Salary Sheet | Review gross pay, deductions and net pay by employee. |
| F6 | PF/ESI Reports | Review contribution amounts. |
| F7 | Bank Statement | Review payment details before any separate bank process. |
| F8 | Lock Month | Lock or reopen the selected payroll period. |
| Ctrl + K | Search | Find an employee or menu. |

**Analyzers** summarize figures by department, employee or other categories. Select a chart bar to see the employees behind a total. You can compare months and download Excel or CSV files. **What’s New** opens the supplied release notes. ESS, Saral HRM, Contact Us and Video tutorials open external websites.

## Accounts and company access

In the full app, **File → Company** switches businesses. When you sign in again, the app opens your last accessible company on that browser, or the first company you can access.

- **Owners** can open **Manage access** and grant or revoke access using a registered username. Check the username with the person first.
- **Members** can view, edit and export the company’s payroll records. Everyone with access can read its mailbox and attachments. There is no read-only role.
- **Working together** requires the same server. Refresh to see another person’s updates. If two people edit an older copy, the app rejects the stale save. Keep a note of your changes, reload and reapply them.
- **Exit** signs you out. A full-app session expires after eight hours. Removing access blocks future requests but cannot retrieve previously downloaded files.

## Technology in plain language

| Technology | Its job in this project |
| --- | --- |
| HTML5, CSS and plain JavaScript | HTML lays out the screens, CSS controls their appearance and JavaScript makes buttons, forms and calculations work. The interface adjusts to the available screen size. |
| SVG, PNG, WebP, Montserrat and Lucide | These provide charts, illustrations, text styles and icons. The project includes the [font licence](public/montserrat-license.txt) and [icon licence](public/lucide-license.txt). |
| Cloudflare Workers | Runs the backend, the part that checks sign-ins, verifies company access and saves changes. Wrangler runs it locally for development. |
| Fetch, HTTP and JSON | The browser sends a request to `/api`. JSON is the structured text format used to exchange information with the backend. |
| Cloudflare D1, SQLite and SQL | D1 is the full app’s database. It uses SQLite technology. SQL is the language the backend uses to find, add and update records. |
| IndexedDB | The standalone GitHub Pages demo keeps its payroll records in this database built into the browser. |
| Local storage and session storage | The browser remembers preferences such as report columns, language, recent menus and the selected company. |
| Node.js crypto and cookies | The backend checks passwords and issues a temporary sign-in pass. The browser returns it with requests so you can move between screens without logging in again. |
| Gzip and JSON | The full app compresses each company’s records to reduce storage space. Compression does not hide the contents from someone who can read the database. |
| Excel, CSV and PDF | [The Excel writer](public/excel.js) creates an XLSX spreadsheet using Office Open XML and ZIP. CSV is a simple table in a text file. The browser handles printing and PDF creation. |
| Node.js, npm and Wrangler | Node.js runs the development tools and tests. npm installs the required software. Wrangler starts the local app, manages D1 and deploys to Cloudflare. |
| Git, GitHub and GitHub Pages | Git tracks changes. GitHub stores the code. The `main` branch contains the full app and `gh-pages` serves the browser demo. |
| Node test runner and Playwright | The repository uses Node’s built-in tests for calculations and accounts. Separate Playwright checks in Chrome were used to exercise screens and layouts. |

## What is in the database?

Think of a database as a digital filing cabinet. The [database layout](schema.sql) defines five tables, each with a different purpose.

| Table | What it holds | Why it matters |
| --- | --- | --- |
| `accounts` | User ID, unique username and password verification information | Identifies a person without storing the original password. |
| `sessions` | A sign-in token’s fingerprint, user ID and expiry time | Keeps the user signed in until logout or expiry. |
| `companies` | Company ID, name, owner, revision number and compressed payroll records | Keeps each business’s records together. The revision number helps prevent overwriting newer changes. |
| `grants` | Pairs of company IDs and user IDs | Records who else the owner has allowed into a company. |
| `throttle` | A temporary request counter and expiry time | Limits repeated login and registration attempts. |

**Where are the employee records?** Each company has one compressed data field containing employees, monthly payroll entries, leave, holidays, messages, attachments, preferences and audit history. There is no separate row for each employee. The current app requires each compressed company record to stay below 1,800,000 bytes, about 1.8 MB. Attachments count towards this limit.

**What happens when I save?** The browser sends your change and the revision it last saw. The server checks the session and company permissions, validates the change and checks that revision. A successful save records the updated company and returns the latest data to the screen.

**How do backups work?** **Backup** downloads an unencrypted JSON copy of the selected company. It does not include the entire account database. Keep the file private. There is no built-in restore screen. The employee import tool cannot restore a full backup.

## Run the full app

Use a computer with Node.js 22.13 or newer and npm installed. Download and extract the [source ZIP](https://github.com/Prateek-Gokhale/Saral-Paypack-Prime/archive/refs/heads/main.zip), or clone the repository using Git.

**On Windows**, double-click `start.cmd` in the extracted folder. Keep the command window open while using the app. The first launch needs internet access to install dependencies.

**From a terminal**, open the project folder containing `package.json` and run these commands.

~~~sh
npm ci
npm start
~~~

Open [http://127.0.0.1:4274](http://127.0.0.1:4274) on the same computer. If the page opens before the server is ready, wait for the ready message and refresh. Press Ctrl + C in the terminal to stop the app.

The local database lives in `.wrangler/state`. Keep this folder when updating the project. A fresh download of the source code does not include your saved records.

## Technical reference

| File | What to change or inspect |
| --- | --- |
| [index.html](public/index.html), [app.js](public/app.js) | Browser screens, menus, forms and navigation |
| [style.css](public/style.css), [signin.css](public/signin.css), [responsive.css](public/responsive.css) | Dashboard, login design and screen-size adjustments |
| [pay.js](public/pay.js), [excel.js](public/excel.js) | Payroll formulas and spreadsheet exports |
| [worker.mjs](worker.mjs) | Sign-in, permissions, API requests and database operations |
| [model.mjs](model.mjs) | Sample employees, validation and changes to company records |
| [schema.sql](schema.sql), [wrangler.json](wrangler.json) | Database tables and Cloudflare configuration |
| [package.json](package.json), [package-lock.json](package-lock.json) | Commands and exact dependency versions |
| [test.cjs](test.cjs), [accounts.test.cjs](accounts.test.cjs) | Automated payroll and account checks |

### Tests

Run `npm test` for payroll calculations. With the local server running, open a second terminal in the project folder and run `npm run test:accounts`. This creates fictional local accounts and tests automatic sign-in, access restrictions, conflicting edits, logout and password handling.

### Hosting the shared version

A maintainer needs an authorized Cloudflare account. For a first deployment, install dependencies with `npm ci`, then run the following commands.

~~~sh
npx wrangler login
npx wrangler d1 create saral-paypack-prime
~~~

Replace the placeholder `database_id` in [wrangler.json](wrangler.json) with the ID returned for the database. If a database already exists, use its ID and skip creation. Keep that same ID during updates so the app continues reading the same records.

Run `npm run deploy` to create missing tables and publish the Worker. Open the URL printed by Wrangler and test with fictional records. Publishing the source to GitHub alone does not deploy the backend.

### Sign-in implementation and limits

Passwords are verified with PBKDF2-SHA-256, a unique random salt and 600,000 iterations. The app accepts any nonempty password. Session cookies use `HttpOnly` and `SameSite=Strict`, with `Secure` on HTTPS. The server stores a SHA-256 fingerprint of the session token. Login and registration share a limit of 24 attempts per ten-minute window per network address.

Registration is open. Email verification, password resets, more detailed permission levels, tested backup recovery and independent review of the payroll rules are still needed before using real employee information.
