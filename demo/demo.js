// The coherentpdf.js demo. The files and steps chosen on the left are turned into
// a program (see "Making the program"), which is shown on the right and run, just
// as shown, by worker.js. pdf.js then draws the result in the middle.
import * as pdfjs from './vendor/pdfjs/pdf.min.js';

const here = new URL('.', import.meta.url).href;
pdfjs.GlobalWorkerOptions.workerSrc = here + 'vendor/pdfjs/pdf.worker.min.js';

const $ = id => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.includes('-') || k === 'for') e.setAttribute(k, v); else e[k] = v;
  }
  e.append(...children);
  return e;
}

// ---- The worker ----------------------------------------------------------

let worker, workerReady, waiting = new Map(), nextId = 1;
let onPage = false;  // true if the library runs on the page, holding it up as it works

function received(data, ready) {
  if (data.ready) { $('version').textContent = data.version; ready(); return; }
  waiting.get(data.id)?.(data);
  waiting.delete(data.id);
}

const inWorker = () => new Promise((resolve, reject) => {
  worker = new Worker(here + 'worker.js');
  worker.onerror = e => { e.preventDefault(); reject(new Error(e.message || 'the worker did not start')); };
  worker.onmessage = ({data}) => received(data, resolve);
});

// Used if the library won't load in a worker: see worker.js.
const inFrame = () => new Promise((resolve, reject) => {
  const frame = el('iframe', {src: here + 'engine.html', hidden: true, title: 'coherentpdf.js'});
  const listen = e => { if (e.source === frame.contentWindow) received(e.data, resolve); };
  addEventListener('message', listen);
  frame.onload = () => {
    // Scripts have run by now, so if the library isn't there, it never will be
    if (!frame.contentWindow.coherentpdf) reject(new Error('dist/coherentpdf.browser.min.js did not load'));
  };
  worker = {
    postMessage: m => frame.contentWindow.postMessage(m, location.origin),
    terminate: () => { removeEventListener('message', listen); frame.remove(); },
  };
  document.body.append(frame);
});

function startWorker() {
  workerReady = (onPage ? inFrame() : inWorker().catch(() => {
    worker.terminate();
    onPage = true;
    return inFrame();
  }));
  workerReady.catch(e => { problem('coherentpdf.js could not be started: ' + e.message); $('status').textContent = 'Not loaded'; });
}

async function ask(job, data) {
  await workerReady;
  const id = nextId++;
  return new Promise(resolve => {
    waiting.set(id, resolve);
    worker.postMessage({id, job, ...data});
  });
}

function restartWorker() {
  worker.terminate();
  const old = [...waiting.values()];
  waiting.clear();
  startWorker();
  old.forEach(f => f({ok: false, stopped: true, notes: []}));
}

// ---- The steps -----------------------------------------------------------

const js = s => "'" + String(s).replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '') + "'";
const num = (v, d = 0) => Number.isFinite(parseFloat(v)) ? parseFloat(v) : d;
const rgb = h => [1, 3, 5].map(i => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(2)).join(', ');
const range = v => js(v.trim() || 'all');

const RANGE = {key: 'range', label: 'Pages', value: 'all', hint: 'For example 1-3, 5, end, odd, even or reverse'};
const PLACES = [['topLeft', 'Top left'], ['top', 'Top'], ['topRight', 'Top right'],
  ['bottomLeft', 'Bottom left'], ['bottom', 'Bottom'], ['bottomRight', 'Bottom right']];
const PAPERS = [['a4portrait', 'A4 portrait'], ['a4landscape', 'A4 landscape'], ['a3portrait', 'A3 portrait'],
  ['a3landscape', 'A3 landscape'], ['a5portrait', 'A5 portrait'], ['usletterportrait', 'US letter portrait'],
  ['usletterlandscape', 'US letter landscape'], ['uslegalportrait', 'US legal portrait']];
const FONTS = [['helvetica', 'Helvetica'], ['helveticaBold', 'Helvetica Bold'], ['timesRoman', 'Times'],
  ['timesBold', 'Times Bold'], ['courier', 'Courier'], ['courierBold', 'Courier Bold']];

// Where text goes for each anchor: the two position arguments
const inset = (place, d) =>
  place === 'diagonal' ? '0, 0' : /Left|Right/.test(place) ? `${d}, ${d}` : `${d}, 0`;

function addText({text, pages, place, distance, font, size, colour, opacity, bates = 0, pad = 0, midline}) {
  const justify = /Right/.test(place) ? 'rightJustify' : /Left/.test(place) ? 'leftJustify' : 'centreJustify';
  return `coherentpdf.addText(
  false, pdf, ${pages}, ${js(text)},
  coherentpdf.${place}, ${inset(place, distance)},
  // line spacing, first Bates number, digits
  1, ${bates}, ${pad},
  // font, size, red, green, blue
  coherentpdf.${font}, ${size}, ${rgb(colour)},
  // underneath, box, outline, opacity
  false, '/CropBox', false, ${opacity},
  coherentpdf.${justify}, ${midline}, false, 0, false, '', 1);`;
}

