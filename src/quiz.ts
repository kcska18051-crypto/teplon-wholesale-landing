export type QuizAnswers = {
  purpose?: string;
  volume?: string;
  destination?: string;
  deadline?: string;
  name?: string;
  phone?: string;
  contactMethod?: string;
  consent?: boolean;
};

export type QuizState = {
  step: number;
  totalSteps: 4;
  answers: QuizAnswers;
};

export function createQuizState(): QuizState {
  return { step: 0, totalSteps: 4, answers: {} };
}

export function setAnswer<K extends keyof QuizAnswers>(
  state: QuizState,
  key: K,
  value: QuizAnswers[K],
): QuizState {
  return { ...state, answers: { ...state.answers, [key]: value } };
}

export function canAdvance({ step, answers }: QuizState): boolean {
  if (step === 0) return Boolean(answers.purpose);
  if (step === 1) return Boolean(answers.volume);
  if (step === 2) {
    return Boolean(answers.destination?.trim() && answers.deadline?.trim());
  }

  const phoneDigits = answers.phone?.replace(/\D/g, '') ?? '';
  return Boolean(
    answers.name?.trim()
      && phoneDigits.length >= 10
      && answers.contactMethod
      && answers.consent,
  );
}

export function nextStep(state: QuizState): QuizState {
  if (!canAdvance(state) || state.step >= state.totalSteps - 1) return state;
  return { ...state, step: state.step + 1 };
}

export function previousStep(state: QuizState): QuizState {
  return state.step > 0 ? { ...state, step: state.step - 1 } : state;
}
