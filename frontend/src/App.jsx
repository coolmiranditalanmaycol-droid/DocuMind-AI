import React, { useRef, useState } from 'react';
import UploadPanel from './components/UploadPanel.jsx';
import AnalysisPanel from './components/AnalysisPanel.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import { readDocument } from './services/documentReader.js';
import { analyzeDocument, askDocument } from './services/api.js';
import { loadHistory, saveHistory } from './services/history.js';

export default function App() {
    const [document, setDocument] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [messages, setMessages] = useState([]);
    const [history, setHistory] = useState(loadHistory);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [accessCode, setAccessCode] = useState('');
    const [consent, setConsent] = useState(false);
    const generation = useRef(0);
    const pending = useRef(null);
    const busy = Boolean(status);

    function resetDocument() {
        // Invalida los resultados de solicitudes antiguas al limpiar o cambiar archivo.
        generation.current += 1;
        pending.current?.abort();
        pending.current = null;
        setDocument(null);
        setAnalysis(null);
        setMessages([]);
        setError('');
        setStatus('');
        setConsent(false);
    }

    async function handleSelect(file) {
        if (!file) {
            return;
        }

        resetDocument();
        const current = generation.current;
        setStatus('reading');

        try {
            const result = await readDocument(file);
            if (generation.current === current) setDocument(result);
        } catch (problem) {
            if (generation.current === current) setError(problem.message);
        } finally {
            if (generation.current === current) setStatus('');
        }
    }

    async function runAI(operation, action) {
        if (!document || busy || pending.current || !consent) {
            return;
        }

        const current = generation.current;
        const controller = new AbortController();
        pending.current = controller;
        setError('');
        setStatus(operation);

        try {
            await action(controller.signal, () => generation.current === current);
        } catch (problem) {
            if (generation.current === current && problem.name !== 'AbortError') {
                setError(problem.message);
            }
        } finally {
            if (generation.current === current) {
                pending.current = null;
                setStatus('');
            }
        }
    }

    async function handleAnalyze() {
        await runAI('analyzing', async (signal, isCurrent) => {
            const result = await analyzeDocument(document, accessCode, signal);
            if (!isCurrent()) {
                return;
            }

            setAnalysis(result);
            const entry = {
                name: document.name,
                date: new Date().toISOString(),
                type: document.type,
            };
            const next = [entry, ...history].slice(0, 8);
            setHistory(next);
            saveHistory(next);
        });
    }

    async function handleAsk(question) {
        await runAI('asking', async (signal, isCurrent) => {
            setMessages((previous) => [...previous, { role: 'user', text: question }]);
            const result = await askDocument(document, question, accessCode, signal);
            if (!isCurrent()) {
                return;
            }

            setMessages((previous) => [...previous, {
                role: 'assistant',
                text: result.answer,
                evidence: result.evidence,
            }]);
        });
    }

    function clearHistory() {
        setHistory([]);
        saveHistory([]);
    }

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <a className="brand" href="#inicio">
                    <span className="brand-icon">D</span>
                    DocuMind <b>AI</b>
                </a>
                <div className="sidebar-label">ESPACIO DE TRABAJO</div>
                <nav aria-label="Navegación principal">
                    <a href="#inicio" className="nav-link active">▦ &nbsp; Analizador</a>
                    <a href="#resultados" className="nav-link">✦ &nbsp; Resultados</a>
                    <a href="#consultas" className="nav-link">◫ &nbsp; Consultas</a>
                    <a href="#historial" className="nav-link">◷ &nbsp; Historial</a>
                </nav>
                <div className="sidebar-bottom">
                    <span className="section-label">PROYECTO ACADÉMICO</span>
                    <strong>SENATI · Tarea 09</strong>
                    <small>Hanz Piero Valdez Espinoza</small>
                </div>
            </aside>
            <main id="inicio" className="workspace">
                <header className="topbar">
                    <span>Espacio de trabajo / Analizador</span>
                    <span className="status-pill"><i /> Gemini API</span>
                </header>
                <div className="hero">
                    <div>
                        <div className="section-label">LECTURA INTELIGENTE</div>
                        <h1>Comprende más.<br />Lee menos.</h1>
                        <p>Convierte documentos en conocimiento con inteligencia artificial.</p>
                    </div>
                    <button className="button secondary" onClick={resetDocument}>
                        Limpiar documento
                    </button>
                </div>
                <div className="stats">
                    <div>
                        <span>Documento</span>
                        <strong>{document?.type || '—'}</strong>
                    </div>
                    <div>
                        <span>Páginas PDF</span>
                        <strong>{document?.pages ?? '—'}</strong>
                    </div>
                    <div>
                        <span>Caracteres</span>
                        <strong>{document?.text.length.toLocaleString('es-PE') || '0'}</strong>
                    </div>
                    <div>
                        <span>Estado</span>
                        <strong>{status ? 'Procesando' : analysis ? 'Analizado' : document ? 'Listo' : 'Pendiente'}</strong>
                    </div>
                </div>
                {error && (
                    <div className="alert error" role="alert">
                        {error}
                        <button onClick={() => setError('')} aria-label="Cerrar aviso">×</button>
                    </div>
                )}
                {status === 'reading' && <div className="alert" role="status">Extrayendo contenido del archivo…</div>}
                <div className="document-grid">
                    <UploadPanel
                        document={document}
                        busy={busy}
                        onSelect={handleSelect}
                        onClear={resetDocument}
                    />
                    <section className="panel preview-panel">
                        <div className="section-label">02 / CONTENIDO</div>
                        <h2>Vista previa</h2>
                        {document?.pages && document.readablePages < document.pages && (
                            <p className="alert">
                                Solo {document.readablePages} de {document.pages} páginas contienen texto extraíble.
                                No se aplica OCR.
                            </p>
                        )}
                        <div className="preview" tabIndex={0} aria-label="Texto extraído">
                            {document ? (
                                <pre>{document.text}</pre>
                            ) : (
                                <div className="empty-state">
                                    <span aria-hidden="true">▤</span>
                                    <p>El texto extraído aparecerá aquí.</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
                <section className="privacy-panel">
                    <div>
                        <strong>Privacidad del documento</strong>
                        <p>
                            Al analizar o preguntar, el texto se envía a nuestro servidor y a Google Gemini.
                            No cargues información confidencial.
                        </p>
                        <label className="consent">
                            <input
                                type="checkbox"
                                checked={consent}
                                onChange={(event) => setConsent(event.target.checked)}
                                disabled={!document || busy}
                            />
                            Acepto enviar el texto para procesarlo con IA.
                        </label>
                    </div>
                    <label className="access-label">
                        Código de acceso (si se requiere)
                        <input
                            type="password"
                            value={accessCode}
                            onChange={(event) => setAccessCode(event.target.value)}
                            autoComplete="off"
                            maxLength={128}
                        />
                    </label>
                </section>
                <div id="resultados">
                    <AnalysisPanel
                        analysis={analysis}
                        busy={status === 'analyzing'}
                        canAnalyze={Boolean(document && consent && !busy)}
                        onAnalyze={handleAnalyze}
                    />
                </div>
                <div id="consultas">
                    <ChatPanel
                        key={generation.current}
                        messages={messages}
                        busy={status === 'asking'}
                        enabled={Boolean(document && consent && !busy)}
                        onAsk={handleAsk}
                    />
                </div>
                <section id="historial" className="panel">
                    <div className="panel-heading">
                        <div>
                            <div className="section-label">05 / ACTIVIDAD LOCAL</div>
                            <h2>Historial de análisis</h2>
                        </div>
                        <button className="button small" onClick={clearHistory} disabled={!history.length || busy}>
                            Borrar historial
                        </button>
                    </div>
                    {history.length ? (
                        history.map((item, index) => (
                            <div className="history-row" key={index}>
                                <span className="file-type">{item.type}</span>
                                <strong>{item.name}</strong>
                                <small>{new Date(item.date).toLocaleString('es-PE')}</small>
                            </div>
                        ))
                    ) : (
                        <p className="muted">
                            No hay documentos analizados. Solo se guardan nombres y fechas en este navegador.
                        </p>
                    )}
                </section>
                <footer>DocuMind AI · React, PDF.js, Node.js y Gemini · Proyecto educativo 2026</footer>
            </main>
        </div>
    );
}
