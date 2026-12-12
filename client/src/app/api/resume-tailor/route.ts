import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

export async function POST(req: NextRequest) {
  try {
    const {
      jobTitle,
      company,
      requiredSkills = [],
      candidateName = "Candidate",
      candidateSkills = [],
      experience = "0-2 Yrs",
    } = (await req.json()) as {
      jobTitle?: string;
      company?: string;
      requiredSkills?: string[];
      candidateName?: string;
      candidateSkills?: string[];
      experience?: string;
    };

    if (!jobTitle) {
      return NextResponse.json(
        { success: false, error: "Job title is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Create tailored job application assets for ${candidateName} (${experience}) applying for "${jobTitle}" at "${company || "the company"}".
Required Skills: ${requiredSkills.join(", ") || "Software Development"}
Candidate Skills: ${candidateSkills.join(", ") || "Full Stack, Problem Solving"}

Provide:
1. 3 strong resume summary/impact bullets aligned to the role.
2. A crisp, professional coverLetter (max 120 words).`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tailoredBullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                coverLetter: { type: Type.STRING },
              },
              required: ["tailoredBullets", "coverLetter"],
            },
          },
        });

        return NextResponse.json({
          success: true,
          provider: "gemini",
          data: JSON.parse(response.text || "{}"),
        });
      } catch (err) {
        console.warn("Gemini resume-tailor failed, using local fallback:", err);
      }
    }

    const skillsStr = requiredSkills.slice(0, 4).join(", ") || "core domain skills";
    const coverLetter = `Dear Hiring Team at ${company || "your company"},\n\nI am excited to apply for the ${jobTitle} role. With hands-on experience in ${skillsStr}, I have delivered reliable, scalable solutions focused on measurable outcomes.\n\nI would welcome the opportunity to contribute to ${company || "your team"}.\n\nSincerely,\n${candidateName}`;

    return NextResponse.json({
      success: true,
      provider: "local-fallback",
      data: {
        tailoredBullets: [
          `Built production-ready workflows for ${jobTitle} using ${skillsStr}.`,
          `Collaborated across product and engineering teams to ship high-impact features on schedule.`,
          `Improved system reliability and performance through clean architecture and automated testing.`,
        ],
        coverLetter,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Tailoring failed" },
      { status: 500 }
    );
  }
}
