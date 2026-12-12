import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: NextRequest) {
  try {
    const { title, company, experience, skills } = (await req.json()) as {
      title?: string;
      company?: string;
      experience?: string;
      skills?: string | string[];
    };

    if (!title) {
      return NextResponse.json({ success: false, error: "Job title is required" }, { status: 400 });
    }

    const skillsText = Array.isArray(skills) ? skills.join(", ") : skills || "relevant technical skills";
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Write a concise, clear job description for the role of "${title}" at "${company || "our company"}" requiring ${experience || "0-2 years"} of experience and skills: ${skillsText}. Include Key Responsibilities and Required Qualifications in bullet points.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      return NextResponse.json({ success: true, provider: "gemini", description: response.text });
    }

    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const internalKey = process.env.AI_INTERNAL_API_KEY || "internal-ai-dev-key";
    const localRes = await fetch(`${aiServiceUrl}/ai/generate-jd`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-key": internalKey,
      },
      body: JSON.stringify({
        title,
        company: company || "",
        skills: Array.isArray(skills)
          ? skills
          : skillsText.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });

    if (localRes.ok) {
      const data = (await localRes.json()) as { description: string; requirements: string };
      return NextResponse.json({
        success: true,
        provider: "local-ai-service",
        description: `${data.description}\n\nRequirements:\n${data.requirements}`,
      });
    }

    return NextResponse.json({ success: false, error: "Failed to generate JD" }, { status: 500 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to generate JD" },
      { status: 500 }
    );
  }
}
