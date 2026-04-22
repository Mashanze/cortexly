// api/generate.js — Vercel Edge Function (API proxy)
// Deploy this as a Vercel serverless function to protect your Anthropic API key.
// Your frontend calls /api/generate instead of Anthropic directly.

export default async function handler(req, res) {
  // CORS headers — restrict to your domain in production
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { system, userMessage } = req.body;

  if (!system || !userMessage) {
    return res.status(400).json({ error: "Missing system or userMessage" });
  }

  // Basic rate limiting by IP (use Upstash Redis for production)
  // const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,        // ← set in Vercel dashboard
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system,
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "API error" });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error("Proxy error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
