import React from 'react';

function ListSection({ title, items }) {
    return (
        <div className="result-card">
            <h3>{title}</h3>
            {items.length ? (
                <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
            ) : <p className="muted">No se identificaron datos.</p>}
        </div>
    );
}

export default function AnalysisPanel({ analysis, busy, canAnalyze, onAnalyze }) {
    return (
        <section className="panel" aria-labelledby="analysis-title">
            <div className="panel-heading">
                <div>
                    <div className="section-label">03 / INTELIGENCIA ARTIFICIAL</div>
                    <h2 id="analysis-title">Análisis inteligente</h2>
                </div>
                <button className="button primary" onClick={onAnalyze} disabled={!canAnalyze || busy}>
                    {busy ? 'Procesando…' : 'Analizar con IA'}
                </button>
            </div>
            {!analysis ? (
                <div className="empty-state">
                    <span aria-hidden="true" className="spark">✦</span>
                    <strong>Descubre lo esencial de tu documento</strong>
                    <p>Genera un resumen, ideas principales, palabras clave y datos relevantes.</p>
                </div>
            ) : (
                <div className="results" aria-live="polite">
                    <div className="result-card summary">
                        <h3>Resumen automático</h3>
                        <p>{analysis.summary}</p>
                    </div>
                    <ListSection title="Ideas principales" items={analysis.mainIdeas} />
                    <div className="result-card">
                        <h3>Palabras clave</h3>
                        <div className="tags">
                            {analysis.keywords.map((word, index) => <span key={index}>{word}</span>)}
                            {!analysis.keywords.length && <p className="muted">No se identificaron palabras clave.</p>}
                        </div>
                    </div>
                    <ListSection title="Fechas" items={analysis.dates} />
                    <ListSection title="Nombres y entidades" items={analysis.names} />
                    <ListSection title="Datos relevantes" items={analysis.relevantData} />
                </div>
            )}
        </section>
    );
}
