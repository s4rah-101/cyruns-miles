# Putting the new CYRUNS Miles site live

The site is plain HTML, CSS, JS and images. It needs no database or server code of its own.

## 1. Upload the website files

Upload everything inside `cyruns-miles-website.zip` (the built site) to the web root of **miles.cyruns.com**, replacing the old `index.html` and `assets` files.

**Keep the existing `mail/` folder on the server.** The enquiry forms send to the same mailer the old site used:

- `mail/enquiry.php`: the Contact page form
- `mail/event_enquiry.php`: the "Plan this race trip" form on each race page

The mailer emails each enquiry to the CYRUNS team, just as before.

## 2. Check it

1. Open a race page and send a test enquiry. You should see "Thank you!" and the team should receive the email.
2. Send a test from the Contact page as well.

If the mailer can't be reached, visitors are offered WhatsApp and email with their enquiry already filled in, so no enquiry is lost.

## Updating races

Races come from the Events list in WordPress on cyruns.com. Only events set to show on Miles appear. After you add or edit an event, rebuild the site and upload it again:

```
npm install
npm run build      # creates the dist/ folder; upload its contents
```

`npm run snapshot` saves a backup copy of the events. The site uses this copy only when WordPress can't be reached during a build.
