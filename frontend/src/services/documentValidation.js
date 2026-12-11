export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TEXT_LENGTH = 120_000;
export const MAX_PAGES = 80;

// La extensión y el tamaño se comprueban antes de leer el archivo.
export function validateFile(file) {
    if (!file) {
        throw new Error('Selecciona un documento.');
    }

    const extension = file.name.split('.').pop().toLowerCase();

    if (!['pdf', 'txt'].includes(extension)) {
        throw new Error('Solo se admiten documentos PDF y TXT.');
    }

    if (file.size === 0) {
        throw new Error('El archivo está vacío.');
    }

    if (file.size > MAX_FILE_BYTES) {
        throw new Error('El archivo supera el límite de 10 MB.');
    }

    return extension;
}

export function validateText(text) {
    const cleanText = text.trim();

    if (!cleanText) {
        throw new Error('No se encontró texto procesable. Los PDF escaneados requieren OCR.');
    }

    if (cleanText.length > MAX_TEXT_LENGTH) {
        throw new Error('El texto supera 120 000 caracteres. Divide el documento.');
    }

    return cleanText;
}
