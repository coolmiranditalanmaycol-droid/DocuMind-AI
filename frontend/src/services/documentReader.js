import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { validateFile, validateText, MAX_PAGES, MAX_TEXT_LENGTH } from './documentValidation.js';

// Vite incluye el worker de PDF.js en el build; no depende de un CDN.
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

async function readPDF(file) {
    const data = new Uint8Array(await file.arrayBuffer());
    const loadingTask = pdfjs.getDocument({
        data,
        isEvalSupported: false,
    });

    try {
        const pdf = await loadingTask.promise;

        if (pdf.numPages > MAX_PAGES) {
            throw new Error('El PDF supera el límite de 80 páginas.');
        }

        const pages = [];
        let length = 0;

        // Cada página se procesa de forma secuencial para conservar el orden.
        for (let number = 1; number <= pdf.numPages; number += 1) {
            const page = await pdf.getPage(number);
            const content = await page.getTextContent();
            const text = content.items
                .filter((item) => typeof item.str === 'string')
                .map((item) => item.str + (item.hasEOL ? '\n' : ' '))
                .join('')
                .trim();

            if (text) {
                pages.push(`[Página ${number}]\n${text}`);
                length += text.length + 25;
            }

            page.cleanup();

            if (length > MAX_TEXT_LENGTH) {
                throw new Error('El documento supera 120 000 caracteres. Divídelo.');
            }
        }

        return {
            text: validateText(pages.join('\n\n')),
            pages: pdf.numPages,
            readablePages: pages.length,
        };
    } finally {
        // Libera el documento y el worker aunque ocurra un error.
        await loadingTask.destroy();
    }
}

export async function readDocument(file) {
    const extension = validateFile(file);
    const result = extension === 'pdf'
        ? await readPDF(file)
        : { text: validateText(await file.text()), pages: null, readablePages: null };

    return {
        name: file.name,
        size: file.size,
        type: extension.toUpperCase(),
        ...result,
    };
}