const STEPS = {
  select: {
    name: 'Choose pages', fields: [{...RANGE, value: '1-4', wide: true}],
    code: p => `pdf = coherentpdf.selectPages(pdf, ${range(p.range)});`,
  },
  rotate: {
    name: 'Rotate', fields: [RANGE, {key: 'angle', label: 'Clockwise by', type: 'select', value: '90', options: [['90', '90°'], ['180', '180°'], ['270', '270°']]}],
    code: p => `coherentpdf.rotateBy(pdf, ${range(p.range)}, ${num(p.angle)});
coherentpdf.upright(pdf, ${range(p.range)});`,
  },
  scale: {
    name: 'Fit to paper', fields: [RANGE, {key: 'paper', label: 'Paper', type: 'select', value: 'a4portrait', options: PAPERS}],
    code: p => `coherentpdf.scaleToFitPaper(pdf, ${range(p.range)}, coherentpdf.${p.paper}, 1, 0);`,
  },
  impose: {
    name: 'Several pages to a sheet',
    fields: [
      {key: 'x', label: 'Across', type: 'number', value: 2, min: 1, max: 20}, {key: 'y', label: 'Down', type: 'number', value: 1, min: 1, max: 20},
      {key: 'margin', label: 'Margin', type: 'number', value: 0, min: 0}, {key: 'gap', label: 'Gap', type: 'number', value: 0, min: 0}],
    code: p => `coherentpdf.impose(
  pdf, 'all', ${num(p.x, 1)}, ${num(p.y, 1)},  // across, down
  false, false, false, false, false,
  ${num(p.margin)}, ${num(p.gap)}, 0);  // margin, spacing, border`,
  },
  toc: {
    name: 'Table of contents',
    fields: [{key: 'title', label: 'Title', value: 'Contents'}, {key: 'size', label: 'Text size', type: 'number', value: 13, min: 4}],
    code: p => `coherentpdf.tableOfContents(pdf, coherentpdf.helvetica, ${num(p.size, 12)}, ${js(p.title)}, true, true);`,
  },
  watermark: {
    name: 'Text or watermark',
    fields: [
      {key: 'text', label: 'Text', value: 'DRAFT', wide: true}, RANGE,
      {key: 'place', label: 'Place', type: 'select', value: 'diagonal', options: [['diagonal', 'Diagonal'], ...PLACES]},
      {key: 'font', label: 'Font', type: 'select', value: 'helveticaBold', options: FONTS},
      {key: 'size', label: 'Size', type: 'number', value: 120, min: 1},
      {key: 'colour', label: 'Colour', type: 'color', value: '#17171c'},
      {key: 'opacity', label: 'Opacity %', type: 'number', value: 35, min: 1, max: 100}],
    code: p => addText({text: p.text, pages: range(p.range), place: p.place, distance: 24, font: p.font,
      size: num(p.size, 12), colour: p.colour, opacity: num(p.opacity, 100) / 100, midline: p.place === 'diagonal'}),
  },
  numbers: {
    name: 'Page numbers',
    fields: [
      {key: 'style', label: 'Style', type: 'select', value: '%Page', wide: true, options: [
        ['%Page', '1, 2, 3'], ['Page %Page of %EndPage', 'Page 1 of 8'], ['%roman', 'i, ii, iii'], ['bates', 'Bates: 000001']]},
      {...RANGE}, {key: 'place', label: 'Place', type: 'select', value: 'bottomRight', options: PLACES},
      {key: 'size', label: 'Size', type: 'number', value: 12, min: 1}, {key: 'colour', label: 'Colour', type: 'color', value: '#17171c'},
      {key: 'prefix', label: 'Bates prefix', value: '', wide: true, when: p => p.style === 'bates'}],
    code: p => {
      const bates = p.style === 'bates';
      return addText({text: bates ? p.prefix + '%Bates' : p.style, pages: range(p.range), place: p.place, distance: 24,
        font: 'helveticaBold', size: num(p.size, 12), colour: p.colour, opacity: 1, bates: bates ? 1 : 0, pad: bates ? 6 : 0, midline: false});
    },
  },
  logo: {
    name: 'Stamp a logo',
    fields: [{key: 'file', label: 'PDF, PNG or JPEG', type: 'file', wide: true}, RANGE,
      {key: 'place', label: 'Place', type: 'select', value: 'topRight', options: PLACES},
      {key: 'scale', label: 'Size %', type: 'number', value: 100, min: 1}],
    code: (p, ctx) => {
      const logo = ctx.name('logo'), k = num(p.scale, 100) / 100;
      return `const ${logo} = ${opener(files.get(p.file), ctx.index(p.file))};` +
        (k !== 1 ? `\ncoherentpdf.scalePages(${logo}, 'all', ${k}, ${k});` : '') +
        `\ncoherentpdf.stampExtended(\n  ${logo}, pdf, ${range(p.range)}, true, false,\n  coherentpdf.${p.place}, ${inset(p.place, 24)}, '/CropBox');`;
    },
  },
  redact: {
    name: 'Redact', fields: [{key: 'boxes', type: 'boxes', wide: true}],
    // Text which touches a box goes. Pictures and drawings have the box cut out of them.
    code: p => !p.boxes.length ? '// Redact: no areas drawn yet' :
      `coherentpdf.redactReset();
coherentpdf.redactSetSpecs('remove,touches', 'chop', 'chop', 'chop', 'remove');
` + p.boxes.map(b => `coherentpdf.redactShape(pdf, '${b.page}', '${b.rect.join(' ')}');`).join('\n'),
  },
  black: {name: 'Make all text black', fields: [{...RANGE, wide: true}], code: p => `coherentpdf.blackText(pdf, ${range(p.range)});`},
  draft: {name: 'Take out the pictures', fields: [{...RANGE, wide: true}], code: p => `coherentpdf.draft(pdf, ${range(p.range)}, true);`},
  sanitize: {
    name: 'Remove hidden data', fields: [], about: 'Attachments, JavaScript, metadata, links, comments and invisible text.',
    code: () => 'coherentpdf.sanitize(pdf);',
  },
  info: {
    name: 'Title and author', fields: [{key: 'title', label: 'Title', value: '', wide: true}, {key: 'author', label: 'Author', value: '', wide: true}],
    code: p => `coherentpdf.setTitle(pdf, ${js(p.title)});\ncoherentpdf.setAuthor(pdf, ${js(p.author)});`,
  },
};

