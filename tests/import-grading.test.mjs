import assert from 'node:assert/strict';
import test from 'node:test';
import { parseQuestionsFromText } from '../src/lib/parser.ts';
import { gradeResponse } from '../src/lib/grade.ts';

test('answer words and keyed True/False options match the exam runner', () => {
  for (const [options, key] of [
    ['', 'False.'],
    ['A) True\nB) False', 'B'],
    ['A) False\nB) True', 'A'],
  ]) {
    const [question] = parseQuestionsFromText('1. Is 2 odd? (100 pts)\n' + options + '\nAnswer: ' + key);
    assert.equal(question.type, 'truefalse');
    assert.deepEqual(question.correct, ['false']);
    assert.deepEqual(question.options, []);
    assert.equal(question.prompt, 'Is 2 odd?');
    assert.deepEqual(gradeResponse(question, 'false'), { correct: true, points: 100 });
    assert.deepEqual(gradeResponse(question, 'true'), { correct: false, points: 0 });
  }
});

test('do not turn True/False prefixes into booleans or duplicate keys into multi-select', () => {
  const [q] = parseQuestionsFromText('1. Which?\nA) True north\nB) False dawn\nKey: A, A');
  assert.equal(q.type, 'mcq');
  assert.deepEqual(q.correct, ['A']);
});

test('ordinary multiple and short answers retain their grading rules', () => {
  const [multi, short] = parseQuestionsFromText('1. Select\nA. 1\nB. 2\nC. 3\nAnswer: A, C\n2. Explain.\nAnswer: Free text');
  assert.equal(multi.type, 'multi');
  assert.equal(gradeResponse(multi, ['C','A']).correct, true);
  assert.equal(short.type, 'short');
  assert.equal(gradeResponse(short, 'A').correct, null);
});
