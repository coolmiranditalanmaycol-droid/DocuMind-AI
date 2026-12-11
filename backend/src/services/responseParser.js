function stringList(value, limit = 12) {
    if (!Array.isArray(value)) {
        throw new Error('La IA devolvió una lista con formato incorrecto.');
    }

    return value
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim())
        .slice(0, limit);
}

function requiredString(value) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new Error('La IA devolvió una respuesta incompleta.');
    }

    return value.trim();
}

export function parseJSON(text) {
    // Algunos modelos incluyen delimitadores Markdown a pesar de solicitar JSON.
    return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
}

export function parseAnalysis(raw) {
    const data = parseJSON(raw);

    return {
        summary: requiredString(data.summary),
        mainIdeas: stringList(data.mainIdeas),
        keywords: stringList(data.keywords, 20),
        dates: stringList(data.dates),
        names: stringList(data.names),
        relevantData: stringList(data.relevantData),
    };
}

function normalize(text) {
    return text.replace(/\s+/g, ' ').trim();
}

export function parseAnswer(raw, originalText) {
    const data = parseJSON(raw);
    const normalizedDocument = normalize(originalText);

    // Solo se muestran citas cuya redacción aparece en el texto original.
    const evidence = stringList(data.evidence, 3)
        .filter((quote) => normalizedDocument.includes(normalize(quote)));

    return { answer: requiredString(data.answer), evidence };
}
