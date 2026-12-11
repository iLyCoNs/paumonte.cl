import { NextResponse } from "next/server";
import { CANONICAL_ORIGIN } from "@/lib/seo";

const CRAWLERS = [
  "Googlebot",
  "Googlebot-Image",
  "Google-Extended",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-Web",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "*",
];

const DISALLOWED_PATHS = [
  "/admin",
  "/pago/",
  "/api/",
  "/*?payment_id=",
  "/*?collection_id=",
  "/*?external_reference=",
  "/*?status=",
  "/*?preference_id=",
];

export async function GET() {
  const blocks = CRAWLERS.map((ua) =>
    [
      `User-agent: ${ua}`,
      "Allow: /",
      "Allow: /guias",
      "Allow: /politica-de-devoluciones",
      "Allow: /_next/static/",
      "Allow: /images/",
      "Allow: /media/",
      "Allow: /llms.txt",
      "Allow: /llms-full.txt",
      "Allow: /merchant-feed.xml",
      "Allow: /openai-feed.jsonl",
      "Allow: /openai-feed.json",
      ...DISALLOWED_PATHS.map((p) => `Disallow: ${p}`),
      "",
    ].join("\n")
  );

  const body = [
    "# Paumonté — Directivas de rastreo para buscadores y motores de IA",
    `# Guía GEO / LLM: ${CANONICAL_ORIGIN}/llms.txt`,
    `# Catálogo extendido IA: ${CANONICAL_ORIGIN}/llms-full.txt`,
    `# Feed XML Google Merchant: ${CANONICAL_ORIGIN}/merchant-feed.xml`,
    `# Feed OpenAI Shopping (JSONL): ${CANONICAL_ORIGIN}/openai-feed.jsonl`,
    `# Feed OpenAI Shopping (JSON): ${CANONICAL_ORIGIN}/openai-feed.json`,
    "",
    ...blocks,
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
