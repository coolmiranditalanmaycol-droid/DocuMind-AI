import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDocument } from '../src/middleware/validation.js';
import { parseAnalysis, parseAnswer } from '../src/services/responseParser.js';
import { analysisPrompt, questionPrompt } from '../src/services/prompts.js';
import { generateJSON, AIError } from '../src/services/gemini.js';
import { config } from '../src/config.js';

test('valida texto y pregunta', () => {
    assert.deepEqual(validateDocument({ text: ' dato ' }), { text: 'dato' });
    assert.deepEqual(validateDocument({ text: 'dato', question: ' ¿Qué? ' }, true), { text: 'dato', question: '¿Qué?' });
    assert.throws(() => validateDocument({ text: '' }), /procesable/);
    assert.throws(() => validateDocument({ text: 'a'.repeat(120001) }), /120 000/);
    assert.throws(() => validateDocument({ text: 'dato', question: '' }, true), /pregunta/);
    assert.throws(() => validateDocument({ text: 'dato', question: 'a'.repeat(1001) }, true), /1000/);
});

test('organiza respuesta de análisis y rechaza formato inválido', () => {
    const sample = { summary: 'Resumen', mainIdeas: ['Idea'], keywords: ['IA'], dates: [], names: [], relevantData: [] };
    assert.deepEqual(parseAnalysis(JSON.stringify(sample)), sample);
    assert.throws(() => parseAnalysis('{}'), /incompleta/);
});

test('excluye citas inventadas', () => {
    const result = parseAnswer(JSON.stringify({ answer: 'La fecha es 10 de diciembre.', evidence: ['10 de diciembre', '30 de enero'] }), 'El taller inicia el 10 de diciembre.');
    assert.deepEqual(result.evidence, ['10 de diciembre']);
});

test('los prompts separan la pregunta y el texto', () => {
    assert.equal(JSON.parse(analysisPrompt('Texto')).document, 'Texto');
    assert.equal(JSON.parse(questionPrompt('Texto', 'Pregunta')).question, 'Pregunta');
});

test('Gemini: petición simulada sin credenciales reales, formato y cuota', async () => {
    const previous = config.apiKey;
    config.apiKey = 'clave-ficticia-de-prueba';

    try {
        const result = await generateJSON('Prueba', async (url, options) => {
            assert.match(url, /generativelanguage.googleapis.com/);
            assert.equal(options.headers['x-goog-api-key'], 'clave-ficticia-de-prueba');
            assert.equal(JSON.parse(options.body).generationConfig.responseMimeType, 'application/json');
            return { ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{"ok":true}' }] } }] }) };
        });
        assert.equal(result, '{"ok":true}');
        await assert.rejects(generateJSON('Prueba', async () => ({ ok: false, status: 429 })), (error) => error instanceof AIError && error.status === 429);
    } finally {
        config.apiKey = previous;
    }
});
