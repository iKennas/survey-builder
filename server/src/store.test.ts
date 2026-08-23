import { describe, it, expect, beforeEach } from 'vitest';
import {
  createStore,
  createSurvey,
  visibleFields,
  submitResponse,
  chartData,
} from './store';

describe('survey store', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
  });

  it('evaluates conditional logic', () => {
    const survey = createSurvey(store, 'NPS', [
      { type: 'choice', label: 'Recommend?', options: ['Yes', 'No'] },
      {
        type: 'text',
        label: 'Why not?',
        condition: { fieldId: 'x', equals: 'No' },
      },
    ]);
    const condField = survey.fields[1];
    condField.condition!.fieldId = survey.fields[0].id;

    const visible = visibleFields(survey, { [survey.fields[0].id]: 'Yes' });
    expect(visible).toHaveLength(1);

    const visible2 = visibleFields(survey, { [survey.fields[0].id]: 'No' });
    expect(visible2).toHaveLength(2);
  });

  it('collects responses and builds charts', () => {
    const survey = createSurvey(store, 'Color', [
      { type: 'choice', label: 'Favorite', options: ['Red', 'Blue'] },
    ]);
    const fid = survey.fields[0].id;
    submitResponse(store, survey.id, { [fid]: 'Red' });
    submitResponse(store, survey.id, { [fid]: 'Red' });
    submitResponse(store, survey.id, { [fid]: 'Blue' });

    const chart = chartData(store, survey.id, fid);
    expect(chart.find((c) => c.label === 'Red')?.count).toBe(2);
    expect(chart.find((c) => c.label === 'Blue')?.count).toBe(1);
  });
});
