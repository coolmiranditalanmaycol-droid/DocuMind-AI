// Node.js carga las variables de entorno antes de importar este archivo.
function positiveInteger(value, fallback) {
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

export const config = {
    port: positiveInteger(process.env.PORT, 3001),
    apiKey: process.env.GEMINI_API_KEY?.trim() || '',
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash',
    allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    trustProxy: process.env.TRUST_PROXY === '1',
    accessCode: process.env.DEMO_ACCESS_CODE?.trim() || '',
    dailyLimit: positiveInteger(process.env.DAILY_AI_LIMIT, 60),
    maxTextLength: 120_000,
};
