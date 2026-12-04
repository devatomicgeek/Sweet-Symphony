# Sweet Symphony v0.9.10

Sweet Symphony is a static cookie shop hosted on GitHub Pages. Firebase Firestore stores orders and lets staff update their status. EmailJS sends store alerts and customer confirmations.

## Setup and deployment

No environment variables or build step are required. This project uses the public settings in `firebase-config.js` and `emailjs-config.js`. Keep passwords and private keys out of the website and ZIP. For a fresh Firebase project, enable Anonymous and Google sign-in and provision a super admin.

1. Publish the included `firestore.rules` in the existing Firebase project's **Firestore Database → Rules** before deploying the website. The rules support checkout and status updates from v0.9.8.4 while the website is being updated.
2. Publish the ZIP contents to the configured GitHub Pages source. Confirm checkout shows a **Track my order** link. Orders placed before this release retain their staff workflow and have no tracking link.
3. In EmailJS, edit the existing second template (ID `sweet_order_status`) and name it **Sweet Symphony Customer Confirmation**. Replace its content using `emailjs-customer-confirmation.html.txt` in the Code Editor. Set the subject to `Sweet Symphony | We received order {{order_number}}`, **To Email** to `{{confirmation_recipient}}`, and **From Name** to Sweet Symphony. Use the default sender and leave Reply To, CC and BCC blank. Keep the store's New Order template pointed at its fixed inbox. Consider enabling the template setting **Do not save private data** for the customer confirmation so tracking links and recipients are omitted from the EmailJS history.
4. In the deployed **Email Preferences** page, enable EmailJS and select **New orders** and **Customer confirmations**, then save. Keep customer confirmations disabled until the second template is configured.
5. Place two test orders with inboxes you control. Verify each confirmation has its own link, each link opens in a signed-out browser and shows its own reference and Pending status, changing one order to Ready leaves the other Pending, and invalid links show no order. Confirm both store alerts arrive.

A tracking link acts like a key. Anyone who has the full link can view that order's number and status. The tracking record contains no customer details, and Firestore disallows listing the tracking collection. Staff status changes update the order and tracking record together.

EmailJS delivery is best-effort and the checkout page also provides the tracking link. With both alerts enabled, each order normally uses two requests of the free plan's 200 monthly requests. Browser-based EmailJS accepts client-supplied values, including the confirmation recipient, and cannot independently prove the submission came from a completed checkout.

## v0.9.10 changelog

- Added individual ivory order cards with burgundy borders and prominent references and totals. Status and archive controls sit below the details on smaller screens.
- Made the tracking page more compact, with a prominent status badge, a bold order number and nearby refresh controls.
- For an existing v0.9.9 deployment, publish the site files using the existing GitHub Pages setup. Firebase rules and EmailJS settings from v0.9.9 are already compatible.

## v0.9.9 changelog

- Added a private tracking link and a branded customer confirmation template with the order number, current status, items, and total.
- Kept the store's new-order alert and replaced the optional status-change email with the customer confirmation setting.
- Kept staff status updates for existing orders and added atomic updates for new tracking records.
