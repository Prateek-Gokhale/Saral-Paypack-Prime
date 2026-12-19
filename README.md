# Saral PayPack Prime

[**Open the live demo**](https://prateek-gokhale.github.io/Saral-Paypack-Prime/)

The GitHub Pages demo starts with fictional employees. Changes stay in IndexedDB in the current browser profile and are lost if you clear site data. Use sample information only. The demo has no shared backend or user accounts. The Node.js version below uses a separate local SQLite database.

Saral Paypack Prime Payroll Software is a local web prototype for exploring Indian payroll workflows. It includes employee profiles, attendance, salary editing, multilingual payslips, interactive reports and Excel exports. The app uses Node.js, SQLite and browser-native JavaScript.

![Dashboard showing the December 2026 sample payroll](docs/dashboard.png)

## Quick start

Install Node.js 22.13 or newer, then run the following commands.

~~~sh
git clone https://github.com/Prateek-Gokhale/Saral-Paypack-Prime.git
cd Saral-Paypack-Prime
npm start
~~~
Open [the dashboard](http://127.0.0.1:4271). On Windows you can also launch the app with `start.cmd`. No npm install or network connection is required. Close the server console to stop. Run npm test for calculation tests.

The dashboard uses the supplied PNG as the reference for layout, colors, logo and icon assets. Other screens follow the same theme. Company names, licence details and the title-bar path are display samples. The local database payroll.sqlite is generated on first run. The default company has 788 fictional employees. December 2026 uses 18 December as its reference date. Other months use their first day.

## Try a payroll run

1. Select New Month and open a period. Use Employee to search, add staff, review Employee 360° or change master records. JSON import appends employees in one batch. Use the sample from Import employees.
2. Use Leave Summary to select a person and enter one monthly leave start date, paid leave and unpaid days. The calendar lists employee events. Holidays are managed separately.
3. Use Salary Editor to select an employee. Enter monthly adjustments and save. Rates default to the employee master. Monthly overrides affect that period. Open Pay Slip, select one or two languages, edit captions, then print or save as PDF. Regional fonts must be available on your device. The basic phonetic helper converts Latin input as you type, with aa, ee and oo for long vowels. Review spellings before using.
4. Use Report Writer to choose columns. Analyzer offers groupings, comparison with another created month, bar drill-down and exports. Use Excel to retain leading zeroes. F2, F4, F6, F7 and F8 open quick actions. Ctrl+K searches menus and employees.
5. Review the processing checklist and lock attendance or the month. A month lock snapshots the employee master. Unlocked months reflect current master changes. Unlocking discards the snapshot. Back up first. Backup downloads unencrypted JSON. For a restorable file copy payroll.sqlite while the server is stopped. JSON restore is not included.

## Scope and assumptions

This is an independent local prototype based on one screenshot and five release-note pages. The original 700+ screens, RPP file format, proprietary formulas and vendor systems were unavailable. The Windows taskbar is outside the app. Minimise and Exit show a resume dialog. The toolbar works in a browser.

The sample formula prorates basic salary using calendar days, adds 40% HRA and 10% allowance, adds earnings and subtracts entered deductions. PF and ESI are illustrative employee-side calculations. Enter earned and theoretical PF earnings together for the release-note example with the employee PF cutoff. Additional higher pension is displayed separately. TDS, PT, loans, settlements and similar items are manual amounts. Checklist controls record review status. The app does not compute tax liability, validate eligibility, file statutory returns, produce authorized bank payment files or verify regulatory compliance.

Analyzer entries share a pivot engine over available monthly data. Some named reports are alternate views of the same measure. The model does not implement daily time clocks, automatic leave accrual, increment schedules, instalment ledgers, complete SecuFam workflows, multi-field bonus templates or legacy desktop integrations. No performance claims from the release notes have been verified.

Chat and attachments stay in the local database. Mail opens a draft in the default mail client or stores it locally. No SMTP, remote support, video library, AI service or live user presence is connected. Regional captions and phonetic input are limited starting points, not a dictionary IME.

Use fictional data only. The loopback server assumes a single local ADMIN and has no authentication, role separation, encryption at rest or production audit controls. Do not expose it on a network or use it for live payroll. Production use requires security and privacy review, verified payroll rules, reconciliation, access controls, backup and restore testing, and appropriate rights for the supplied branding.


The static demo is published from the gh-pages branch. Run `node build-demo.cjs` from the project root to generate its files in `../work/site`. Publish the generated static assets to that branch after testing.
