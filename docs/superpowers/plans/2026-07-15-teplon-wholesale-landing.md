# Teplon Wholesale Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a responsive Russian-language wholesale landing page for «Фабрика Теплон» with a prominent «Оптима» stock offer and a four-step lead qualification quiz.

**Architecture:** Use a small Vite + TypeScript static site. Semantic HTML owns the content, a single responsive stylesheet owns the visual system, and focused TypeScript modules own navigation and quiz state. Vitest covers quiz state and validation; Playwright covers the critical browser flow and responsive layout.

**Tech Stack:** Vite 7, TypeScript 5, semantic HTML, CSS, Vitest, Playwright.

## Global Constraints

- Main audience: marketplace sellers, retail stores, and wholesale resellers.
- Brand colors: `#105CB4`, `#1F4272`, `#FFFFFF`, `#F4F4F4`, `#FF8562`; green only for availability status.
- Font: Montserrat with a system sans-serif fallback.
- Mobile support starts at 320 px and must not create horizontal scrolling.
- Main CTA color is blue; coral highlights the special offer.
- Minimum order: 10 items; stock shipment claim: from 24 hours; custom manufacturing claim: from 5–7 days.
- Do not claim profit, margin, exact wholesale price, or exact stock quantity without confirmed data.
- The lead form must request consent to personal-data processing.
- The initial build uses a demo submission handler and clearly documents where production CRM/email integration must be added.

---

## Planned File Structure

- `package.json` — scripts and development dependencies.
- `vite.config.ts` — Vite and Vitest configuration.
- `tsconfig.json` — strict TypeScript configuration.
- `index.html` — semantic page structure and approved copy.
- `src/styles.css` — tokens, layout, sections, quiz, and responsive rules.
- `src/main.ts` — bootstrap, CTA scrolling, mobile navigation, and quiz wiring.
- `src/quiz.ts` — quiz state, validation, and public interfaces.
- `src/quiz.test.ts` — unit tests for quiz behavior.
- `tests/landing.spec.ts` — browser tests for navigation, quiz completion, and responsiveness.
- `playwright.config.ts` — local test-server configuration.
- `README.md` — setup, verification, content replacement, and deployment notes.
- `public/assets/` — approved local product and factory images when supplied.

### Task 1: Project Tooling and Test Harness

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `playwright.config.ts`
- Create: `src/quiz.test.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm test`, and `npm run test:e2e`.
- Produces: the first failing import of `createQuizState` from `src/quiz.ts`.

- [ ] **Step 1: Create package scripts and dependency manifest**

```json
{
  "name": "teplon-wholesale-landing",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:e2e": "playwright test"
  },
  "devDependencies": {
    "@playwright/test": "^1.54.0",
    "typescript": "^5.8.3",
    "vite": "^7.0.0",
    "vitest": "^3.2.4"
  }
}
```

- [ ] **Step 2: Create strict TypeScript and Vite configuration**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"]
  },
  "include": ["src", "vite.config.ts", "playwright.config.ts", "tests"]
}
```

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  test: { environment: 'jsdom' },
});
```

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  webServer: { command: 'npm run dev -- --host 127.0.0.1', url: 'http://127.0.0.1:5173' },
  use: { baseURL: 'http://127.0.0.1:5173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ]
});
```

- [ ] **Step 3: Write the first failing quiz-state test**

```ts
import { describe, expect, it } from 'vitest';
import { createQuizState } from './quiz';

describe('createQuizState', () => {
  it('starts at the first of four steps', () => {
    expect(createQuizState()).toEqual({ step: 0, totalSteps: 4, answers: {} });
  });
});
```

- [ ] **Step 4: Install dependencies and verify the test fails for the expected reason**

Run: `npm install`

Run: `npm test`

Expected: FAIL because `src/quiz.ts` does not exist.

- [ ] **Step 5: Commit the harness**

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts playwright.config.ts src/quiz.test.ts
git commit -m "chore: add site test harness"
```

