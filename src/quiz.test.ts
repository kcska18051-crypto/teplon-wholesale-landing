import { describe, expect, it } from 'vitest';
import { createQuizState } from './quiz';

describe('createQuizState', () => {
  it('starts at the first of four steps', () => {
    expect(createQuizState()).toEqual({ step: 0, totalSteps: 4, answers: {} });
  });
});
