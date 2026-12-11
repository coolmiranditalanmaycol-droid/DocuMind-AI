import { createHash, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';

function digest(value) {
    return createHash('sha256').update(value).digest();
}

export function requireAccessCode(req, res, next) {
    if (!config.accessCode) {
        return next();
    }

    const supplied = req.get('X-Demo-Code') || '';

    if (!timingSafeEqual(digest(supplied), digest(config.accessCode))) {
        return res.status(403).json({ error: 'Código de acceso incorrecto o ausente.' });
    }

    return next();
}

// Presupuesto sencillo en memoria: se reinicia al cambiar el día UTC o el proceso.
let currentDay = '';
let requests = 0;

export function reserveAIRequest(req, res, next) {
    if (!config.apiKey) {
        return res.status(503).json({ error: 'Falta configurar GEMINI_API_KEY en el backend.' });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (today !== currentDay) {
        currentDay = today;
        requests = 0;
    }

    if (requests >= config.dailyLimit) {
        return res.status(429).json({ error: 'Se alcanzó el límite diario de demostración.' });
    }

    requests += 1;
    return next();
}
