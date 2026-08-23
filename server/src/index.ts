import express from 'express';
import cors from 'cors';
import {
  createStore,
  createSurvey,
  submitResponse,
  chartData,
  type SurveyField,
} from './store.js';

const app = express();
const store = createStore();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/surveys', (req, res) => {
  const { title, fields } = req.body as {
    title: string;
    fields: (Omit<SurveyField, 'id'> & { conditionFieldIndex?: number; conditionEquals?: string })[];
  };
  const normalized = (fields ?? []).map(({ conditionFieldIndex, conditionEquals, condition, ...rest }) => ({
    ...rest,
    condition: conditionFieldIndex != null && conditionEquals
      ? { fieldId: `__idx_${conditionFieldIndex}`, equals: conditionEquals }
      : condition,
  }));
  const survey = createSurvey(store, title, normalized);
  (fields ?? []).forEach((f, i) => {
    if (f.conditionFieldIndex != null && f.conditionEquals) {
      survey.fields[i].condition = {
        fieldId: survey.fields[f.conditionFieldIndex].id,
        equals: f.conditionEquals,
      };
    }
  });
  res.status(201).json(survey);
});

app.get('/api/surveys/:id', (req, res) => {
  const survey = store.surveys.get(req.params.id);
  if (!survey) return res.status(404).json({ error: 'Not found' });
  res.json(survey);
});

app.post('/api/surveys/:id/responses', (req, res) => {
  try {
    const record = submitResponse(store, req.params.id, req.body.answers ?? {});
    res.status(201).json(record);
  } catch (e) {
    res.status(400).json({ error: e instanceof Error ? e.message : 'Error' });
  }
});

app.get('/api/surveys/:id/charts/:fieldId', (req, res) => {
  res.json(chartData(store, req.params.id, req.params.fieldId));
});

export { app, store };

const port = Number(process.env.PORT ?? 4001);
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => console.log(`survey-builder API on :${port}`));
}
