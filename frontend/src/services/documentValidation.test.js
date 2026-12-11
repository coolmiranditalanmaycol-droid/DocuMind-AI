import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFile, validateText, MAX_FILE_BYTES } from './documentValidation.js';

test('admite PDF y TXT independientemente de mayúsculas', () => {
    assert.equal(validateFile({ name: 'informe.PDF', size: 100 }), 'pdf');
    assert.equal(validateFile({ name: 'datos.txt', size: 10 }), 'txt');
});

test('rechaza formatos, archivos vacíos y archivos demasiado grandes', () => {
    assert.throws(() => validateFile({ name: 'foto.png', size: 20 }), /PDF y TXT/);
    assert.throws(() => validateFile({ name: 'vacio.txt', size: 0 }), /vacío/);
    assert.throws(() => validateFile({ name: 'grande.pdf', size: MAX_FILE_BYTES + 1 }), /10 MB/);
});

test('valida el texto extraído', () => {
    assert.equal(validateText('  hola  '), 'hola');
    assert.throws(() => validateText('   '), /texto procesable/);
    assert.throws(() => validateText('a'.repeat(120001)), /120 000/);
});
