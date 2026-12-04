import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

interface Note {
  slug: string;
  title: string;
  body: string;
  photo?: { file: string; alt: string; width: number; height: number };
}

interface Phase {
  slug: string;
  title: string;
  notes: Note[];
}

const phases: Phase[] = [
  {
    slug: 'phase-2',
    title: 'Phase 2',
    notes: [{
      slug: 'like-a-tree-we-grow',
      title: 'Like a Tree We Grow',
      body: 'Work in progress',
      photo: {
        file: 'like-a-tree-we-grow.jpg',
        alt: 'A wide green tree in an open field at sunset',
        width: 1200,
        height: 675,
      },
    }],
  },
  {
    slug: 'phase-1',
    title: 'Phase 1',
    notes: [{
      slug: 'my-time-in-paris',
      title: 'My Time in Paris',
      body: 'Work in progress',
      photo: {
        file: 'my-time-in-paris.jpg',
        alt: 'A warmly lit Paris building seen from a grassy slope at night',
        width: 2048,
        height: 1028,
      },
    }],
  },
];

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const template = readFileSync(new URL('./notes.html', import.meta.url), 'utf8');
const output = new URL('../dist/journal/', import.meta.url);

function writePage(slug: string, title: string, content: string): void {
  const folder = new URL(slug ? `${slug}/` : './', output);
  const heading = escapeHtml(title);
  const page = template
    .replace('<title>Journal |', () => `<title>${slug ? heading : 'Journal'} |`)
    .replace('<h1>My Writings.</h1>', () => `<h1>${heading}</h1>`)
    .replace('          <!-- notes -->', () => content.split('\n').map(line => '    ' + line).join('\n'));
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), page);
}

function photoMarkup(note: Note, decorative = false): string {
  if (!note.photo) return '';
  const { file, alt, width, height } = note.photo;
  if (!existsSync(new URL(`../assets/${file}`, output))) return '';
  return `<img class="journal-photo" src="/assets/${file}" width="${width}" height="${height}" alt="${decorative ? '' : escapeHtml(alt)}">`;
}

function postCards(notes: Note[]): string {
  if (!notes.length) return '<p class="journal-muted">No entries yet.</p>';
  return `<ul class="journal-posts">
          ${notes.map(note => `<li><a href="/journal/${note.slug}/">${photoMarkup(note, true)}<span>${escapeHtml(note.title)}</span></a></li>`).join('\n          ')}
        </ul>`;
}

writePage('', 'My Writings.', phases.map(phase => `      <section class="journal-phase" id="${phase.slug}">
        <h2>${phase.title}</h2>
        ${postCards(phase.notes)}
      </section>`).join('\n'));

function redirectOldPage(slug: string, target: string): void {
  const folder = new URL(slug ? `${slug}/` : './', new URL('../dist/notes/', import.meta.url));
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${target}">
  <title>Journal | Tanam Sethi</title>
</head>
<body><a href="${target}">Open Journal</a></body>
</html>
`);
}

redirectOldPage('', '/journal/');
for (const phase of phases) {
  redirectOldPage(phase.slug, `/journal/#${phase.slug}`);
  for (const note of phase.notes) {
    redirectOldPage(note.slug, `/journal/${note.slug}/`);
    const photo = photoMarkup(note);
    writePage(note.slug, note.title, [
      photo && `      ${photo}`,
      `      <p class="journal-muted">${escapeHtml(note.body)}</p>`,
    ].filter(Boolean).join('\n'));
  }
}
