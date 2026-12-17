import {
  formatSelectAnswer,
  type BriefingAnswers,
  type BriefingConfig,
} from "@/site/content/briefing";

const WHATSAPP_NUMBER = "5581983398018";

export function formatBriefingText(
  config: BriefingConfig,
  answers: BriefingAnswers
) {
  const lines: string[] = [`${config.whatsappTitle}`, ""];

  for (const step of config.steps) {
    const filled = step.fields.filter((field) => answers[field.id]?.trim());
    if (filled.length === 0) continue;

    lines.push(`*${step.title}*`);
    for (const field of filled) {
      const raw = answers[field.id].trim();
      const value = formatSelectAnswer(field, raw);
      lines.push(`${field.label}`);
      lines.push(value);
      lines.push("");
    }
  }

  return lines.join("\n").trim();
}

export function buildBriefingWhatsAppUrl(
  config: BriefingConfig,
  answers: BriefingAnswers
) {
  const text = formatBriefingText(config, answers);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    config.whatsappIntro + text
  )}`;
}