const newStep = (type, values = {}) => ({
  id: 's' + nextId++, type, on: true,
  p: {...Object.fromEntries(STEPS[type].fields.map(f => [f.key, f.type === 'boxes' ? [] : f.type === 'file' ? 'logo' : f.value])), ...structuredClone(values)},
});

const SAVE = {squeeze: false, password: '', split: 'one'};
// The telephone and account numbers in sample.pdf
const SAMPLE_BOXES = [{page: 8, rect: [48, 384, 240, 36]}, {page: 8, rect: [48, 316, 240, 36]}];
const PRESETS = [
  ['Book spreads', () => [newStep('numbers'), newStep('impose')]],
  ['Draft for review', () => [newStep('watermark'), newStep('numbers', {style: 'Page %Page of %EndPage', place: 'bottom'})]],
  ['Contact sheet', () => [newStep('impose', {x: 4, y: 2, margin: 40, gap: 20}), newStep('scale', {paper: 'a4landscape'})]],
  ['Case bundle', () => [newStep('toc'), newStep('numbers', {style: 'bates', prefix: 'EX-', place: 'topRight'})], {squeeze: true}],
  ['Redact', () => [newStep('redact', onlySample() ? {boxes: SAMPLE_BOXES} : {})]],
  ['Clear', () => []],
];

// ---- State ---------------------------------------------------------------

// Every file seen, by id. The state holds only ids, so that undo is cheap.
const files = new Map();
let state = {files: [], steps: [], save: {...SAVE}};
let past = [], lastKey = null;
let custom = null;   // program text, when edited by hand
let drawing = null;  // id of the redaction step being drawn, if any

const onlySample = () => state.files.length === 1 && state.files[0] === 'sample';

// Change the state. Successive changes with the same key are undone together.
function change(f, key = null, redraw = true) {
  if (key === null || key !== lastKey) past.push(structuredClone(state));
  if (past.length > 100) past.shift();
  lastKey = key;
  f(state);
  if (drawing && !state.steps.some(s => s.id === drawing && s.on)) drawing = null;
  if (redraw) drawRecipe(); else $('undo').disabled = false;
  schedule();
}

$('undo').onclick = () => {
  if (!past.length) return;
  state = past.pop();
  lastKey = null;
  if (drawing && !state.steps.some(s => s.id === drawing)) drawing = null;
  drawRecipe();
  schedule();
};

// ---- Making the program ----------------------------------------------------

function opener(f, i) {
  if (f.kind === 'png') return `coherentpdf.fromPNGMemory(files[${i}])`;
  if (f.kind === 'jpeg') return `coherentpdf.fromJPEGMemory(files[${i}])`;
  return `coherentpdf.fromMemory(files[${i}], ${js(f.password)})`;
}

const baseName = () => (files.get(state.files[0])?.name || 'document').replace(/\.[^.]*$/, '');

// Returns {code, ids}: the program, and the ids of the files it uses, in order.
// If 'before' is the id of a step, stop just before it.
function program(before) {
  const ids = [...state.files], used = {};
  const ctx = {
    index: id => { if (!ids.includes(id)) ids.push(id); return ids.indexOf(id); },
    name: n => { used[n] = (used[n] || 0) + 1; return used[n] === 1 ? n : n + used[n]; },
  };
  const out = [];
  const unlock = (f, v) => f.unlock ? [`coherentpdf.${f.unlock}(${v}, ${js(f.password)});`] : [];
  const main = state.files.map(id => files.get(id));
  if (main.length === 1) {
    out.push(`// files[0] is ${main[0].name.replace(/[\r\n\u2028\u2029]/g, ' ')}`, `let pdf = ${opener(main[0], 0)};`, ...unlock(main[0], 'pdf'));
  } else {
    main.forEach((f, i) => out.push(`const doc${i + 1} = ${opener(f, i)};`, ...unlock(f, 'doc' + (i + 1))));
    out.push(`let pdf = coherentpdf.merge([${main.map((_, i) => 'doc' + (i + 1)).join(', ')}], false, false);`);
  }
  for (const s of state.steps) {
    if (s.id === before) break;
    if (s.on) out.push('', STEPS[s.type].code(s.p, ctx));
  }
  out.push('');
  const {squeeze, password, split} = before ? SAVE : state.save;
  const name = baseName();
  let v = 'pdf', pad = '', file = js(name + '-edited.pdf');
  if (split !== 'one') {
    out.push(split === 'marks' ? 'const parts = coherentpdf.splitOnBookmarks(pdf, 0);' :
      'const parts = coherentpdf.parsePagespec(pdf, \'all\')\n  .map(n => coherentpdf.selectPages(pdf, String(n)));');
    out.push('parts.forEach((part, i) => {');
    v = 'part'; pad = '  '; file = js(name + '-') + " + (i + 1) + '.pdf'";
  }
  if (squeeze) out.push(`${pad}coherentpdf.squeezeInMemory(${v}, true, false);`);
  const tail = squeeze ? ', true, true, true' : '', ext = squeeze ? 'Ext' : '';
  out.push(password ?
    `${pad}const bytes = coherentpdf.toMemoryEncrypted${ext}(\n${pad}  ${v}, coherentpdf.aes256bitisotrue, [],\n${pad}  ${js(password)}, ${js(password)}, false, false${tail});  // owner, user` :
    `${pad}const bytes = coherentpdf.toMemory${ext}(${v}, false, false${tail});`);
  out.push(`${pad}save(${file}, bytes);`);
  if (split !== 'one') out.push('});');
  return {code: out.join('\n'), ids};
}

