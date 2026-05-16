// Agent module — lightweight until AI gateway is configured

export async function triageContact(message: string) {
  // Simple keyword-based triage until AI is connected
  const lower = message.toLowerCase();
  const urgent = lower.includes("urgente") || lower.includes("urgent") || lower.includes("subito") || lower.includes("asap");
  return JSON.stringify({
    urgent,
    category: urgent ? "urgent" : "general",
    summary: message.slice(0, 120),
    reply: urgent
      ? "Messaggio ricevuto come urgente. Ti ricontatteremo il prima possibile."
      : "Messaggio ricevuto. Ti risponderemo al più presto.",
  });
}
