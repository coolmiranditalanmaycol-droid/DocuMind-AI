const STORAGE_KEY = 'documind-history-v1';

// Solo se almacenan metadatos, nunca el texto ni las respuestas.
export function loadHistory() {
    try {
        const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(value) ? value.slice(0, 8) : [];
    } catch {
        return [];
    }
}

export function saveHistory(entries) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 8)));
    } catch {
        // La aplicación sigue funcionando si el almacenamiento no está disponible.
    }
}
