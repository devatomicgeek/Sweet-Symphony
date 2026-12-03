# Sweet Symphony v0.9.8.4

Sweet Symphony is a static cookie storefront with Firestore checkout and Google-authenticated admin pages for products, orders, users, and email preferences. It runs on GitHub Pages.

## Setup

- Use the existing Firebase project. A fresh setup requires Google and Anonymous sign-in in Firebase Authentication, a super admin account, and the included Firestore rules.
- No environment variables or build step are required. The browser uses public Firebase settings in `firebase-config.js` and the EmailJS `publicKey`, `serviceId`, `newOrderTemplateId`, and `statusTemplateId` in `emailjs-config.js`.
- Both EmailJS templates use the connected Gmail service and send to the fixed inbox configured in EmailJS. To switch recipients, update **To Email** in both dashboard templates. If changing senders produces a new Service ID, update `emailjs-config.js` before publishing.
- Keep private keys, passwords, and Firebase service account files outside the project.

## Deploy and verify

1. Publish the ZIP contents to the repository’s configured GitHub Pages source, preserving the folder structure.
2. Open `email-settings.html` as super admin. Enable EmailJS notifications, select **New orders** and **Order status changes**, and save preferences.
3. Submit a test order, then change its status in Orders. Check the EmailJS activity and Gmail inbox for both alerts.

The EmailJS free plan provides two templates and 200 requests per month. Firestore saves orders and status changes before the website attempts email delivery.

## v0.9.8.4 changelog

- Configured the public EmailJS settings for Gmail and both Sweet Symphony templates.
- Updated the version on the Email Settings page and the version on EmailJS-related imports.
- Both templates returned HTTP 200 in EmailJS dashboard tests with sample data.
