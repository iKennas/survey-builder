import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from './index.js';

describe('survey API', () => {
  it('creates survey and accepts response', async () => {
    const create = await request(app)
      .post('/api/surveys')
      .send({
        title: 'Feedback',
        fields: [{ type: 'text', label: 'Comments' }],
      });
    expect(create.status).toBe(201);
    const surveyId = create.body.id;
    const fieldId = create.body.fields[0].id;

    const submit = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .send({ answers: { [fieldId]: 'Great!' } });
    expect(submit.status).toBe(201);
  });
});
