export type BriefingFieldType =
  | "text"
  | "textarea"
  | "email"
  | "tel"
  | "select";

export type BriefingFieldOption = {
  value: string;
  label: string;
};

export type BriefingField = {
  id: string;
  label: string;
  hint?: string;
  placeholder?: string;
  type: BriefingFieldType;
  required?: boolean;
  options?: readonly BriefingFieldOption[];
};

export type BriefingStep = {
  id: string;
  title: string;
  description: string;
  fields: readonly BriefingField[];
};

export type BriefingCopy = {
  title: string;
  subtitle: string;
  modeTitle: string;
  modeSubtitle: string;
  quizLabel: string;
  quizHint: string;
  formLabel: string;
  formHint: string;
  continueLabel: string;
  backLabel: string;
  changeModeLabel: string;
  reviewTitle: string;
  reviewSubtitle: string;
  whatsappCta: string;
  copyCta: string;
  copiedLabel: string;
  restartLabel: string;
};

export type BriefingConfig = {
  id: string;
  storageKey: string;
  whatsappTitle: string;
  whatsappIntro: string;
  copy: BriefingCopy;
  steps: readonly BriefingStep[];
};

export type BriefingAnswers = Record<string, string>;

export const briefingUiDefaults = {
  modeTitle: "Como prefere responder?",
  modeSubtitle:
    "Os dois caminhos usam as mesmas perguntas. Escolha o formato que for mais confortável para você.",
  quizLabel: "Quiz",
  quizHint: "Uma pergunta por vez, no ritmo de uma conversa.",
  formLabel: "Formulário",
  formHint: "Etapas por categoria, estilo checkout transparente.",
  continueLabel: "Continuar",
  backLabel: "Voltar",
  changeModeLabel: "Trocar formato",
  reviewTitle: "Revise seu briefing",
  reviewSubtitle:
    "Confira as respostas. Depois envie pelo WhatsApp ou copie o texto completo.",
  whatsappCta: "Enviar pelo WhatsApp",
  copyCta: "Copiar briefing",
  copiedLabel: "Copiado!",
  restartLabel: "Recomeçar",
} as const satisfies Omit<BriefingCopy, "title" | "subtitle">;

export function getAllBriefingFields(steps: readonly BriefingStep[]): Array<
  BriefingField & { stepId: string; stepTitle: string }
> {
  return steps.flatMap((step) =>
    step.fields.map((field) => ({
      id: field.id,
      label: field.label,
      hint: field.hint,
      placeholder: field.placeholder,
      type: field.type,
      required: Boolean(field.required),
      options: field.options,
      stepId: step.id,
      stepTitle: step.title,
    }))
  );
}

export function getBriefingFieldById(
  steps: readonly BriefingStep[],
  id: string
) {
  return getAllBriefingFields(steps).find((field) => field.id === id);
}

export function formatSelectAnswer(
  field: BriefingField,
  value: string
): string {
  if (field.type !== "select" || !field.options) return value;
  return field.options.find((option) => option.value === value)?.label ?? value;
}
