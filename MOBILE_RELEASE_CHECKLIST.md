# Mobile release checklist

These items require changes to the website backend and are not bypassed by the mobile client:

- Create user listings as draft or pending payment, not active.
- Force public listing queries to active, unexpired records; permit `status=all` only for the authenticated owner.
- Prevent listing owners from changing `status` or `is_featured`.
- Add a supported bearer-token/rotating-refresh contract for production mobile authentication, or formally support and test the native cookie contract.
- Add secure Google and password-reset mobile callbacks with validated return URLs and state/PKCE.
- Verify ad ownership in `PATCH /api/ads` and persist a reliable sponsored media type.
- Enforce verified/completed transactions before review creation if that remains product policy.
- Sanitize story HTML server-side.
- Align website presigned-upload clients with the API's `upload_url` and `public_url` response names.

Before store submission, also test cookies across process termination, upload every allowed file type/size boundary, payment approval polling, owner-only mutations, and an administrator login rejection on physical Android and iOS devices.

Location/email regression checks:

- Create and edit each of the four categories with an address and Google Maps pin link; confirm `google_maps_url` persists through POST/PATCH and reload.
- Open a user-created and administrator-created listing's map button on Android and iOS; confirm the saved pin opens, the raw URL is hidden, and older listings without a pin do not open an address search.
- Request a password-reset email in the app, complete the website link, and sign back in with the new password.
- Verify registration/resend, password-reset and notification emails have `SLbooking <contact@slbooking.lk>` as the website-configured sender. This cannot be configured or verified by changing the mobile app's support address.
