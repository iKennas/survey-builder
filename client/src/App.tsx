import { useEffect, useState } from 'react';

type FieldType = 'text' | 'choice' | 'rating';
type DraftField = { type: FieldType; label: string; options?: string; conditionField?: number; conditionEquals?: string };
type Survey = { id: string; title: string; fields: { id: string; type: FieldType; label: string; options?: string[]; condition?: { fieldId: string; equals: string } }[] };

export default function App() {
  const [title, setTitle] = useState('Customer feedback');
  const [fields, setFields] = useState<DraftField[]>([
    { type: 'choice', label: 'Would you recommend us?', options: 'Yes,No' },
    { type: 'text', label: 'What could we improve?', conditionField: 0, conditionEquals: 'No' },
  ]);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [charts, setCharts] = useState<{ label: string; count: number }[]>([]);
  const [tab, setTab] = useState<'build' | 'fill' | 'charts' | 'embed'>('build');

  function addField() {
    setFields([...fields, { type: 'text', label: 'New question' }]);
  }

  function moveField(from: number, to: number) {
    if (to < 0 || to >= fields.length) return;
    const next = [...fields];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setFields(next);
  }

  async function publish() {
    const payload = fields.map((f) => ({
      type: f.type,
      label: f.label,
      options: f.type === 'choice' ? f.options?.split(',').map((s) => s.trim()) : undefined,
      conditionFieldIndex: f.conditionField,
      conditionEquals: f.conditionEquals,
    }));
    const res = await fetch('/api/surveys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, fields: payload }),
    });
    const created: Survey = await res.json();
    setSurvey(created);
    setTab('fill');
  }

  function visibleFields() {
    if (!survey) return [];
    return survey.fields.filter((f) => {
      if (!f.condition) return true;
      return answers[f.condition.fieldId] === f.condition.equals;
    });
  }

  async function submitAnswers() {
    if (!survey) return;
    await fetch(`/api/surveys/${survey.id}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    alert('Response saved!');
    setAnswers({});
  }

  async function loadCharts() {
    if (!survey) return;
    const choiceField = survey.fields.find((f) => f.type === 'choice');
    if (!choiceField) return;
    const res = await fetch(`/api/surveys/${survey.id}/charts/${choiceField.id}`);
    setCharts(await res.json());
    setTab('charts');
  }

  const embedUrl = survey ? `${window.location.origin}/?embed=${survey.id}` : '';

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Survey Builder</h1>
      <nav style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {(['build', 'fill', 'charts', 'embed'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} disabled={t !== 'build' && !survey}>
            {t}
          </button>
        ))}
      </nav>

      {tab === 'build' && (
        <section>
          <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', marginBottom: '1rem' }} />
          {fields.map((f, i) => (
            <div key={i} style={{ border: '1px solid #ddd', padding: '0.75rem', marginBottom: '0.5rem', borderRadius: 8 }}>
              <select value={f.type} onChange={(e) => { const n = [...fields]; n[i].type = e.target.value as FieldType; setFields(n); }}>
                <option value="text">Text</option>
                <option value="choice">Choice</option>
                <option value="rating">Rating</option>
              </select>
              <input value={f.label} onChange={(e) => { const n = [...fields]; n[i].label = e.target.value; setFields(n); }} style={{ width: '70%', marginLeft: 8 }} />
              {f.type === 'choice' && (
                <input placeholder="Options comma-separated" value={f.options ?? ''} onChange={(e) => { const n = [...fields]; n[i].options = e.target.value; setFields(n); }} style={{ width: '100%', marginTop: 8 }} />
              )}
              <div style={{ marginTop: 8, fontSize: '0.85rem' }}>
                Show if field #
                <input type="number" min={0} value={f.conditionField ?? ''} onChange={(e) => { const n = [...fields]; n[i].conditionField = e.target.value ? Number(e.target.value) : undefined; setFields(n); }} style={{ width: 40, margin: '0 4px' }} />
                equals
                <input value={f.conditionEquals ?? ''} onChange={(e) => { const n = [...fields]; n[i].conditionEquals = e.target.value; setFields(n); }} style={{ width: 80, marginLeft: 4 }} />
              </div>
              <div style={{ marginTop: 8 }}>
                <button onClick={() => moveField(i, i - 1)}>↑</button>
                <button onClick={() => moveField(i, i + 1)}>↓</button>
              </div>
            </div>
          ))}
          <button onClick={addField}>+ Add field</button>
          <button onClick={publish} style={{ marginLeft: 8 }}>Publish survey</button>
        </section>
      )}

      {tab === 'fill' && survey && (
        <section>
          <h2>{survey.title}</h2>
          {visibleFields().map((f) => (
            <div key={f.id} style={{ marginBottom: '1rem' }}>
              <label>{f.label}</label>
              {f.type === 'text' && (
                <input value={answers[f.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })} style={{ display: 'block', width: '100%' }} />
              )}
              {f.type === 'choice' && (
                <select value={answers[f.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })} style={{ display: 'block', width: '100%' }}>
                  <option value="">Select…</option>
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              )}
              {f.type === 'rating' && (
                <input type="range" min={1} max={5} value={answers[f.id] ?? 3} onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })} />
              )}
            </div>
          ))}
          <button onClick={submitAnswers}>Submit</button>
          <button onClick={loadCharts} style={{ marginLeft: 8 }}>View charts</button>
        </section>
      )}

      {tab === 'charts' && (
        <section>
          <h2>Response breakdown</h2>
          {charts.length === 0 && <p>No responses yet.</p>}
          {charts.map((c) => (
            <div key={c.label} style={{ marginBottom: 8 }}>
              <strong>{c.label}</strong>
              <div style={{ background: '#e2e8f0', borderRadius: 4, height: 24, marginTop: 4 }}>
                <div style={{ background: '#3b82f6', width: `${Math.min(100, c.count * 30)}%`, height: '100%', borderRadius: 4 }} />
              </div>
              <small>{c.count} responses</small>
            </div>
          ))}
        </section>
      )}

      {tab === 'embed' && survey && (
        <section>
          <h2>Embed code</h2>
          <pre style={{ background: '#f1f5f9', padding: '1rem', overflow: 'auto' }}>
            {`<iframe src="${embedUrl}" width="100%" height="480" frameborder="0"></iframe>`}
          </pre>
        </section>
      )}
    </div>
  );
}
