# Skambordix Skate Shop

The storefront is static HTML, CSS, and JavaScript. Firebase Authentication manages accounts, and Cloud Firestore stores customer profiles, admin-added products, and orders. GitHub Pages can host the site files; it is not the database.

## Firebase setup

1. The client configuration in `js/firebase.js` points to the `Skate` Firebase project (`skate-dc67d`, web app `Skatw`). The configuration was copied from that project's registered web app.
2. In Firebase Authentication, enable the Email/Password sign-in provider.
3. In Authentication settings, authorize your development host (such as `localhost`) and your GitHub Pages host (`<username>.github.io`).
4. Create a Cloud Firestore database.
5. Firestore access rules are in `firestore.rules`. They restrict customer orders and profiles to their owner; only the verified `joshuagonzales840@gmail.com` account can access store-wide data or change products and order status.
6. Serve the project over HTTP/HTTPS (not `file://`). Register and verify `joshuagonzales840@gmail.com`, then sign out and sign in again to activate administrator access.

The starter catalog, including the distinct product images bundled in `img/`, is listed in `js/shop.js`. Identical copies of the same uploaded image are listed once; decorative and lifestyle images are not treated as products. Starter prices remain placeholders and should be updated in the admin dashboard. Products added from the admin dashboard and all orders are stored in Firestore and shared across visitors. Cart contents remain local to the visitor's browser.

## Order confirmation emails

Order emails use EmailJS from the checkout page. The free EmailJS plan currently advertises 200 requests per month and says no credit card is required. This is a browser-based, low-volume solution; it is less protected from abuse than a server-side mail service. Checkout only displays “sent” after EmailJS returns success. The customer recipient is the editable email entered at checkout; the connected EmailJS service controls the sender. A second order notification is sent to the store mailbox configured as `adminEmail` in `js/email-config.js`.

To enable delivery:

1. Connect a sender service under EmailJS Email Services and verify it before relying on it for customer orders. The active service is currently Gmail (`service_985a455`); the GoDaddy SMTP service is not active because its authentication is failing.
2. Create an email template. Set **To Email** to `{{to_email}}`, the subject to `Order confirmation - {{order_id}}`, and the body to include `{{customer_name}}` and `{{order_details}}`.
3. Copy the EmailJS public key, active service ID, and template ID into `js/email-config.js`. These are browser-side identifiers; do not put mailbox passwords, SMTP credentials, OAuth tokens, or EmailJS private keys in the file.
4. Restrict the EmailJS account to the store's allowed website origins if that option is available. Do not use the public-key approach for high-volume or sensitive transactional mail.
5. Reload checkout and place a test order. The order success screen reports whether EmailJS accepted the send; check the EmailJS dashboard and the recipient's spam folder if it fails.

Firebase order storage remains separate from email delivery. Firebase's Trigger Email extension is not used because installing it requires a billing-enabled Firebase project.

## Payments

Cash on Delivery is enabled. GCash/PayMongo is intentionally unavailable: a static browser app cannot securely verify payment or protect a payment secret. Do not mark online payments paid from client-side code; connect a trusted payment backend before enabling it.
