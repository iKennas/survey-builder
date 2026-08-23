export type FieldType = 'text' | 'choice' | 'rating';

export interface Condition {
  fieldId: string;
  equals: string;
}

export interface SurveyField {
  id: string;
  type: FieldType;
  label: string;
  options?: string[];
  condition?: Condition;
}

export interface Survey {
  id: string;
  title: string;
  fields: SurveyField[];
}

export interface ResponseRecord {
  id: string;
  surveyId: string;
  answers: Record<string, string>;
  submittedAt: string;
}

export interface SurveyStore {
  surveys: Map<string, Survey>;
  responses: Map<string, ResponseRecord>;
}

export function createStore(): SurveyStore {
  return { surveys: new Map(), responses: new Map() };
}

function uid(p: string): string {
  return `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createSurvey(
  store: SurveyStore,
  title: string,
  fields: Omit<SurveyField, 'id'>[]
): Survey {
  const survey: Survey = {
    id: uid('svy'),
    title,
    fields: fields.map((f) => ({ ...f, id: uid('fld') })),
  };
  store.surveys.set(survey.id, survey);
  return survey;
}

export function visibleFields(survey: Survey, answers: Record<string, string>): SurveyField[] {
  return survey.fields.filter((field) => {
    if (!field.condition) return true;
    return answers[field.condition.fieldId] === field.condition.equals;
  });
}

export function submitResponse(
  store: SurveyStore,
  surveyId: string,
  answers: Record<string, string>
): ResponseRecord {
  const survey = store.surveys.get(surveyId);
  if (!survey) throw new Error('Survey not found');

  const visible = visibleFields(survey, answers);
  for (const field of visible) {
    if (!answers[field.id]?.trim()) {
      throw new Error(`Missing answer for ${field.label}`);
    }
  }

  const record: ResponseRecord = {
    id: uid('rsp'),
    surveyId,
    answers,
    submittedAt: new Date().toISOString(),
  };
  store.responses.set(record.id, record);
  return record;
}

export function chartData(
  store: SurveyStore,
  surveyId: string,
  fieldId: string
): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of store.responses.values()) {
    if (r.surveyId !== surveyId) continue;
    const val = r.answers[fieldId];
    if (!val) continue;
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, count]) => ({ label, count }));
}
