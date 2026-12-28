// Runs coherentpdf.js away from the page, because it is synchronous. The page
// sends program text, and the files it works on. We send back what it saves.
//
// If the library won't load in a worker, the page puts engine.html in a hidden
// frame instead, which loads the library and then this file, so everything here
// must work in both places. This was needed for Safari, whose workers have a small
// stack, with builds from before Cpdfcommand's list of options was split up.
const inWorker = typeof importScripts === 'function';
if (inWorker) importScripts('../dist/coherentpdf.browser.min.js');
const send = m => inWorker ? self.postMessage(m) : parent.postMessage(m, location.origin);

// The library reports warnings on the console. Keep them, to show on the page.
let notes = [];
for (const k of ['log', 'warn', 'error']) {
  const old = console[k].bind(console);
  console[k] = (...a) => { notes.push(a.join(' ')); old(...a); };
}

// The library raises OCaml exceptions, which are arrays with the message third.
const message = e => String((Array.isArray(e) ? e[2] : e && e.message) || e);

const text = data => new TextDecoder().decode(data);
const freeAll = () => coherentpdf.enumeratePDFs().forEach(p => coherentpdf.deletePdf(p));

// Find out whether a file can be used, and whether it needs a password.
function check({bytes, kind, password}) {
  if (kind === 'png') return {pages: coherentpdf.pages(coherentpdf.fromPNGMemory(bytes))};
  if (kind === 'jpeg') return {pages: coherentpdf.pages(coherentpdf.fromJPEGMemory(bytes))};
  let pdf;
  try {
    pdf = coherentpdf.fromMemory(bytes, password);
  } catch (e) {
    // Encrypted files with object streams can't be read at all without the password
    if (/password/i.test(message(e))) return {locked: true};
    throw e;
  }
  if (!coherentpdf.isEncrypted(pdf)) return {pages: coherentpdf.pages(pdf)};
  try {
    coherentpdf.decryptPdf(pdf, password);
    return {pages: coherentpdf.pages(pdf), unlock: 'decryptPdf'};
  } catch (e) {
    try {
      coherentpdf.decryptPdfOwner(pdf, password);
      return {pages: coherentpdf.pages(pdf), unlock: 'decryptPdfOwner'};
    } catch (e) {
      return {locked: true};
    }
  }
}

function run({code, files}) {
  const saved = [];
  const save = (name, bytes) => {
    if (!(bytes instanceof Uint8Array)) throw new Error('save(name, bytes) needs a Uint8Array');
    saved.push({name: String(name), bytes});
  };
  const program = new Function('coherentpdf', 'files', 'save', code);
  const start = performance.now();
  program(coherentpdf, files, save);
  return {saved, ms: performance.now() - start};
}

function inspect({bytes, password}) {
  const pdf = coherentpdf.fromMemory(bytes, password);
  if (coherentpdf.isEncrypted(pdf)) coherentpdf.decryptPdf(pdf, password);
  const json = data => JSON.parse(text(data));
  return {
    version: coherentpdf.getMajorVersion(pdf) + '.' + coherentpdf.getVersion(pdf),
    title: coherentpdf.getTitle(pdf),
    author: coherentpdf.getAuthor(pdf),
    producer: coherentpdf.getProducer(pdf),
    pages: json(coherentpdf.pageInfoJSON(pdf)),
    fonts: json(coherentpdf.fontsJSON(pdf)),
    images: json(coherentpdf.imagesJSON(pdf, false)),
    bookmarks: json(coherentpdf.getBookmarksJSON(pdf, false)),
    composition: json(coherentpdf.compositionJSON(bytes.length, pdf)),
  };
}

const jobs = {check, run, inspect};

self.onmessage = ({data, source}) => {
  if (!inWorker && source !== parent) return;
  notes = [];
  let reply;
  try {
    reply = {ok: true, ...jobs[data.job](data)};
  } catch (e) {
    reply = {ok: false, error: message(e)};
  }
  try { freeAll(); } catch (e) { /* nothing open */ }
  send({...reply, id: data.id, notes});
};

send({ready: true, version: coherentpdf.version()});
