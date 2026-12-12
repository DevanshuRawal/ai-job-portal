import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const FALLBACK_QUIZ = [
  {
    question: "Which data structure uses LIFO (Last In, First Out) ordering?",
    options: ["Queue", "Stack", "Hash Table", "Binary Heap"],
    correctOption: "Stack",
    explanation: "A Stack inserts and removes elements from the top, following Last In, First Out order.",
  },
  {
    question: "Which SQL clause is used to filter grouped rows after aggregation?",
    options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
    correctOption: "HAVING",
    explanation: "HAVING filters groups created by GROUP BY, whereas WHERE filters individual rows before grouping.",
  },
  {
    question: "What is the average time complexity of looking up a key in a Hash Map?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctOption: "O(1)",
    explanation: "Hash maps compute a bucket index directly from the key hash, giving O(1) average lookup.",
  },
  {
    question: "Which HTTP status code indicates that a user is authenticated but lacks permission?",
    options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "409 Conflict"],
    correctOption: "403 Forbidden",
    explanation: "403 Forbidden means the server understood the identity but denies access due to insufficient role permissions.",
  },
  {
    question: "If a REST API response time drops from 200ms to 50ms, what is the percentage improvement?",
    options: ["50%", "65%", "75%", "80%"],
    correctOption: "75%",
    explanation: "(200 - 50) / 200 = 150 / 200 = 75% latency reduction.",
  },
];

export async function POST(req: NextRequest) {
  try {
    const { topic = "Data Structures, SQL & Quantitative Aptitude" } = (await req.json()) as {
      topic?: string;
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate 5 placement-level multiple-choice questions for college students and freshers on the topic: "${topic}". Each question must have 4 options, the exact correctOption string matching one of the options, and a short 1-sentence explanation.`,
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
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctOption: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correctOption", "explanation"],
                },
              },
            },
            required: ["questions"],
          },
        },
      });

      return NextResponse.json({
        success: true,
        provider: "gemini",
        data: JSON.parse(response.text || "{}"),
      });
    }

    return NextResponse.json({
      success: true,
      provider: "local-bank",
      data: { questions: FALLBACK_QUIZ },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to generate quiz" },
      { status: 500 }
    );
  }
}