function nodeScript() {
  const {code, ids} = program();
  const names = ids.map(id => './' + files.get(id).name);
  return `const fs = require('fs');
const coherentpdf = require('./coherentpdf.js');

const files = [${names.map(js).join(', ')}]
  .map(name => new Uint8Array(fs.readFileSync(name)));
const save = (name, bytes) => fs.writeFileSync(name, bytes);

${custom ?? code}

// Free the memory used by the documents
coherentpdf.enumeratePDFs().forEach(p => coherentpdf.deletePdf(p));
`;
}

function showCode() {
  const src = custom ?? program().code;
  $('listing').hidden = custom !== null;
  $('editor').hidden = $('run').hidden = $('discard').hidden = custom === null;
  $('edit').hidden = custom !== null;
  $('code-about').textContent = custom === null ?
    'This is the program that made the pages shown here. Edit it if you like.' :
    'files holds each file as a Uint8Array. Call save(name, bytes) for each result. The steps are paused until you go back.';
  const list = $('listing');
  list.replaceChildren();
  // Colour comments, strings and function names
  const re = /(\/\/.*)|('(?:\\.|[^'\\])*')|(coherentpdf\.)(\w+)/g;
  let at = 0, m;
  while ((m = re.exec(src))) {
    list.append(src.slice(at, m.index));
    if (m[1]) list.append(el('i', {textContent: m[1]}));
    else if (m[2]) list.append(el('s', {textContent: m[2]}));
    else list.append(m[3], el('b', {textContent: m[4]}));
    at = re.lastIndex;
  }
  list.append(src.slice(at));
}

$('edit').onclick = () => {
  drawing = null;
  $('editor').value = custom = program().code;
  drawRecipe(); showCode(); showHint();
  $('editor').focus();
};
$('editor').oninput = () => { custom = $('editor').value; };
$('editor').onkeydown = e => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); schedule(0); }
};
$('run').onclick = () => schedule(0);
$('discard').onclick = () => { custom = null; drawRecipe(); schedule(0); };
$('copy').onclick = async () => {
  const script = nodeScript();
  let ok = true;
  try {
    await navigator.clipboard.writeText(script);
  } catch (e) {
    // Not allowed, or not a secure page: use the old way
    const t = el('textarea', {value: script, className: 'sr'});
    document.body.append(t);
    t.select();
    ok = document.execCommand('copy');
    t.remove();
    $('copy').focus();
  }
  $('copy').textContent = ok ? 'Copied' : 'Could not copy';
  setTimeout(() => { $('copy').textContent = 'Copy as Node script'; }, 1500);
};

// ---- Running it ------------------------------------------------------------

let timer, running = false, again = false, results = [], shownPassword = '', inspected = null;

function schedule(delay = 250) {
  showCode();
  showHint();
  clearTimeout(timer);
  timer = setTimeout(run, delay);
}

const size = n => n < 1000 ? n + ' bytes' : n < 1e6 ? (n / 1000).toFixed(n < 1e4 ? 1 : 0) + ' kB' : (n / 1e6).toFixed(1) + ' MB';
const plural = (n, s) => `${n.toLocaleString()} ${s}${n === 1 ? '' : 's'}`;

function problem(s) {
  $('problem').hidden = !s;
  $('problem').textContent = s || '';
}