### Task 2: Quiz Domain Logic

**Files:**
- Create: `src/quiz.ts`
- Modify: `src/quiz.test.ts`

**Interfaces:**
- Produces: `QuizAnswers`, `QuizState`, `createQuizState()`, `setAnswer()`, `canAdvance()`, `nextStep()`, and `previousStep()`.
- Consumes: no DOM APIs, allowing deterministic unit tests.

- [ ] **Step 1: Extend tests for answer persistence, navigation, and validation**

```ts
import { describe, expect, it } from 'vitest';
import { canAdvance, createQuizState, nextStep, previousStep, setAnswer } from './quiz';

describe('quiz state', () => {
  it('starts at the first of four steps', () => {
    expect(createQuizState()).toEqual({ step: 0, totalSteps: 4, answers: {} });
  });

  it('stores an answer without mutating the previous state', () => {
    const initial = createQuizState();
    const updated = setAnswer(initial, 'purpose', 'marketplace');
    expect(initial.answers).toEqual({});
    expect(updated.answers.purpose).toBe('marketplace');
  });

  it('requires purpose, volume, destination and valid contacts in sequence', () => {
    let state = createQuizState();
    expect(canAdvance(state)).toBe(false);
    state = setAnswer(state, 'purpose', 'retail');
    expect(canAdvance(state)).toBe(true);
    state = nextStep(state);
    expect(canAdvance(state)).toBe(false);
    state = setAnswer(state, 'volume', '31-100');
    state = nextStep(state);
    state = setAnswer(state, 'destination', 'Казань');
    state = setAnswer(state, 'deadline', 'В течение месяца');
    state = nextStep(state);
    state = setAnswer(state, 'name', 'Анна');
    state = setAnswer(state, 'phone', '+7 900 123-45-67');
    state = setAnswer(state, 'contactMethod', 'telegram');
    state = setAnswer(state, 'consent', true);
    expect(canAdvance(state)).toBe(true);
    expect(previousStep(state).step).toBe(2);
  });
});
```

- [ ] **Step 2: Run tests to verify the new cases fail**

Run: `npm test`

Expected: FAIL because the exported functions are not implemented.

- [ ] **Step 3: Implement immutable quiz state and validation**

```ts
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

export type QuizState = { step: number; totalSteps: 4; answers: QuizAnswers };

export function createQuizState(): QuizState {
  return { step: 0, totalSteps: 4, answers: {} };
}

export function setAnswer<K extends keyof QuizAnswers>(
  state: QuizState,
  key: K,
  value: QuizAnswers[K]
): QuizState {
  return { ...state, answers: { ...state.answers, [key]: value } };
}

export function canAdvance({ step, answers }: QuizState): boolean {
  if (step === 0) return Boolean(answers.purpose);
  if (step === 1) return Boolean(answers.volume);
  if (step === 2) return Boolean(answers.destination?.trim() && answers.deadline?.trim());
  return Boolean(
    answers.name?.trim() &&
    answers.phone?.replace(/\D/g, '').length &&
    answers.phone.replace(/\D/g, '').length >= 10 &&
    answers.contactMethod &&
    answers.consent
  );
}

export function nextStep(state: QuizState): QuizState {
  return canAdvance(state) && state.step < 3 ? { ...state, step: state.step + 1 } : state;
}

export function previousStep(state: QuizState): QuizState {
  return state.step > 0 ? { ...state, step: state.step - 1 } : state;
}
```

- [ ] **Step 4: Verify unit tests pass**

Run: `npm test`

Expected: all quiz-state tests PASS.

- [ ] **Step 5: Commit quiz logic**

```bash
git add src/quiz.ts src/quiz.test.ts
git commit -m "feat: add qualified lead quiz logic"
```

### Task 3: Semantic Landing Page and Brand Styles

