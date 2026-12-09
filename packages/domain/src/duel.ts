import { z } from "zod";

export const DuelChallengePayloadSchema = z.object({
  v: z.literal(1),
  challengerName: z.string().trim().min(1).max(40),
  wordIds: z.array(z.string().trim().min(1).max(64)).min(3).max(10),
  challengerScore: z.number().int().min(0).max(10).optional(),
  createdAt: z.string().min(10).max(40),
});

export type DuelChallengePayload = z.infer<typeof DuelChallengePayloadSchema>;

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(b64: string): string {
  const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Gera um código compacto compartilhável (e link vocabulando://duel?c=...)
 * para um duelo rápido de 5 palavras entre amigos.
 */
export function encodeDuelChallenge(input: {
  challengerName: string;
  wordIds: string[];
  challengerScore?: number;
  createdAt?: string;
}): string {
  const payload = DuelChallengePayloadSchema.parse({
    v: 1,
    challengerName: input.challengerName.trim() || "Estudante",
    wordIds: input.wordIds.slice(0, 5),
    challengerScore: input.challengerScore,
    createdAt: input.createdAt ?? new Date().toISOString(),
  });
  return `VOC-${toBase64Url(JSON.stringify(payload))}`;
}

/**
 * Decodifica e valida estritamente um código ou link `vocabulando://duel?c=...`.
 * Retorna `null` se inválido.
 */
export function decodeDuelChallenge(rawInput: string): DuelChallengePayload | null {
  try {
    const trimmed = rawInput.trim();
    if (!trimmed) return null;

    let code = trimmed;
    const matchUrl = trimmed.match(/[?&]c=([A-Za-z0-9_-]+)/);
    if (matchUrl?.[1]) {
      code = matchUrl[1];
    } else {
      const matchToken = trimmed.match(/VOC-([A-Za-z0-9_-]+)/);
      if (matchToken?.[1]) {
        code = matchToken[1];
      }
    }
    if (code.startsWith("VOC-")) code = code.slice(4);

    const parsed = JSON.parse(fromBase64Url(code)) as unknown;
    const result = DuelChallengePayloadSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