// Get at the useful part of a message such as
// ERROR: selectPages: Pdf.PDFError("Bad page specification x. Raw error was ...")
function tidy(s) {
  s = s.replace(/^ERROR: /, '').replace(/\\+n/g, ' ').replace(/\\+"/g, '"');
  const m = s.match(/^(\w+): [\w.]*(?:Error|Failure)\("?([^]*?)"?\)$/);
  if (m) s = `${m[1]}: ${m[2]}`;
  return s.replace(/ Raw error was [\w.]+/, '').slice(0, 400);
}

async function run() {
  if (running) { again = true; return; }
  if (!state.files.length) {
    results = [];
    problem('');
    $('status').textContent = 'Add a file to begin';
    $('download').disabled = true;
    $('part').hidden = true;
    await showPdf(null);
    return;
  }
  running = true;
  const {ids, code} = program(drawing);
  const input = state.files.reduce((n, id) => n + files.get(id).bytes.length, 0);
  shownPassword = drawing ? '' : state.save.password;
  const slow = setTimeout(() => { $('status').textContent = 'Working…'; $('stop').hidden = false; }, 700);
  if (onPage) {
    // Let the page show this before it is held up
    $('status').textContent = 'Working…';
    await new Promise(r => setTimeout(r, 30));
  }
  const r = await ask('run', {code: custom ?? code, files: ids.map(id => files.get(id).bytes)});
  clearTimeout(slow);
  $('stop').hidden = true;
  running = false;
  if (again) { again = false; run(); return; }
  if (r.stopped) { $('status').textContent = 'Stopped'; return; }
  if (!r.ok || !r.saved.length) {
    problem(r.ok ? 'The program finished without calling save(name, bytes).' : tidy(r.error));
    $('status').textContent = 'The last good result is still shown below';
    $('download').disabled = true;
    return;
  }
  const warnings = r.notes.filter(n => /^(Warning|No bookmarks)/.test(n)).map(n => n.trim());
  problem([...new Set(warnings)].slice(0, 3).join(' ').slice(0, 300));
  const keep = r.saved.length === results.length ? $('part').selectedIndex : 0;
  results = r.saved;
  const part = $('part');
  part.hidden = results.length < 2;
  part.replaceChildren(...results.map((f, i) => el('option', {value: i, textContent: f.name})));
  part.selectedIndex = Math.max(0, keep);
  $('download').disabled = !!drawing;
  $('download').textContent = results.length > 1 ? `Download ${results.length} files` : 'Download';
  const output = results.reduce((n, f) => n + f.bytes.length, 0);
  const pages = await showPart();
  if (pages === null) return;
  $('status').textContent = (results.length > 1 ? plural(results.length, 'file') : plural(pages, 'page')) +
    `, ${size(input)} in, ${size(output)} out, ${r.ms < 1000 ? Math.max(1, Math.round(r.ms)) + ' ms' : (r.ms / 1000).toFixed(1) + ' s'} on your computer`;
}

$('stop').onclick = () => { again = false; restartWorker(); };
$('part').onchange = showPart;

async function showPart() {
  const f = results[$('part').hidden ? 0 : $('part').selectedIndex];
  inspected = null;
  const pages = await showPdf(f.bytes);
  if (!$('inspect').hidden) showInspect();
  return pages;
}

$('download').onclick = async () => {
  for (const f of results) {
    const url = URL.createObjectURL(new Blob([f.bytes], {type: 'application/pdf'}));
    const a = el('a', {href: url, download: f.name});
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    if (results.length > 1) await new Promise(r => setTimeout(r, 200));
  }
};

// ---- Preview ---------------------------------------------------------------

const MAX_PAGES = 400;
let doc = null, turn = 0, slots = [], zoomed = false, queue = [], busy = false;

const near = new IntersectionObserver(entries => {
  for (const e of entries) {
    const s = slots[e.target.dataset.i];
    if (!s) continue;
    s.near = e.isIntersecting;
    if (s.near && s.stale) { queue.push(s); draw(); }
  }
}, {root: $('pages'), rootMargin: '600px'});

async function showPdf(bytes) {
  const mine = ++turn, old = doc;
  let d = null;
  if (bytes) {
    const task = pdfjs.getDocument({
      data: bytes.slice(), password: shownPassword || undefined, isEvalSupported: false,
      cMapUrl: here + 'vendor/pdfjs/cmaps/', cMapPacked: true,
      standardFontDataUrl: here + 'vendor/pdfjs/standard_fonts/', wasmUrl: here + 'vendor/pdfjs/wasm/',
    });
    try {
      d = await task.promise;
    } catch (e) {
      $('status').textContent = 'Saved, but it can’t be previewed';
      problem(e.name === 'PasswordException' ? 'The result needs a password, so there is no preview. You can still download it.' : 'Preview: ' + e.message);
      return null;
    }
  }
  if (mine !== turn) { d?.loadingTask.destroy(); return null; }
  doc = d;
  const n = d ? Math.min(d.numPages, MAX_PAGES) : 0;
  const first = d ? (await d.getPage(1)).getViewport({scale: 1}) : null;
  if (mine !== turn) return null;
  // Keep the pages we have, so that there is no flicker. Each is replaced once drawn.
  const box = $('pages');
  box.querySelector('p')?.remove();
  while (slots.length > n) { const s = slots.pop(); near.unobserve(s.el); s.el.remove(); }
  while (slots.length < n) {
    const i = slots.length;
    const e = el('div', {className: 'page'}, el('span', {textContent: i + 1}));
    e.dataset.i = i;
    slots.push({el: e, i});
    box.append(e);
  }
  slots.forEach(s => { s.view = first; s.stale = true; });
  if (!d) box.append(el('p', {textContent: 'Your pages will appear here.'}));
  else if (d.numPages > n) box.append(el('p', {textContent: `The first ${n} pages are shown. The download has all ${d.numPages.toLocaleString()}.`}));
  if (!zoomed && first) {
    // Two to a row, or one if there is not much space
    const w = box.clientWidth - 72;
    $('zoom').value = n === 1 ? Math.min(w, 560) : w < 380 ? w : Math.min(Math.floor(w / 20) * 10, 420);
  }
  layout();
  old?.loadingTask.destroy();
  return d ? d.numPages : 0;
}

// Size a slot: the zoom control gives the width of the first page
function fit(s) {
  const most = $('pages').clientWidth - (innerWidth <= 720 ? 32 : 48);
  const w = Math.min($('zoom').value * s.view.width / slots[0].view.width, most);
  s.scale = w / s.view.width;
  s.el.style.width = w + 'px';
  s.el.style.height = s.view.height * s.scale + 'px';
}

// Size the slots, and ask for those on screen to be drawn again
function layout() {
  if (!slots.length) return;
  for (const s of slots) {
    fit(s);
    s.stale = true;
    near.unobserve(s.el);
    near.observe(s.el);
  }
  showBoxes();
}

async function draw() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const s = queue.shift();
    if (!s.near || !s.stale || slots[s.i] !== s || !doc) continue;
    const mine = turn, d = doc;
    s.stale = false;
    try {
      const page = await d.getPage(s.i + 1);
      const view = page.getViewport({scale: 1});
      if (mine !== turn) { s.stale = true; continue; }
      if (view.width !== s.view.width || view.height !== s.view.height) {
        s.view = view;
        fit(s);
      }
      const scale = s.scale;
      const viewport = page.getViewport({scale: scale * Math.min(devicePixelRatio || 1, 2)});
      const canvas = el('canvas', {width: Math.ceil(viewport.width), height: Math.ceil(viewport.height)});
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Page ' + (s.i + 1));
      await page.render({canvas, viewport}).promise;
      if (mine === turn) {
        s.el.querySelector('canvas')?.remove();
        s.el.prepend(canvas);
        s.page = page;
      }
    } catch (e) {
      if (mine === turn) console.error('Preview of page ' + (s.i + 1), e);
    }
  }
  busy = false;
  // A newer document may have asked while we were finishing off the old one
  const left = slots.filter(s => s.near && s.stale);
  if (left.length) { queue.push(...left); draw(); return; }
  showBoxes();
}