**Files:**
- Create: `index.html`
- Create: `src/styles.css`
- Create: `src/main.ts`
- Create: `tests/landing.spec.ts`

**Interfaces:**
- Consumes: `QuizState` helpers from `src/quiz.ts`.
- Produces: stable anchors `#offer`, `#catalog`, `#terms`, `#factory`, `#quiz`, and `#contacts`.
- Produces: `[data-quiz-step]`, `[data-quiz-next]`, `[data-quiz-back]`, and `[data-quiz-success]` hooks.

- [ ] **Step 1: Write a failing browser test for page landmarks and CTA navigation**

```ts
import { expect, test } from '@playwright/test';

test('shows the approved wholesale offer and opens the quiz', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Домашний текстиль оптом');
  await expect(page.getByText('От 10 штук')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Одеяло «Оптима»/ })).toBeVisible();
  await page.getByRole('link', { name: 'Получить персональное предложение' }).click();
  await expect(page).toHaveURL(/#quiz$/);
  await expect(page.getByText('Шаг 1 из 4')).toBeVisible();
});
```

- [ ] **Step 2: Run the browser test to verify it fails**

Run: `npx playwright install chromium`

Run: `npm run test:e2e -- --project=desktop`

Expected: FAIL because `index.html` has not been created.

- [ ] **Step 3: Create semantic HTML with approved sections and copy**

Create `index.html` with `header`, `main`, and `footer`; include the exact headings and claims from the design specification. Use `<a href="#quiz">` for primary CTAs, `<section id="offer">` for «Оптима», six category cards in `#catalog`, verified factory statistics in `#factory`, the four quiz panels in `#quiz`, FAQ details, and contacts. Every informative image must have meaningful Russian `alt` text; temporary media blocks must be labeled as replaceable placeholders rather than presented as real photography.

- [ ] **Step 4: Implement the responsive visual system**

```css
:root {
  --blue: #105cb4;
  --navy: #1f4272;
  --coral: #ff8562;
  --green: #2f8f57;
  --ink: #101828;
  --muted: #667085;
  --surface: #f4f4f4;
  --white: #fff;
  --radius: 24px;
  font-family: Montserrat, Arial, sans-serif;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; color: var(--ink); background: var(--white); }
img { display: block; max-width: 100%; }
.container { width: min(1160px, calc(100% - 40px)); margin-inline: auto; }
.section { padding-block: clamp(64px, 8vw, 112px); }
.grid-2 { display: grid; grid-template-columns: 1.08fr .92fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
.button { display: inline-flex; min-height: 52px; align-items: center; justify-content: center; padding: 0 24px; border-radius: 999px; background: var(--blue); color: var(--white); text-decoration: none; border: 0; }
.availability { color: var(--green); }
.offer-label { color: var(--coral); }
@media (max-width: 760px) {
  .container { width: min(100% - 28px, 1160px); }
  .grid-2 { grid-template-columns: 1fr; }
}
```

Extend this file with focused styles for the header, hero, fact strip, offer gallery, product cards, factory band, process, quiz, FAQ, footer, focus-visible states, and the 320 px breakpoint. Maintain one primary button style and use coral only for the offer label.

- [ ] **Step 5: Bootstrap styles and basic navigation**

```ts
import './styles.css';

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelector('.site-nav')?.classList.remove('is-open');
  });
});

document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.addEventListener('click', (event) => {
  const button = event.currentTarget as HTMLButtonElement;
  const nav = document.querySelector('.site-nav');
  nav?.classList.toggle('is-open');
  button.setAttribute('aria-expanded', String(nav?.classList.contains('is-open')));
});
```

- [ ] **Step 6: Run the browser test and build**

Run: `npm run build`

Expected: TypeScript check and Vite build PASS.

Run: `npm run test:e2e -- --project=desktop`

Expected: approved offer and CTA test PASS.

- [ ] **Step 7: Commit the page and visual system**

