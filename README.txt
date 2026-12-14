# MEC Website Demo (HTML, CSS and JavaScript)

## Run locally
1. Extract the ZIP.
2. Open `index.html` in Chrome, Firefox or another modern browser.
3. Internet is needed for the Google Fonts and remote Unsplash photos. The website itself runs without a server.

## Demo administrator
- Username: `admin`
- Password: `mecdemo2026`
- Select **Admin** in the public navigation.

## Working demo features
- Responsive public pages: Home, About, Our Focus, News & Media, Contact and Join.
- Membership form with phone, alternative phone, email, preferred contact method/time and alternate/emergency contact fields.
- Date of birth validation, required-field checks and consent.
- Contact form.
- Admin dashboard with summary cards, member search, district filter, member detail view and delete.
- Contact-message read/delete.
- Media add/edit/delete and publish/draft status.
- CSV export for members and messages.
- Data persists in the same browser using localStorage.

## Important limitations
This is intentionally a front-end-only prototype. `localStorage` is not MySQL and data is not shared between devices or administrators. Clearing browser data can remove records. The demo login is visible in the JavaScript and is not security. Do not collect real national ID numbers or sensitive membership data with this version. Before production, replace demo authentication and storage with a secure PHP/MySQL backend, HTTPS, server-side validation, role permissions, audit logs, backups and a privacy notice.

## MEC content notes
Some public background copy reflects third-party published reporting on MEC's 2022 manifesto themes. It is clearly presented as background, not a current official manifesto. Confirm all party-approved wording, leadership, logo, address, telephone, email and social links with MEC before going live.
