# SLbooking mobile app

The Expo/React Native client for the public-user side of SLbooking. It supports Repair Services, Lifestyle, Businesses and Lands and communicates only with the deployed Next.js API at `https://www.slbooking.lk`.

The app does not connect directly to Supabase, AWS, SMTP, OAuth providers or any administrator API. Authentication uses the platform cookie store for the HTTP-only `slb_access` and `slb_refresh` cookies. Administrator accounts are rejected and redirected to the website portal.

## Run locally

```bash
npm install
npm run android
```

A native development build is required because persistent HTTP-only cookie support uses a native module; Expo Go is not sufficient. For iOS, run `npx expo run:ios` on macOS.

The default Android build is arm64-only and self-contained: it embeds the JavaScript bundle and starts without Metro. This prevents a locally installed debug APK from remaining on the native splash screen when `localhost:8081` is unavailable.

For live development with Metro and Fast Refresh, run `npm run android:metro`. If USB networking is not established automatically, run:

```bash
E:\androidSDK\platform-tools\adb.exe reverse tcp:8081 tcp:8081
```

For an optimized internal release build, use `npm run android:standalone`. The current release build is debug-signed for internal testing; configure a private production keystore before publishing. Android output targets arm64-v8a phones; publish an Android App Bundle if Google Play must deliver additional architectures.

The optional React Native New Architecture is disabled because this Windows workspace path exceeds CMake's legacy 260-character generated-file limit when New Architecture codegen is enabled.

Set `EXPO_PUBLIC_API_URL` only when testing against another compatible Next.js API origin. Production defaults to the canonical `https://www.slbooking.lk` host to avoid redirecting native upload bodies.

## Important release limits

- Google login uses the secure `slbooking://auth/callback` deep link, PKCE/state validation and the website's one-time mobile cookie exchange. Password resets are requested in the app through the website API; users complete the reset using the website email link and return to the app to sign in. Native reset completion still requires a mobile deep-link callback.
- Listing and sponsored-ad approval remains in the website admin portal; the app only displays returned payment/ad statuses.
- Messaging polls REST endpoints and has no real-time presence, delivery indicators or push notifications.
- The app intentionally contains no admin, vehicle, tutoring, reservation, booking, guest-checkout, card-payment, ticket, dispute or cancellation-management flows.

See [MOBILE_RELEASE_CHECKLIST.md](./MOBILE_RELEASE_CHECKLIST.md) for server-side blockers that must be resolved before production release.

## Listing locations and email

All four listing categories require a listing address and an HTTPS Google Maps pin link when creating or editing. The app uses the website's `google_maps_url` field in listing POST/PATCH requests and normalizes it in listing responses, including administrator-created listings. Public detail screens display a map button that opens the saved link without rendering the URL. Older listings without a valid pin show their address and an unavailable-pin message until an owner or website administrator adds one.

Support and email guidance use `contact@slbooking.lk`. Automated verification, password-reset and notification email delivery is controlled by the shared website backend. The app uses the existing authentication endpoints and does not set the sender or contain AWS credentials. The website's sender change applies to app-triggered emails through that backend; actual delivery and From headers must be checked in a received email.
