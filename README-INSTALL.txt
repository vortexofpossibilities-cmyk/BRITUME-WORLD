# BRITUME WORLD — Brave Search starter

This package adds an in-app search page and a Supabase Edge Function. It does not replace your existing App.jsx or App.css automatically.

## 1. Add the files
- Copy `src/components/SearchPage.jsx` into `src/components/`.
- Append `search-page.css` to the end of your existing `src/App.css`.
- Copy `supabase/functions/brave-search/index.ts` into the matching Supabase function folder.

## 2. Connect the page in App.jsx
Add this import:
`import SearchPage from './components/SearchPage';`

Add state inside `App()`:
`const [searchInitialQuery, setSearchInitialQuery] = useState('');`

Replace the existing `doSearch` function with:
```js
const doSearch = (value = query) => {
  const q = value.trim();
  if (!q) return;
  setQuery(q);
  setSearchInitialQuery(q);
  show('search');
};
```

In the subpage renderer, before the `page === 'chat'` branch, add:
```jsx
{page === 'search' ? (
  <SearchPage
    key={searchInitialQuery}
    initialQuery={searchInitialQuery}
    onBack={() => show('home')}
  />
) : page === 'chat' ? (
  <ChatInterface />
) : pageInfo ? (
```
Keep the remainder of the existing conditional branches unchanged, adjusting the closing parentheses as needed.

## 3. Create the Brave key
Create a Brave Search API account and generate an API key. Do not paste it into React files, GitHub, or chat.

## 4. Store the key in Supabase
In Supabase Dashboard → Edge Functions → Secrets, add:
- Name: `BRAVE_SEARCH_API_KEY`
- Value: your Brave API key

## 5. Deploy
From the project root, install/use the Supabase CLI and run:
`supabase functions deploy brave-search`

For local testing, run:
`supabase functions serve brave-search`

## Important notes
- Brave provides separate web, image, video, news and place search endpoints.
- This starter maps Shopping to general web search because the documented Brave API verticals do not include a dedicated shopping endpoint.
- The Edge Function returns provider data. It keeps the API key on the server.
- Before a public launch, add authenticated-user checks and usage/rate limits to protect API credits. CORS alone is not an access-control system.
- Search coverage depends on Brave's index and your API plan; no search engine can guarantee every page or item on the internet.
