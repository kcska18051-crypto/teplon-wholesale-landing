import './styles.css';
import {
  canAdvance,
  createQuizState,
  nextStep,
  previousStep,
  type QuizAnswers,
  type QuizState,
} from './quiz';

const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const navigation = document.querySelector<HTMLElement>('.site-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = navigation?.classList.toggle('is-open') ?? false;
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    navigation?.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

const quiz = document.querySelector<HTMLElement>('[data-quiz]');
const quizForm = quiz?.querySelector<HTMLFormElement>('form');
let quizState: QuizState = createQuizState();

function readQuizForm(): QuizAnswers {
  if (!quizForm) return {};
  const data = new FormData(quizForm);
  return {
    purpose: String(data.get('purpose') ?? ''),
    volume: String(data.get('volume') ?? ''),
    destination: String(data.get('destination') ?? ''),
    deadline: String(data.get('deadline') ?? ''),
    name: String(data.get('name') ?? ''),
    phone: String(data.get('phone') ?? ''),
    contactMethod: String(data.get('contactMethod') ?? ''),
    consent: data.get('consent') === 'on',
  };
}

function syncAnswers(): void {
  quizState = {
    ...quizState,
    answers: { ...quizState.answers, ...readQuizForm() },
  };
}

function currentPanel(): HTMLElement | undefined {
  return Array.from(quiz?.querySelectorAll<HTMLElement>('[data-quiz-step]') ?? [])[quizState.step];
}

function showError(message: string): void {
  const error = currentPanel()?.querySelector<HTMLElement>('[data-quiz-error]');
  if (error) error.textContent = message;
}

function clearError(): void {
  showError('');
}

function renderQuiz(): void {
  quiz?.querySelectorAll<HTMLElement>('[data-quiz-step]').forEach((panel, index) => {
    panel.hidden = index !== quizState.step;
  });

  const progress = quiz?.querySelector<HTMLElement>('[data-quiz-progress]');
  if (progress) {
    progress.style.width = `${((quizState.step + 1) / quizState.totalSteps) * 100}%`;
  }

  const label = quiz?.querySelector<HTMLElement>('[data-quiz-label]');
  if (label) label.textContent = `Шаг ${quizState.step + 1} из ${quizState.totalSteps}`;
  clearError();
}

quiz?.querySelectorAll<HTMLButtonElement>('[data-quiz-next]').forEach((button) => {
  button.addEventListener('click', () => {
    syncAnswers();
    if (!canAdvance(quizState)) {
      showError('Заполните обязательные поля, чтобы продолжить.');
      return;
    }

    if (quizState.step === quizState.totalSteps - 1) {
      window.dispatchEvent(new CustomEvent<QuizAnswers>('teplon:lead', { detail: quizState.answers }));
      quizForm?.setAttribute('hidden', '');
      quiz?.querySelector<HTMLElement>('[data-quiz-success]')?.removeAttribute('hidden');
      quiz?.querySelector<HTMLElement>('.quiz-meta')?.setAttribute('hidden', '');
      quiz?.querySelector<HTMLElement>('.quiz-progress')?.setAttribute('hidden', '');
      return;
    }

    quizState = nextStep(quizState);
    renderQuiz();
  });
});

quiz?.querySelectorAll<HTMLButtonElement>('[data-quiz-back]').forEach((button) => {
  button.addEventListener('click', () => {
    quizState = previousStep(quizState);
    renderQuiz();
  });
});

renderQuiz();
