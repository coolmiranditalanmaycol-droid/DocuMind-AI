import React, { useState } from 'react';

export default function ChatPanel({ messages, busy, enabled, onAsk }) {
    const [question, setQuestion] = useState('');

    async function handleSubmit(event) {
        event.preventDefault();
        const value = question.trim();

        if (!value || busy || !enabled) {
            return;
        }

        setQuestion('');
        await onAsk(value);
    }

    return (
        <section className="panel" aria-labelledby="chat-title">
            <div className="section-label">04 / CONSULTAS</div>
            <h2 id="chat-title">Conversa con el documento</h2>
            <p className="muted">Cada respuesta utiliza el texto extraído como contexto.</p>
            <div className="messages" aria-live="polite">
                {!messages.length && <p className="muted">¿Cuál es el tema principal? ¿Qué conclusiones presenta? Escribe tu pregunta.</p>}
                {messages.map((message, index) => (
                    <div className={`message ${message.role}`} key={index}>
                        <strong>{message.role === 'user' ? 'Tú' : 'DocuMind AI'}</strong>
                        <p>{message.text}</p>
                        {message.evidence?.length > 0 && (
                            <div className="evidence">
                                <small>Fragmentos textuales del documento</small>
                                {message.evidence.map((quote, i) => <blockquote key={i}>{quote}</blockquote>)}
                            </div>
                        )}
                    </div>
                ))}
                {busy && <p className="muted">Consultando el documento…</p>}
            </div>
            <form className="chat-form" onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="question">Pregunta</label>
                <input
                    id="question"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Escribe tu pregunta aquí…"
                    maxLength={1000}
                    disabled={!enabled || busy}
                />
                <button className="button primary" disabled={!enabled || busy || !question.trim()}>Enviar</button>
            </form>
        </section>
    );
}
