const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Exercise = {
  id: number;
  type: "multiple_choice" | "word_bank" | "match_pairs" | "fill_blank" | "type_answer";
  prompt: string;
  data: { choices?: string[]; words?: string[]; left?: string[]; right?: string[]; sentence?: string };
};

export type Answer = { value?: string; pairs?: Record<string, string> };

export async function post<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.detail ?? "Request failed");
  return json;
}
export async function get<T>(path: string): Promise<T> {
  const res = await fetch(BASE + path, { cache: "no-store" });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}