let zoomTimer;
$('zoom').oninput = () => { zoomed = true; clearTimeout(zoomTimer); zoomTimer = setTimeout(layout, 60); };
let lastWidth = 0;
new ResizeObserver(() => {
  const w = $('pages').clientWidth;
  if (Math.abs(w - lastWidth) > 20) { lastWidth = w; clearTimeout(zoomTimer); zoomTimer = setTimeout(layout, 100); }
}).observe($('pages'));

// ---- Drawing redaction boxes on the pages ------------------------------------

const redaction = () => state.steps.find(s => s.id === drawing);

function showHint() {
  $('hint').hidden = !drawing;
  $('pages').classList.toggle('drawing', !!drawing);
  if (drawing) {
    $('hint').replaceChildren(el('span', {textContent: 'Drag over anything you want taken out of the file.'}),
      el('button', {id: 'draw-done', textContent: 'Redact these', onclick: () => { drawing = null; drawRecipe(); schedule(0); }}));
  }
}

function showBoxes() {
  document.querySelectorAll('.box').forEach(b => b.remove());
  if (!drawing) return;
  for (const b of redaction().p.boxes) {
    const s = slots[b.page - 1];
    if (!s?.page) continue;
    const v = s.page.getViewport({scale: s.scale});
    const [x, y, w, h] = b.rect;
    const [x1, y1] = v.convertToViewportPoint(x, y), [x2, y2] = v.convertToViewportPoint(x + w, y + h);
    s.el.append(boxAt(x1, y1, x2, y2));
  }
}

const boxAt = (x1, y1, x2, y2) => {
  const b = el('div', {className: 'box'});
  Object.assign(b.style, {left: Math.min(x1, x2) + 'px', top: Math.min(y1, y2) + 'px', width: Math.abs(x2 - x1) + 'px', height: Math.abs(y2 - y1) + 'px'});
  return b;
};

$('pages').addEventListener('pointerdown', e => {
  const s = slots[e.target.closest?.('.page')?.dataset.i];
  if (!drawing || !s?.page || e.button) return;
  e.preventDefault();
  const at = ev => {
    const r = s.el.getBoundingClientRect();
    return [Math.max(0, Math.min(r.width, ev.clientX - r.left)), Math.max(0, Math.min(r.height, ev.clientY - r.top))];
  };
  const from = at(e);
  let to = from, box = null;
  s.el.setPointerCapture(e.pointerId);
  const move = ev => { to = at(ev); box?.remove(); box = boxAt(...from, ...to); s.el.append(box); };
  const end = ev => {
    s.el.removeEventListener('pointermove', move);
    s.el.removeEventListener('pointerup', end);
    s.el.removeEventListener('pointercancel', end);
    box?.remove();
    if (ev.type === 'pointercancel' || !drawing || Math.abs(to[0] - from[0]) < 4 || Math.abs(to[1] - from[1]) < 4) return;
    const v = s.page.getViewport({scale: s.scale});
    const [x1, y1] = v.convertToPdfPoint(...from), [x2, y2] = v.convertToPdfPoint(...to);
    const rect = [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)].map(n => +n.toFixed(1));
    change(() => redaction().p.boxes.push({page: s.i + 1, rect}));
    showBoxes();
  };
  s.el.addEventListener('pointermove', move);
  s.el.addEventListener('pointerup', end);
  s.el.addEventListener('pointercancel', end);
});

// ---- Files -------------------------------------------------------------------

function kindOf(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8) return 'jpeg';
  return 'pdf';
}

function askPassword(name, wrong) {
  const d = $('password');
  $('password-name').textContent = wrong ? `That password did not open ${name}.` : name;
  $('password-input').value = '';
  d.returnValue = '';
  d.showModal();
  return new Promise(resolve => { d.onclose = () => resolve(d.returnValue === 'ok' ? $('password-input').value : null); });
}

// Check a file, and put it in 'files'. Returns its id, or null if it can't be used.
async function register(name, bytes, id = 'f' + nextId++) {
  const kind = kindOf(bytes);
  let password = '';
  for (let tries = 0; ; tries++) {
    const r = await ask('check', {bytes, kind, password});
    if (!r.ok) {
      problem(r.stopped ? '' : `${name} could not be opened. ` + (kind === 'pdf' ? 'It may not be a PDF, or may be too badly damaged to repair.' : tidy(r.error)));
      return null;
    }
    if (!r.locked) {
      files.set(id, {name, bytes, kind, password, unlock: r.unlock, pages: r.pages});
      return id;
    }
    password = await askPassword(name, tries > 0);
    if (password === null) return null;
  }
}

async function addFiles(list) {
  const ids = [];
  let failed = '';
  for (const f of list) {
    $('status').textContent = `Opening ${f.name}…`;
    const id = await register(f.name, new Uint8Array(await f.arrayBuffer()));
    if (id) ids.push(id); else failed ||= $('problem').textContent;
  }
  if (ids.length) {
    // The first file of your own takes the place of the sample
    change(s => {
      if (onlySample()) {
        s.files = [];
        s.steps.forEach(t => { if (t.type === 'redact') t.p.boxes = []; });
      }
      s.files.push(...ids);
    });
  } else schedule(0);
  if (failed) setTimeout(() => problem(failed), 600);
}

