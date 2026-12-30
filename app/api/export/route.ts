import { env } from "cloudflare:workers";

function cell(value: unknown) {
  const text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const configuredKey = (env as unknown as Record<string, string>).EXPORT_KEY;
  const suppliedKey = new URL(request.url).searchParams.get("key");
  if (!configuredKey || suppliedKey !== configuredKey) return Response.json({ error: "Not authorized" }, { status: 401 });
  const result = await env.DB.prepare("SELECT response_id, created_at, answers_json FROM survey_responses ORDER BY id ASC").all<{ response_id: string; created_at: string; answers_json: string }>();
  const rows: Record<string, unknown>[] = result.results.map((r) => ({ responseId: r.response_id, submittedAt: r.created_at, ...(JSON.parse(r.answers_json) as Record<string, unknown>) }));
  const first = ["responseId", "submittedAt", "ageRange", "relationshipStatus", "yearsSingle", "parentStatus", "attendance", "churchConnection"];
  const columns = [...first, ...Array.from(new Set(rows.flatMap((r) => Object.keys(r)))).filter((k) => !first.includes(k))];
  const csv = [columns.map(cell).join(","), ...rows.map((r) => columns.map((k) => cell(r[k])).join(","))].join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=christian-singles-survey.csv", "Cache-Control": "no-store" } });
}
