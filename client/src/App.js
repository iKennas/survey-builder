import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
export default function App() {
    const [title, setTitle] = useState('Customer feedback');
    const [fields, setFields] = useState([
        { type: 'choice', label: 'Would you recommend us?', options: 'Yes,No' },
        { type: 'text', label: 'What could we improve?', conditionField: 0, conditionEquals: 'No' },
    ]);
    const [survey, setSurvey] = useState(null);
    const [answers, setAnswers] = useState({});
    const [charts, setCharts] = useState([]);
    const [tab, setTab] = useState('build');
    function addField() {
        setFields([...fields, { type: 'text', label: 'New question' }]);
    }
    function moveField(from, to) {
        if (to < 0 || to >= fields.length)
            return;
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
        const created = await res.json();
        setSurvey(created);
        setTab('fill');
    }
    function visibleFields() {
        if (!survey)
            return [];
        return survey.fields.filter((f) => {
            if (!f.condition)
                return true;
            return answers[f.condition.fieldId] === f.condition.equals;
        });
    }
    async function submitAnswers() {
        if (!survey)
            return;
        await fetch(`/api/surveys/${survey.id}/responses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers }),
        });
        alert('Response saved!');
        setAnswers({});
    }
    async function loadCharts() {
        if (!survey)
            return;
        const choiceField = survey.fields.find((f) => f.type === 'choice');
        if (!choiceField)
            return;
        const res = await fetch(`/api/surveys/${survey.id}/charts/${choiceField.id}`);
        setCharts(await res.json());
        setTab('charts');
    }
    const embedUrl = survey ? `${window.location.origin}/?embed=${survey.id}` : '';
    return (_jsxs("div", { style: { fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }, children: [_jsx("h1", { children: "Survey Builder" }), _jsx("nav", { style: { display: 'flex', gap: '0.5rem', marginBottom: '1rem' }, children: ['build', 'fill', 'charts', 'embed'].map((t) => (_jsx("button", { onClick: () => setTab(t), disabled: t !== 'build' && !survey, children: t }, t))) }), tab === 'build' && (_jsxs("section", { children: [_jsx("input", { value: title, onChange: (e) => setTitle(e.target.value), style: { width: '100%', marginBottom: '1rem' } }), fields.map((f, i) => (_jsxs("div", { style: { border: '1px solid #ddd', padding: '0.75rem', marginBottom: '0.5rem', borderRadius: 8 }, children: [_jsxs("select", { value: f.type, onChange: (e) => { const n = [...fields]; n[i].type = e.target.value; setFields(n); }, children: [_jsx("option", { value: "text", children: "Text" }), _jsx("option", { value: "choice", children: "Choice" }), _jsx("option", { value: "rating", children: "Rating" })] }), _jsx("input", { value: f.label, onChange: (e) => { const n = [...fields]; n[i].label = e.target.value; setFields(n); }, style: { width: '70%', marginLeft: 8 } }), f.type === 'choice' && (_jsx("input", { placeholder: "Options comma-separated", value: f.options ?? '', onChange: (e) => { const n = [...fields]; n[i].options = e.target.value; setFields(n); }, style: { width: '100%', marginTop: 8 } })), _jsxs("div", { style: { marginTop: 8, fontSize: '0.85rem' }, children: ["Show if field #", _jsx("input", { type: "number", min: 0, value: f.conditionField ?? '', onChange: (e) => { const n = [...fields]; n[i].conditionField = e.target.value ? Number(e.target.value) : undefined; setFields(n); }, style: { width: 40, margin: '0 4px' } }), "equals", _jsx("input", { value: f.conditionEquals ?? '', onChange: (e) => { const n = [...fields]; n[i].conditionEquals = e.target.value; setFields(n); }, style: { width: 80, marginLeft: 4 } })] }), _jsxs("div", { style: { marginTop: 8 }, children: [_jsx("button", { onClick: () => moveField(i, i - 1), children: "\u2191" }), _jsx("button", { onClick: () => moveField(i, i + 1), children: "\u2193" })] })] }, i))), _jsx("button", { onClick: addField, children: "+ Add field" }), _jsx("button", { onClick: publish, style: { marginLeft: 8 }, children: "Publish survey" })] })), tab === 'fill' && survey && (_jsxs("section", { children: [_jsx("h2", { children: survey.title }), visibleFields().map((f) => (_jsxs("div", { style: { marginBottom: '1rem' }, children: [_jsx("label", { children: f.label }), f.type === 'text' && (_jsx("input", { value: answers[f.id] ?? '', onChange: (e) => setAnswers({ ...answers, [f.id]: e.target.value }), style: { display: 'block', width: '100%' } })), f.type === 'choice' && (_jsxs("select", { value: answers[f.id] ?? '', onChange: (e) => setAnswers({ ...answers, [f.id]: e.target.value }), style: { display: 'block', width: '100%' }, children: [_jsx("option", { value: "", children: "Select\u2026" }), f.options?.map((o) => _jsx("option", { value: o, children: o }, o))] })), f.type === 'rating' && (_jsx("input", { type: "range", min: 1, max: 5, value: answers[f.id] ?? 3, onChange: (e) => setAnswers({ ...answers, [f.id]: e.target.value }) }))] }, f.id))), _jsx("button", { onClick: submitAnswers, children: "Submit" }), _jsx("button", { onClick: loadCharts, style: { marginLeft: 8 }, children: "View charts" })] })), tab === 'charts' && (_jsxs("section", { children: [_jsx("h2", { children: "Response breakdown" }), charts.length === 0 && _jsx("p", { children: "No responses yet." }), charts.map((c) => (_jsxs("div", { style: { marginBottom: 8 }, children: [_jsx("strong", { children: c.label }), _jsx("div", { style: { background: '#e2e8f0', borderRadius: 4, height: 24, marginTop: 4 }, children: _jsx("div", { style: { background: '#3b82f6', width: `${Math.min(100, c.count * 30)}%`, height: '100%', borderRadius: 4 } }) }), _jsxs("small", { children: [c.count, " responses"] })] }, c.label)))] })), tab === 'embed' && survey && (_jsxs("section", { children: [_jsx("h2", { children: "Embed code" }), _jsx("pre", { style: { background: '#f1f5f9', padding: '1rem', overflow: 'auto' }, children: `<iframe src="${embedUrl}" width="100%" height="480" frameborder="0"></iframe>` })] }))] }));
}