```bash
git add index.html src/styles.css src/main.ts tests/landing.spec.ts
git commit -m "feat: build wholesale landing page"
```

### Task 4: Interactive Four-Step Quiz

**Files:**
- Modify: `src/main.ts`
- Modify: `index.html`
- Modify: `tests/landing.spec.ts`

**Interfaces:**
- Consumes: `createQuizState`, `setAnswer`, `canAdvance`, `nextStep`, and `previousStep`.
- Produces: an in-browser demo submission event named `teplon:lead` with `QuizAnswers` in `CustomEvent.detail`.

- [ ] **Step 1: Add a failing end-to-end test for the complete quiz**

```ts
test('qualifies a lead in four steps', async ({ page }) => {
  await page.goto('/#quiz');
  await page.getByLabel('Продажа на маркетплейсах').check();
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('31–100 штук').check();
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('Город или регион').fill('Москва');
  await page.getByLabel('Желаемый срок').fill('В течение месяца');
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('Имя').fill('Анна');
  await page.getByLabel('Телефон').fill('+7 900 123-45-67');
  await page.getByLabel('Telegram').check();
  await page.getByLabel(/Согласен на обработку/).check();
  await page.getByRole('button', { name: 'Получить расчёт' }).click();
  await expect(page.getByText('Спасибо! Заявка принята.')).toBeVisible();
});
```

- [ ] **Step 2: Run it to verify failure**

Run: `npm run test:e2e -- --project=desktop --grep "qualifies a lead"`

Expected: FAIL because quiz DOM wiring is not implemented.

- [ ] **Step 3: Wire quiz controls to domain state**

```ts
import {
  canAdvance,
  createQuizState,
  nextStep,
  previousStep,
  setAnswer,
  type QuizAnswers,
  type QuizState,
} from './quiz';

let quizState: QuizState = createQuizState();
const quiz = document.querySelector<HTMLElement>('[data-quiz]');

function readQuizForm(): QuizAnswers {
  const form = quiz?.querySelector<HTMLFormElement>('form');
  if (!form) return {};
  const data = new FormData(form);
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

function syncAnswers(state: QuizState): QuizState {
  return Object.entries(readQuizForm()).reduce(
    (current, [key, value]) => setAnswer(current, key as keyof QuizAnswers, value),
    state
  );
}

function renderQuiz(): void {
  quiz?.querySelectorAll<HTMLElement>('[data-quiz-step]').forEach((panel, index) => {
    panel.hidden = index !== quizState.step;
  });
  const progress = quiz?.querySelector<HTMLElement>('[data-quiz-progress]');
  if (progress) progress.style.width = `${((quizState.step + 1) / quizState.totalSteps) * 100}%`;
  const label = quiz?.querySelector<HTMLElement>('[data-quiz-label]');
  if (label) label.textContent = `Шаг ${quizState.step + 1} из ${quizState.totalSteps}`;
}

quiz?.querySelectorAll<HTMLButtonElement>('[data-quiz-next]').forEach((button) => {
  button.addEventListener('click', () => {
    quizState = syncAnswers(quizState);
    if (!canAdvance(quizState)) return;
    if (quizState.step === 3) {
      window.dispatchEvent(new CustomEvent('teplon:lead', { detail: quizState.answers }));
      quiz?.querySelector<HTMLFormElement>('form')?.setAttribute('hidden', '');
      quiz?.querySelector<HTMLElement>('[data-quiz-success]')?.removeAttribute('hidden');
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
```

- [ ] **Step 4: Verify unit, browser, and build checks**

Run: `npm test`

Expected: all unit tests PASS.

Run: `npm run test:e2e -- --project=desktop`

Expected: CTA and complete quiz tests PASS.

Run: `npm run build`

Expected: PASS with production files in `dist/`.

- [ ] **Step 5: Commit interactive quiz**

