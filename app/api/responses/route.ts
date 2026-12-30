import { getDb } from "../../../db";
import { surveyResponses } from "../../../db/schema";

const required = ["ageRange", "relationshipStatus", "parentStatus", "attendance"] as const;

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { answers?: Record<string, unknown>; startedAt?: number; website?: string };
    if (payload.website) return Response.json({ responseId: "received" }, { status: 201 });
    if (!payload.startedAt || Date.now() - payload.startedAt < 4000) return Response.json({ error: "Please take a little more time to complete the survey." }, { status: 400 });
    const answers = payload.answers || {};
    for (const field of required) if (typeof answers[field] !== "string" || !String(answers[field]).trim()) return Response.json({ error: "A required answer is missing." }, { status: 400 });
    const answersJson = JSON.stringify(answers);
    if (answersJson.length > 50000) return Response.json({ error: "The response is too large." }, { status: 413 });
    const responseId = `CS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    await getDb().insert(surveyResponses).values({ responseId, ageRange: String(answers.ageRange), relationshipStatus: String(answers.relationshipStatus), parentStatus: String(answers.parentStatus), attendance: String(answers.attendance), answersJson });
    return Response.json({ responseId }, { status: 201 });
  } catch (error) {
    console.error("survey submission failed", error);
    return Response.json({ error: "We couldn’t save your response. Please try again." }, { status: 500 });
  }
}
