import { config } from '../config.js';
import { SYSTEM_INSTRUCTION, analysisPrompt, questionPrompt } from './prompts.js';
import { parseAnalysis, parseAnswer } from './responseParser.js';

export class AIError extends Error {
    constructor(message, status = 502) {
        super(message);
        this.status = status;
    }
}

export async function generateJSON(prompt, fetcher = fetch) {
    if (!config.apiKey) {
        throw new AIError('Falta configurar GEMINI_API_KEY en el backend.', 503);
    }

    const model = encodeURIComponent(config.model);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    let response;

    try {
        response = await fetcher(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': config.apiKey,
            },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json',
                    maxOutputTokens: 8192,
                },
            }),
            signal: AbortSignal.timeout(90_000),
        });
    } catch (error) {
        throw new AIError(error.name === 'TimeoutError' ? 'Gemini tardó demasiado en responder.' : 'No se pudo conectar con Gemini.');
    }

    if (!response.ok) {
        // No reenviar mensajes del proveedor que podrían incluir información privada.
        if (response.status === 429) {
            throw new AIError('Cuota de Gemini agotada o límite de solicitudes alcanzado.', 429);
        }

        if ([400, 401, 403, 404].includes(response.status)) {
            throw new AIError('Gemini rechazó la solicitud. Revisa la clave, los permisos y GEMINI_MODEL en el servidor.');
        }

        throw new AIError(`Gemini no está disponible (${response.status}).`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const result = candidate?.content?.parts
        ?.filter((part) => !part.thought && typeof part.text === 'string')
        .map((part) => part.text)
        .join('');

    if (!result || (candidate.finishReason && candidate.finishReason !== 'STOP')) {
        throw new AIError('Gemini no devolvió una respuesta completa. Intenta con un documento más corto.');
    }

    return result;
}

export async function analyze(text) {
    const raw = await generateJSON(analysisPrompt(text));
    return parseAnalysis(raw);
}

export async function answer(text, question) {
    const raw = await generateJSON(questionPrompt(text, question));
    return parseAnswer(raw, text);
}
