# BRITUME WORLD — frontend foundation

This is the first frontend project package for BRITUME WORLD. It uses React + Vite and includes Capacitor configuration as the starting point for an Android build.

## Included in this ZIP
- BRITUME WORLD home screen with a deep white neumorphism visual style
- Six shortcuts in one horizontal row: Chat, Sell, Create, Reels, Browser and Private
- Search UI that opens web search results
- Browser address/search field that opens a website or search in a new tab
- Weather and load-shedding location entry screens (provider integration still required)
- Settings screen with an app-lock setup placeholder
- Saved items, profile, and bottom navigation screens
- User-provided world image included as a home-page visual
- Capacitor configuration for a future Android package

## Run the web project
1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open a terminal in the `britume-world` folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL printed by Vite.

## Android preparation
After installing dependencies, Android Studio and the Android SDK are required. Run:

```bash
npm run android:add
npm run android:sync
npm run android:open
```

## Important current limitations
- Supabase is not connected yet. There are no real accounts, cross-device profiles, live chats, marketplace listings, uploads, or saved cloud data.
- Weather needs a weather-data provider and API configuration.
- Load-shedding requires reliable utility or country-specific schedule sources. It cannot be offered accurately for every location without data.
- The web browser screen opens sites in a new browser tab. Many websites block being embedded inside another website. A full in-app Android browser needs a native browser/WebView implementation and additional testing.
- Search currently opens Google search results in a new tab. BRITUME-branded search results require a search API/provider integration and its terms/costs to be reviewed.
- The app-lock control is a visual/demo placeholder, not actual device-level security. Android biometric/PIN protection must be implemented natively before release.
- Private mode is currently a navigation placeholder, not a guaranteed private browsing session.
- Chat, Sell, Create and Reels have starter screens, not production backend functionality.

Do not publish this prototype as a finished product. Connect and test the required services and security features first.
