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

  it('requires an answer before moving to the next step', () => {
    const initial = createQuizState();

    expect(canAdvance(initial)).toBe(false);
    expect(nextStep(initial).step).toBe(0);
    expect(nextStep(setAnswer(initial, 'purpose', 'retail')).step).toBe(1);
  });

  it('validates delivery and contact details in sequence', () => {
    let state = setAnswer(createQuizState(), 'purpose', 'retail');
    state = nextStep(state);
    state = setAnswer(state, 'volume', '31-100');
    state = nextStep(state);

    expect(canAdvance(state)).toBe(false);
    state = setAnswer(state, 'destination', 'Казань');
    state = setAnswer(state, 'deadline', 'В течение месяца');
    expect(canAdvance(state)).toBe(true);

    state = nextStep(state);
    state = setAnswer(state, 'name', 'Анна');
    state = setAnswer(state, 'phone', '+7 900 123-45-67');
    state = setAnswer(state, 'contactMethod', 'telegram');
    state = setAnswer(state, 'consent', true);

    expect(canAdvance(state)).toBe(true);
    expect(previousStep(state).step).toBe(2);
  });

  it('rejects an incomplete phone number', () => {
    let state = { ...createQuizState(), step: 3 };
    state = setAnswer(state, 'name', 'Анна');
    state = setAnswer(state, 'phone', '123');
    state = setAnswer(state, 'contactMethod', 'call');
    state = setAnswer(state, 'consent', true);

    expect(canAdvance(state)).toBe(false);
  });
});
