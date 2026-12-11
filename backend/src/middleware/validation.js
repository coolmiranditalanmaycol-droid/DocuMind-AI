import { config } from '../config.js';

export function validateDocument(body, requireQuestion = false) {
    if (!body || typeof body.text !== 'string' || !body.text.trim()) {
        throw new Error('El documento debe contener texto procesable.');
    }

    const text = body.text.trim();

    if (text.length > config.maxTextLength) {
        throw new Error('El documento excede el máximo de 120 000 caracteres.');
    }

    if (!requireQuestion) {
        return { text };
    }

    if (typeof body.question !== 'string' || !body.question.trim()) {
        throw new Error('Escribe una pregunta válida.');
    }

    const question = body.question.trim();

    if (question.length > 1000) {
        throw new Error('La pregunta no puede superar 1000 caracteres.');
    }

    return { text, question };
}
