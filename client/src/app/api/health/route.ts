import { NextResponse } from "next/server";

async function checkServiceHealth(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(1500),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET() {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
  const backendHealthUrl = apiUrl.replace(/\/api\/v1\/?$/, "/health");
  const aiServiceHealthUrl =
    process.env.AI_SERVICE_URL?.replace(/\/?$/, "/health") || "http://localhost:8000/health";

  const [backendConnected, aiServiceConnected] = await Promise.all([
    checkServiceHealth(backendHealthUrl),
    checkServiceHealth(aiServiceHealthUrl),
  ]);

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    config: {
      geminiApiKeyConfigured: hasGeminiKey,
      apiUrlConfigured: Boolean(process.env.NEXT_PUBLIC_API_URL),
      backendConnected,
      aiServiceConnected,
    },
  });
}
