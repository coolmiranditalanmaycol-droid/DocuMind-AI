import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import documentRoutes from './routes/documentRoutes.js';
import { AIError } from './services/gemini.js';

const app = express();
app.disable('x-powered-by');

if (config.trustProxy) {
    app.set('trust proxy', 1);
}

app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || config.allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error('Origen no autorizado.');
        error.status = 403;
        return callback(error);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Demo-Code'],
}));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', aiConfigured: Boolean(config.apiKey) });
});

app.use('/api', rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Demasiadas solicitudes. Intenta en un minuto.' },
}));

app.use(express.json({ limit: '1mb' }));
app.use('/api', documentRoutes);

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada.' });
});

// Middleware de errores: no registra el contenido del documento ni la clave.
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON no válido.' });
    }
    if (error instanceof AIError || error.status === 403) {
        return res.status(error.status).json({ error: error.message });
    }
    console.error('Error de procesamiento:', error.name);
    return res.status(502).json({ error: 'No se pudo procesar la respuesta. Intenta nuevamente.' });
});

app.listen(config.port, '0.0.0.0', () => {
    console.log(`DocuMind API disponible en el puerto ${config.port}`);
    console.log(config.apiKey ? 'Gemini: clave configurada (sin verificar).' : 'Gemini: falta configurar la clave.');
});
