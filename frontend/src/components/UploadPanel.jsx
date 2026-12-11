import React, { useRef, useState } from 'react';

export default function UploadPanel({ document, busy, onSelect, onClear }) {
    const fileInput = useRef(null);
    const [dragging, setDragging] = useState(false);

    function handleDrop(event) {
        event.preventDefault();
        setDragging(false);

        if (!busy) {
            onSelect(event.dataTransfer.files[0]);
        }
    }

    return (
        <section className="panel upload-panel" aria-labelledby="upload-title">
            <div className="section-label">01 / DOCUMENTO</div>
            <h2 id="upload-title">Carga tu archivo</h2>
            <p className="muted">Extraemos el texto directamente en tu navegador.</p>
            <div
                className={`dropzone ${dragging ? 'dragging' : ''}`}
                onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
            >
                <div className="upload-icon" aria-hidden="true">↑</div>
                <strong>Arrastra y suelta tu documento</strong>
                <span className="muted">PDF o TXT · Máximo 10 MB</span>
                <input
                    ref={fileInput}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    hidden
                    onChange={(event) => {
                        onSelect(event.target.files[0]);
                        event.target.value = '';
                    }}
                />
                <button className="button primary" disabled={busy} onClick={() => fileInput.current.click()}>
                    Seleccionar archivo
                </button>
            </div>
            {document && (
                <div className="file-card">
                    <span className="file-type">{document.type}</span>
                    <div className="file-detail">
                        <strong>{document.name}</strong>
                        <small>{(document.size / 1024).toFixed(1)} KB · {document.text.length.toLocaleString('es-PE')} caracteres</small>
                    </div>
                    <button className="button small" onClick={onClear}>Quitar</button>
                </div>
            )}
        </section>
    );
}
