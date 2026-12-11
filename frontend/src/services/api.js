const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

// Toda la comunicación con Gemini pasa por el backend.
async function request(path, body, accessCode, signal) {
    let response;

    try {
        response = await fetch(`${API_URL}/api${path}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(accessCode ? { 'X-Demo-Code': accessCode } : {}),
            },
            body: JSON.stringify(body),
            signal,
        });
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error;
        }

        throw new Error('No se pudo conectar al servidor. Revisa que el backend esté activo.');
    }

    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
        throw new Error(data?.error || `Error del servidor (${response.status}).`);
    }

    return data;
}

export function analyzeDocument(document, accessCode, signal) {
    return request('/analyze', { text: document.text }, accessCode, signal);
}

export function askDocument(document, question, accessCode, signal) {
    return request('/ask', { text: document.text, question }, accessCode, signal);
}