$('add-files').onchange = async e => {
  const list = [...e.target.files];
  e.target.value = '';
  await addFiles(list);
};
let depth = 0;
const hasFiles = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (hasFiles(e)) { depth++; document.body.classList.add('dragging'); } });
addEventListener('dragleave', e => { if (hasFiles(e) && --depth <= 0) { depth = 0; document.body.classList.remove('dragging'); } });
addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', e => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  depth = 0;
  document.body.classList.remove('dragging');
  addFiles([...e.dataTransfer.files]);
});

// ---- The left-hand side --------------------------------------------------------

const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
const icon = (id, sign, label, onclick, disabled = false) =>
  el('button', {id, className: 'icon', textContent: sign, title: label, 'aria-label': label, onclick, disabled});

function drawRecipe() {
  const focus = document.activeElement?.id;
  $('undo').disabled = !past.length;

  $('files').replaceChildren(...state.files.map((id, i) => {
    const f = files.get(id);
    return el('li', {}, el('span', {className: 'name', textContent: f.name, title: f.name}), el('small', {textContent: plural(f.pages, 'page')}),
      ...(state.files.length > 1 ? [icon('up-' + id, '↑', `Move ${f.name} up`, () => change(s => swap(s.files, i, i - 1)), i === 0)] : []),
      icon('del-' + id, '×', `Remove ${f.name}`, () => change(s => s.files.splice(i, 1))));
  }));

  $('steps').replaceChildren(...state.steps.map((s, i) => stepCard(s, i)));
  if (!state.steps.length) $('steps').append(el('li', {className: 'dim', textContent: 'No steps yet. The file is saved as it is.', style: 'border:0'}));

  const {save} = state;
  $('save').replaceChildren(
    el('label', {className: 'tick'}, el('input', {id: 'save-squeeze', type: 'checkbox', checked: save.squeeze, onchange: e => change(s => { s.save.squeeze = e.target.checked; })}), 'Squeeze to a smaller size, losslessly'),
    el('div', {className: 'field'}, el('label', {for: 'save-password', textContent: 'Password (AES 256)'}),
      el('input', {id: 'save-password', type: 'text', autocomplete: 'off', placeholder: 'None', value: save.password, oninput: e => change(s => { s.save.password = e.target.value; }, 'password', false)})),
    el('div', {className: 'field'}, el('label', {for: 'save-split', textContent: 'Save as'}),
      select('save-split', [['one', 'One file'], ['marks', 'A file for each bookmark'], ['pages', 'A file for each page']], save.split, v => change(s => { s.save.split = v; }))));

  $('recipe').querySelectorAll('#steps :is(button, input, select), #save :is(button, input, select), #presets button, #add-step')
    .forEach(e => { if (custom !== null) e.disabled = true; });
  $('presets').querySelectorAll('button').forEach(b => { b.disabled = custom !== null; });
  $('add-step').disabled = custom !== null;
  if (focus) $(focus)?.focus({preventScroll: true});
}

const select = (id, options, value, f) => {
  const s = el('select', {id, onchange: e => f(e.target.value)}, ...options.map(([v, t]) => el('option', {value: v, textContent: t})));
  s.value = value;
  return s;
};

function stepCard(s, i) {
  const def = STEPS[s.type], step = st => st.steps.find(t => t.id === s.id);
  const card = el('li', {className: s.on ? '' : 'off'},
    el('div', {className: 'step-head'},
      el('label', {}, el('input', {id: s.id + '-on', type: 'checkbox', checked: s.on, onchange: e => change(st => { step(st).on = e.target.checked; })}),
        el('span', {className: 'title', textContent: def.name})),
      icon(s.id + '-up', '↑', `Move ${def.name} up`, () => change(st => swap(st.steps, i, i - 1)), i === 0),
      icon(s.id + '-down', '↓', `Move ${def.name} down`, () => change(st => swap(st.steps, i, i + 1)), i === state.steps.length - 1),
      icon(s.id + '-del', '×', `Remove ${def.name}`, () => change(st => st.steps.splice(i, 1)))));
  if (!s.on) return card;
  if (def.about) card.append(el('div', {className: 'fields'}, el('p', {className: 'wide dim', textContent: def.about})));
  const fields = def.fields.filter(f => !f.when || f.when(s.p)).map(f => {
    const id = `${s.id}-${f.key}`;
    const set = (v, redraw) => change(st => { step(st).p[f.key] = v; }, id, redraw);
    let input;
    if (f.type === 'select') input = select(id, f.options, s.p[f.key], v => set(v, true));
    else if (f.type === 'boxes') input = boxesField(s, id);
    else if (f.type === 'file') {
      input = el('div', {className: 'row'}, el('span', {textContent: files.get(s.p.file).name, style: 'overflow-wrap:anywhere'}),
        el('button', {id, textContent: 'Change', onclick: () => {
          const pick = el('input', {type: 'file', accept: '.pdf,.png,.jpg,.jpeg'});
          pick.onchange = async () => {
            const got = await register(pick.files[0].name, new Uint8Array(await pick.files[0].arrayBuffer()));
            if (got) set(got, true);
          };
          pick.click();
        }}));
    } else {
      input = el('input', {id, type: f.type || 'text', value: s.p[f.key], oninput: e => set(e.target.value, false), title: f.hint || ''});
      if (f.min !== undefined) input.min = f.min;
      if (f.max !== undefined) input.max = f.max;
    }
    return el('div', {className: 'field' + (f.wide ? ' wide' : '')}, ...(f.label ? [el('label', {for: id, textContent: f.label})] : []), input);
  });
  if (fields.length) card.append(el('div', {className: 'fields'}, ...fields));
  return card;
}

