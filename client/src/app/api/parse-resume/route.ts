import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const resumeSchema = {
  type: Type.OBJECT,
  properties: {
    fullName: { type: Type.STRING },
    email: { type: Type.STRING },
    phone: { type: Type.STRING },
    experienceYears: { type: Type.NUMBER },
    skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    education: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    summary: { type: Type.STRING },
  },
  required: ["fullName", "skills", "experienceYears", "summary"],
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Resume file is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const bytes = await file.arrayBuffer();
      const base64Data = Buffer.from(bytes).toString("base64");

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: file.type || "application/pdf",
            },
          },
          "Extract candidate profile details from this resume accurately according to the schema.",
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: resumeSchema,
        },
      });

      const parsedProfile = JSON.parse(response.text || "{}");
      return NextResponse.json({ success: true, provider: "gemini", data: parsedProfile });
    }

    // Fallback to local FastAPI ai-service when GEMINI_API_KEY is not set
    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const internalKey = process.env.AI_INTERNAL_API_KEY || "internal-ai-dev-key";
    const forwardForm = new FormData();
    forwardForm.append("file", file, file.name);

    const localRes = await fetch(`${aiServiceUrl}/ai/parse-resume-pdf`, {
      method: "POST",
      headers: { "x-internal-key": internalKey },
      body: forwardForm,
    });

    if (!localRes.ok) {
      const errData = (await localRes.json().catch(() => ({}))) as { detail?: string };
      return NextResponse.json(
        { success: false, error: errData.detail || "Failed to parse resume." },
        { status: localRes.status }
      );
    }

    const localData = (await localRes.json()) as {
      skills?: string[];
      experience_years?: number;
      education?: string[];
      summary?: string;
    };

    return NextResponse.json({
      success: true,
      provider: "local-ai-service",
      data: {
        fullName: "Candidate",
        email: "",
        phone: "",
        experienceYears: localData.experience_years ?? 0,
        skills: localData.skills ?? [],
        education: localData.education ?? [],
        summary: localData.summary ?? "",
      },
    });
  } catch (error) {
    console.error("Resume parsing error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to parse resume." },
      { status: 500 }
    );
  }
}
