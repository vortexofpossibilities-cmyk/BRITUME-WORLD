const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const endpoints: Record<string, string> = {
  web: "https://api.search.brave.com/res/v1/web/search",
  images: "https://api.search.brave.com/res/v1/images/search",
  videos: "https://api.search.brave.com/res/v1/videos/search",
  news: "https://api.search.brave.com/res/v1/news/search",
  places: "https://api.search.brave.com/res/v1/local/place_search",
  // Brave does not document a dedicated shopping vertical. Shopping uses web search.
  shopping: "https://api.search.brave.com/res/v1/web/search",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const apiKey = Deno.env.get("BRAVE_SEARCH_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Search service is not configured yet. Add the BRAVE_SEARCH_API_KEY secret in Supabase." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const q = typeof body.q === "string" ? body.q.trim() : "";
    const category = typeof body.category === "string" ? body.category : "web";
    const country = typeof body.country === "string" ? body.country : "ALL";
    const count = Math.min(Math.max(Number(body.count) || 20, 1), 20);

    if (!q || q.length > 300) {
      return new Response(JSON.stringify({ error: "Enter a search query between 1 and 300 characters." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const endpoint = endpoints[category] || endpoints.web;
    const params = new URLSearchParams({ q, count: String(count), country, search_lang: "en" });
    if (category === "web" || category === "shopping") {
      params.set("safesearch", "moderate");
      params.set("spellcheck", "true");
    }
    if (category === "places") {
      params.delete("count");
    }

    const response = await fetch(`${endpoint}?${params.toString()}`, {
      headers: {
        "Accept": "application/json",
        "X-Subscription-Token": apiKey,
      },
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.message || payload?.error || `Brave Search returned HTTP ${response.status}.`;
      return new Response(JSON.stringify({ error: message }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Shopping is a web search scoped toward product listings.
    if (category === "shopping") {
      return new Response(JSON.stringify(payload), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(payload), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected search error." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