function boxesField(s, id) {
  const n = s.p.boxes.length;
  return el('div', {className: 'row'},
    el('span', {textContent: n ? plural(n, 'area') : 'No areas yet'}),
    drawing === s.id ?
      el('button', {id, textContent: 'Redact these', onclick: () => { drawing = null; drawRecipe(); schedule(0); }}) :
      el('button', {id, textContent: 'Draw areas', onclick: () => startDrawing(s.id)}),
    ...(n ? [el('button', {id: id + '-clear', textContent: 'Clear', onclick: () => { change(st => { st.steps.find(t => t.id === s.id).p.boxes = []; }); showBoxes(); }})] : []));
}

function startDrawing(id) {
  drawing = id;
  drawRecipe();
  schedule(0);
}

$('presets').append(...PRESETS.map(([name, make, save]) => el('button', {textContent: name, onclick: () => {
  drawing = null;
  const steps = make();
  change(s => { s.steps = steps; s.save = {...SAVE, ...save}; });
  if (steps[0]?.type === 'redact') {
    if (steps[0].p.boxes.length) wantPage = steps[0].p.boxes[0].page; else startDrawing(steps[0].id);
    goToPage();
  }
}})));

// Bring a page into view, once there are pages
let wantPage = null;
function goToPage() {
  if (!wantPage) return;
  setTimeout(() => {
    const e = slots[wantPage - 1]?.el;
    wantPage = null;
    if (e) $('pages').scrollTop = e.offsetTop - $('pages').offsetTop - 24;
  }, 700);
}

$('add-step').append(el('option', {value: '', textContent: 'Add a step…'}), ...Object.entries(STEPS).map(([k, d]) => el('option', {value: k, textContent: d.name})));
$('add-step').onchange = e => {
  const type = e.target.value;
  e.target.value = '';
  if (!type) return;
  const s = newStep(type);
  change(st => st.steps.push(s));
  if (type === 'redact') startDrawing(s.id);
};

// ---- Inspecting the result ---------------------------------------------------

const tabs = [$('tab-code'), $('tab-inspect')];
function choose(t) {
  for (const b of tabs) {
    const on = b === t;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    $(b.getAttribute('aria-controls')).hidden = !on;
  }
  if (t === $('tab-inspect')) showInspect();
}
tabs.forEach((t, i) => {
  t.onclick = () => choose(t);
  t.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = tabs[1 - i]; choose(o); o.focus(); } };
});

async function showInspect() {
  const f = results[$('part').hidden ? 0 : $('part').selectedIndex];
  if (!f || inspected === f) return;
  inspected = f;
  const r = await ask('inspect', {bytes: f.bytes, password: shownPassword});
  if (inspected !== f) return;
  const box = $('inspect');
  if (!r.ok) { box.replaceChildren(el('p', {textContent: r.stopped ? 'Stopped.' : tidy(r.error)})); return; }
  const table = rows => el('table', {}, el('tbody', {}, ...rows.map(([k, v]) => el('tr', {}, el('th', {scope: 'row', textContent: k}), el('td', {}, v)))));
  const few = (rows, n) => rows.length > n ? [...rows.slice(0, n), ['', `and ${(rows.length - n).toLocaleString()} more`]] : rows;
  const mm = b => b ? `${Math.round((b[2] - b[0]) * 25.4 / 72)} × ${Math.round((b[3] - b[1]) * 25.4 / 72)} mm` : '';
  const fonts = new Map();
  for (const t of r.fonts) {
    const n = String(t.basefont || t.name).replace(/^\//, '').replace(/^[A-Z]{6}\+/, '');
    fonts.set(n, String(t.subtype || '').replace(/^\//, ''));
  }
  const parts = r.composition.filter(c => c[1] > 0).sort((a, b) => b[1] - a[1]);
  const images = new Set(r.images.map(i => i.Object ?? JSON.stringify(i))).size;
  box.replaceChildren(
    table([['File', f.name], ['Size', size(f.bytes.length)], ['PDF version', r.version], ['Pages', r.pages.length.toLocaleString()],
      ['First page', mm(r.pages[0]?.CropBox || r.pages[0]?.MediaBox)], ['Title', r.title || 'None'], ['Author', r.author || 'None'], ['Images', images.toLocaleString()]]),
    el('h2', {textContent: 'What takes up the space'}),
    table(parts.map(([k, n, pc]) => {
      const bar = el('div');
      bar.style.width = Math.min(100, Math.max(1, pc)) + '%';
      return [k, el('div', {}, `${size(n)} `, el('div', {className: 'meter'}, bar))];
    })),
    el('h2', {textContent: 'Bookmarks'}),
    r.bookmarks.length ? table(few(r.bookmarks.map(b => ['\u2003'.repeat(b.level) + b.text, 'Page ' + b.page]), 40)) : el('p', {className: 'dim', textContent: 'None'}),
    el('h2', {textContent: 'Fonts'}),
    fonts.size ? table(few([...fonts], 40)) : el('p', {className: 'dim', textContent: 'None'}));
}

// ---- Start ---------------------------------------------------------------------

if (location.protocol !== 'file:') {
  startWorker();
  try {
    const get = async name => {
      const r = await fetch(here + name);
      if (!r.ok) throw new Error(`${name} could not be loaded (${r.status})`);
      return new Uint8Array(await r.arrayBuffer());
    };
    const [sample, logo] = await Promise.all([get('sample.pdf'), get('logo.pdf'), workerReady]);
    await register('sample.pdf', sample, 'sample');
    await register('logo.pdf', logo, 'logo');
    if (!state.files.length) state.files = ['sample'];
    state.steps = PRESETS[0][1]();
    drawRecipe();
    schedule(0);
  } catch (e) {
    if ($('problem').hidden) problem(e.message);
  }
}
