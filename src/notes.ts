import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

interface Note {
  slug: string;
  title: string;
  body: string;
}

const notes: Note[] = [
  { slug: 'like-a-tree-we-grow', title: 'Like a Tree We Grow', body: 'Work in progress' },
];

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const template = readFileSync(new URL('./notes.html', import.meta.url), 'utf8');
const output = new URL('../dist/notes/', import.meta.url);
mkdirSync(output, { recursive: true });

const entries = notes.map(({ slug, title }) =>
  `<p><a href="/notes/${slug}/">${escapeHtml(title)}</a></p>`
).join('\n      ');
writeFileSync(new URL('index.html', output), template.replace('<!-- notes -->', () => entries));

for (const { slug, title, body } of notes) {
  const folder = new URL(`${slug}/`, output);
  const heading = escapeHtml(title);
  const page = template
    .replace('<title>Journal |', () => `<title>${heading} |`)
    .replace('<h1>My Writings.</h1>', () => `<h1>${heading}</h1>`)
    .replace('aria-current="page"', '')
    .replace('href="/notes/" >', 'href="/notes/">')
    .replace('      <!-- notes -->\n', () => body ? `      <p>${escapeHtml(body)}</p>\n` : '');
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), page);
}
