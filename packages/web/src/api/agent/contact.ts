// Contact classification — simple keyword-based until AI tools are configured

const URGENT_WORDS = ["urgente", "urgent", "subito", "today", "asap", "problema", "errore", "bug", "reclamo", "scadenza"];

export function classifyContact(message: string) {
  const text = message.toLowerCase();
  const urgent = URGENT_WORDS.some((w) => text.includes(w));
  const category = text.includes("match")
    ? "match_report"
    : text.includes("coach") || text.includes("allenatore")
      ? "coach"
      : text.includes("report")
        ? "scouting_report"
        : text.includes("contatto") || text.includes("contact")
          ? "contact"
          : "faq";
  return { urgent, category };
}
