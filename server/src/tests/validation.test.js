import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateSubmissionAnswers } from '../services/validationService.js';
import { buildCsv, escapeCsvCell } from '../utils/csv.js';

const sampleForm = {
  fields: [
    { fieldId: 'f_text', type: 'text', label: 'Full Name', required: true, options: [] },
    { fieldId: 'f_num', type: 'number', label: 'Age', required: true, options: [] },
    {
      fieldId: 'f_drop',
      type: 'dropdown',
      label: 'Department',
      required: true,
      options: ['Engineering', 'Design'],
    },
    {
      fieldId: 'f_radio',
      type: 'radio',
      label: 'Remote',
      required: false,
      options: ['Yes', 'No'],
    },
    {
      fieldId: 'f_check',
      type: 'checkbox',
      label: 'Skills',
      required: true,
      options: ['Node', 'React', 'MongoDB'],
    },
    { fieldId: 'f_date', type: 'date', label: 'Start Date', required: true, options: [] },
  ],
};

describe('validateSubmissionAnswers', () => {
  it('accepts valid values across all 6 field types and ignores unknown keys', () => {
    const result = validateSubmissionAnswers(sampleForm, {
      f_text: '  Jane Doe  ',
      f_num: '28',
      f_drop: 'Engineering',
      f_check: ['Node', 'React', 'Node'],
      f_date: '2026-12-01',
      unknownKey: 'malicious',
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, {});
    assert.deepEqual(result.sanitizedAnswers, {
      f_text: 'Jane Doe',
      f_num: 28,
      f_drop: 'Engineering',
      f_check: ['Node', 'React'],
      f_date: '2026-12-01',
    });
  });

  it('rejects missing required fields and invalid field types/options', () => {
    const result = validateSubmissionAnswers(sampleForm, {
      f_text: '   ',
      f_num: 'not-a-number',
      f_drop: 'Sales',
      f_radio: 'Maybe',
      f_check: [],
      f_date: '2026-02-30',
    });

    assert.equal(result.valid, false);
    assert.ok(result.errors.f_text);
    assert.ok(result.errors.f_num);
    assert.ok(result.errors.f_drop);
    assert.ok(result.errors.f_radio);
    assert.ok(result.errors.f_check);
    assert.ok(result.errors.f_date);
  });
});

describe('CSV helper', () => {
  it('escapes quotes, joins arrays, and neutralizes formula injection', () => {
    assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');
    assert.equal(escapeCsvCell(['A', 'B']), '"A; B"');
    assert.equal(escapeCsvCell('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');

    const csv = buildCsv(['Name', 'Tags'], [['Alice', ['Node', 'React']]]);
    assert.ok(csv.startsWith('\uFEFF"Name","Tags"\r\n"Alice","Node; React"'));
  });
});
