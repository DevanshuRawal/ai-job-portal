import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  ExamQuestion,
  evaluateFallbackCodingExam,
  generateFallbackCodingExam,
} from "@/lib/campusExam";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "generate" | "evaluate";
      language?: string;
      topic?: string;
      questions?: ExamQuestion[];
      answers?: Record<number, string>;
    };

    const action = body.action || "generate";
    const language = body.language || "Java";
    const topic = body.topic || "DSA & Coding";

    if (action === "generate") {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        try {
          const ai = new GoogleGenAI({ apiKey });
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Create a 5-question coding placement exam in ${language} on "${topic}".
Strictly follow this difficulty sequence:
- Question 1: Easy
- Question 2: Medium
- Question 3: Medium
- Question 4: Hard
- Question 5: Hard
For each question provide id (1..5), title, difficulty ("Easy"|"Medium"|"Hard"), prompt, sampleInput, sampleOutput, and starterCode in ${language}.`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.NUMBER },
                        title: { type: Type.STRING },
                        difficulty: { type: Type.STRING },
                        prompt: { type: Type.STRING },
                        sampleInput: { type: Type.STRING },
                        sampleOutput: { type: Type.STRING },
                        starterCode: { type: Type.STRING },
                      },
                      required: [
                        "id",
                        "title",
                        "difficulty",
                        "prompt",
                        "sampleInput",
                        "sampleOutput",
                        "starterCode",
                      ],
                    },
                  },
                },
                required: ["questions"],
              },
            },
          });
          const parsed = JSON.parse(response.text || "{}") as {
            questions?: ExamQuestion[];
          };
          if (Array.isArray(parsed.questions) && parsed.questions.length === 5) {
            return NextResponse.json({
              success: true,
              provider: "gemini",
              questions: parsed.questions,
            });
          }
        } catch (err) {
          console.warn("Gemini campus-exam generate failed, using fallback:", err);
        }
      }

      return NextResponse.json({
        success: true,
        provider: "fallback",
        questions: generateFallbackCodingExam(language, topic),
      });
    }

    if (action === "evaluate") {
      const questions = body.questions || [];
      const answers = body.answers || {};
      const apiKey = process.env.GEMINI_API_KEY;

      if (apiKey && questions.length > 0) {
        try {
          const ai = new GoogleGenAI({ apiKey });
          const submissionsText = questions
            .map(
              (q, i) =>
                `Q${i + 1} [${q.difficulty}] ${q.title}\nPrompt: ${q.prompt}\nCandidate Code:\n${
                  answers[i] || "(No answer)"
                }`
            )
            .join("\n\n---\n\n");

          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Evaluate this ${language} coding exam. Score each question out of 20 (total 100), detect whether any answer appears copied/AI-generated boilerplate (aiSuspected boolean), and give concise feedback.\n\n${submissionsText}`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallScore: { type: Type.NUMBER },
                  aiRiskSummary: { type: Type.STRING },
                  questionResults: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.NUMBER },
                        title: { type: Type.STRING },
                        difficulty: { type: Type.STRING },
                        score: { type: Type.NUMBER },
                        passed: { type: Type.BOOLEAN },
                        aiSuspected: { type: Type.BOOLEAN },
                        feedback: { type: Type.STRING },
                      },
                      required: [
                        "id",
                        "title",
                        "difficulty",
                        "score",
                        "passed",
                        "aiSuspected",
                        "feedback",
                      ],
                    },
                  },
                },
                required: ["overallScore", "aiRiskSummary", "questionResults"],
              },
            },
          });

          const parsed = JSON.parse(response.text || "{}");
          if (Array.isArray(parsed.questionResults)) {
            return NextResponse.json({
              success: true,
              provider: "gemini",
              report: parsed,
            });
          }
        } catch (err) {
          console.warn("Gemini campus-exam evaluate failed, using fallback:", err);
        }
      }

      return NextResponse.json({
        success: true,
        provider: "fallback",
        report: evaluateFallbackCodingExam(questions, answers),
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Exam API error" },
      { status: 500 }
    );
  }
}
