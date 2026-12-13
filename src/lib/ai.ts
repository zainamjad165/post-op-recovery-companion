import { getDemoTranslation, type RecoveryTranslation } from "./recovery";

export async function translateDischargeNotes(notes: string): Promise<RecoveryTranslation> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return getDemoTranslation(notes);

  const baseUrl = process.env.AI_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.AI_MODEL ?? "gpt-4o-mini";
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content:
            "Rewrite the supplied postoperative discharge note in calm, plain language. Return JSON with summary (string) and actions (array of 3 to 8 strings). This is translation, not diagnosis or medical advice. Preserve medication names, doses, timing, restrictions, thresholds, and contact details exactly as written; never invent, omit, adjust, or recommend medicines or treatment. If details are unclear or missing, say to check the original prescription/discharge paperwork or ask the care team. Do not create a personalized day-by-day plan. End the summary with: 'If you have trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion, call emergency services now.'",
        },
        { role: "user", content: notes },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`AI provider returned ${response.status}. Check your AI settings and try again.`);
  }
  const payload: unknown = await response.json();
  const content = getMessageContent(payload);
  const parsed: unknown = JSON.parse(content);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("summary" in parsed) ||
    typeof parsed.summary !== "string" ||
    !("actions" in parsed) ||
    !Array.isArray(parsed.actions) ||
    parsed.actions.length < 1 ||
    !parsed.actions.every((item: unknown) => typeof item === "string")
  ) {
    throw new Error("The AI provider returned an invalid translation. Please try again.");
  }
  return {
    summary: parsed.summary.slice(0, 2000),
    actions: parsed.actions.slice(0, 8).map((item: string) => item.slice(0, 500)),
    source: "live",
  };
}

function getMessageContent(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "choices" in payload &&
    Array.isArray(payload.choices) &&
    payload.choices.length > 0
  ) {
    const choice: unknown = payload.choices[0];
    if (
      typeof choice === "object" &&
      choice !== null &&
      "message" in choice &&
      typeof choice.message === "object" &&
      choice.message !== null &&
      "content" in choice.message &&
      typeof choice.message.content === "string"
    ) {
      return choice.message.content;
    }
  }
  throw new Error("The AI provider returned an unexpected response.");
}