```bash
git add index.html src/main.ts tests/landing.spec.ts
git commit -m "feat: add interactive wholesale quiz"
```

### Task 5: Responsive, Accessibility, Documentation, and Publication

**Files:**
- Modify: `src/styles.css`
- Modify: `tests/landing.spec.ts`
- Create: `README.md`

**Interfaces:**
- Consumes: final page and quiz.
- Produces: verified public repository ready for review.

- [ ] **Step 1: Add failing mobile and accessibility-contract checks**

```ts
test('fits a 320px viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const sizes = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(sizes.content).toBeLessThanOrEqual(sizes.viewport);
  await expect(page.getByRole('button', { name: 'Открыть меню' })).toBeVisible();
});

test('keeps every informative image described', async ({ page }) => {
  await page.goto('/');
  const missingAlt = await page.locator('img:not([alt]), img[alt=""]').count();
  expect(missingAlt).toBe(0);
});
```

- [ ] **Step 2: Run mobile tests to identify overflow or missing labels**

Run: `npm run test:e2e -- --project=mobile`

Expected: FAIL until the 320 px menu and any overflow issues are corrected.

- [ ] **Step 3: Add final responsive and focus rules**

```css
:focus-visible { outline: 3px solid var(--coral); outline-offset: 3px; }
[hidden] { display: none !important; }
@media (max-width: 760px) {
  .site-nav { display: none; }
  .site-nav.is-open { display: grid; }
  .menu-toggle { display: inline-flex; }
  .hero-media { order: -1; }
}
@media (min-width: 761px) {
  .menu-toggle { display: none; }
}
@media (max-width: 360px) {
  .button { width: 100%; padding-inline: 16px; }
  .quiz-options { grid-template-columns: 1fr; }
}
```

- [ ] **Step 4: Document local use and production handoff**

```md
# Оптовый лендинг «Фабрики Теплон»

## Запуск

```bash
npm install
npm run dev
```

## Проверка

```bash
npm test
npm run test:e2e
npm run build
```

## Перед публикацией в производство

1. Заменить временные изображения в `public/assets/` на утверждённые фотографии.
2. Указать точный остаток и согласованную оптовую цену «Оптимы».
3. Заменить демонстрационное событие `teplon:lead` реальной отправкой в CRM, почту или Telegram.
4. Подключить утверждённые политику конфиденциальности и текст согласия.
```

- [ ] **Step 5: Run the full verification suite**

Run: `npm test`

Expected: all unit tests PASS.

Run: `npm run test:e2e`

Expected: desktop and mobile projects PASS.

Run: `npm run build`

Expected: PASS with no TypeScript errors.

- [ ] **Step 6: Inspect intended publication scope**

Run: `git status -sb`

Expected: only the landing project files are listed.

Run: `git diff --check`

Expected: no whitespace errors.

- [ ] **Step 7: Commit final verification and documentation**

```bash
git add src/styles.css tests/landing.spec.ts README.md
git commit -m "docs: prepare wholesale landing for review"
```

- [ ] **Step 8: Create and publish the public GitHub repository**

Run: `gh auth status`

Expected: authenticated GitHub account.

Run: `gh repo create teplon-wholesale-landing --public --source . --remote origin --push`

Expected: public repository URL and an `origin` remote tracking the default branch.

- [ ] **Step 9: Open the project folder in Visual Studio Code**

Run: `code .`

Expected: Visual Studio Code opens `C:\Users\User\Documents\Codex\teplon-wholesale-landing`.

## Plan Self-Review

- Spec coverage: structure, copy constraints, «Оптима», assortment, proof, quiz, consent, responsive behavior, testing, documentation, and publication each map to a task.
- Placeholder scan: no implementation step relies on an unspecified function or unbounded instruction; production-only business data remains explicitly listed as required handoff input.
- Type consistency: `QuizAnswers`, `QuizState`, and all state helper names are consistent between unit tests, DOM integration, and documentation.
