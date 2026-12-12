
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const endpoints: Record<string, string> = {
  web: "https://api.search.brave.com/res/v1/web/search",
  images: "https://api.search.brave.com/res/v1/images/search",
  videos: "https://api.search.brave.com/res/v1/videos/search",
  news: "https://api.search.brave.com/res/v1/news/search",
  places: "https://api.search.brave.com/res/v1/local/place_search",
  shopping: "https://api.search.brave.com/res/v1/web/search",
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const apiKey = Deno.env.get("BRAVE_SEARCH_API_KEY");

    if (!apiKey) {
      return jsonResponse({
        error: "BRAVE_SEARCH_API_KEY is missing from Supabase Secrets.",
      }, 503);
    }

    const body = await req.json();

    // Accept both names to match the frontend and older requests.
    const q = typeof body.query === "string"
      ? body.query.trim()
      : typeof body.q === "string"
        ? body.q.trim()
        : "";

    const category =
      typeof body.category === "string" ? body.category : "web";

    const country =
      typeof body.country === "string" ? body.country : "ALL";

    const count = Math.min(
      Math.max(Number(body.count) || 20, 1),
      20,
    );

    if (!q || q.length > 300) {
      return jsonResponse({
        error: "Enter a search query between 1 and 300 characters.",
      }, 400);
    }

    const endpoint = endpoints[category] || endpoints.web;

    const params = new URLSearchParams({
      q,
      country,
      search_lang: "en",
    });

    if (category !== "places") {
      params.set("count", String(count));
    }

    if (category === "web" || category === "shopping") {
      params.set("safesearch", "moderate");
      params.set("spellcheck", "true");
    }

    if (category === "shopping") {
      params.set("q", `${q} products`);
    }

    const response = await fetch(
      `${endpoint}?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-Subscription-Token": apiKey,
        },
      },
    );

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Brave API error:", response.status, payload);

      return jsonResponse({
        error:
          payload?.message ||
          payload?.error ||
          `Brave Search returned HTTP ${response.status}.`,
      }, response.status);
    }

    return jsonResponse(payload);
  } catch (error) {
    console.error("BRITUME Search error:", error);

    return jsonResponse({
      error: error instanceof Error
        ? error.message
        : "Unexpected search error.",
    }, 500);
  }
});
