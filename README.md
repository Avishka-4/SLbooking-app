
  # SLbooking app Design



  ## What this is

  - Frontend UI built with **Vite + React + TypeScript**.
  - The current data/auth/reviews are mostly **mocked** (no real backend API calls yet).
  - For Android, the app is wrapped using **Capacitor** (WebView) to produce an Android Studio project + APK.

  ## Project structure (quick)

  - `src/` — React app source
    - `src/main.tsx` — entry that mounts the app
    - `src/app/App.tsx` — root component (currently renders the mobile UI)
    - `src/app/components/` — reusable components (`ui/` = shadcn/Radix primitives, `mobile/` = mobile screens)
    - `src/app/pages/` — web-style pages and routes (router definition is in `src/app/routes.ts`)
    - `src/app/contexts/` — mocked auth/admin/likes/reviews state
  - `index.html` — Vite HTML template used to boot the app
  - `dist/` — production build output created by `npm run build` (contains `dist/index.html` + bundled assets)
  - `android/` — generated Android Studio project (Capacitor)

  ## Running the code

  Run `npm i` to install the dependencies.
  Run `npm run dev` to start the development server.

  ## Build (web)

  - `npm run build` creates the production build in `dist/`.

  ## Build (Android APK)

  - `npm run cap:sync` (builds web + syncs into the Android project)
  - Open `android/` in Android Studio → Build APK
  