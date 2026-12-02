import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

interface Note {
  title: string;
  body: string;
}

const notes: Note[] = [];

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const content = notes.length
  ? notes.map(({ title, body }) =>
      `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(body)}</p></section>`
    ).join('\n      ')
  : '<p>No notes yet.</p>';

const template = readFileSync(new URL('./notes.html', import.meta.url), 'utf8');
const output = new URL('../dist/notes/', import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL('index.html', output), template.replace('<!-- notes -->', () => content));
