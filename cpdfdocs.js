// CHAPTER -1: Introduction

/**
Use
---

coherentpdf.js can be used from both node and the browser.

The file `cpdflibtest.js` uses every function in coherentpdf.js. Call `./run`
to run it in node.

For development server-side with node: `coherentpdf.js` (minified version
`coherentpdf.min.js`). Load with `const coherentpdf = require('coherentpdf')`
if installed in npm, or `const coherentpdf = require('./coherentpdf.js')` to
load from current directory.

For development client-side with the browser : `coherentpdf.browser.js`
(minified version for deployment : `coherentpdf.browser.min.js`). Load with
`<script src="coherentpdf.browser.js"></script>` or similar.

Data types
----------

Arguments are numbers, booleans, strings, or arrays (of type Uint8Array for
data). Functions which return lists of things return arrays, of numbers,
strings, or objects whose fields are described with each function.

Page ranges
-----------

Functions which operate on some of the pages of a document take a page range: a
string such as "1-12,18-end", interpreted with respect to the document in
question. Here is the syntax:

- A range must contain no spaces.

- A dash (-) defines ranges, e.g. 1-5 or 6-3.

- A comma (,) allows one to specify several ranges, e.g. 1-2,4-5.

- The word end represents the last page number.

- The words odd and even can be used in place of or at the end of a page range
to restrict to just the odd or even pages.

- The words portrait and landscape can be used in place of or at the end of a
page range to restrict to just those pages which are portrait or landscape.
Note that the meaning of "portrait" and "landscape" does not take account of
any viewing rotation in place (use upright first, if required). A page with
equal width and height is considered neither portrait nor landscape.

- The word reverse is the same as end-1.

- The word all is the same as 1-end.

- A tilde (~) defines a page number counting from the end of the document
rather than the beginning. Page ~1 is the last page, ~2 the penultimate page
etc.

A range which refers to pages which do not exist in the document is an error.
Use parsePagespec to find the page numbers a range describes, and
validatePagespec to check its syntax.

Memory Management
-----------------

A PDF p must be explicitly deallocated with deletePdf(p).

Errors
------

Any function may raise an exception, containing a string describing the problem. 

Concurrency
-----------

coherentpdf.js is synchronous and non-re-entrant. In the browser, best used in a worker.
**/

// CHAPTER 0. Preliminaries

/** Returns a string giving the version number of the CPDF library.
@returns {string} version */
function version() {}

/** Some operations have a fast mode. The default is 'slow' mode, which works
even on old-fashioned files. For more details, see section 1.13 of the CPDF
manual. This function sets the mode to fast globally. */
function setFast() {}

/** Some operations have a fast mode. The default is 'slow' mode, which works
even on old-fashioned files. For more details, see section 1.13 of the CPDF
manual. This function sets the mode to slow globally. */
function setSlow() {}

/** Calling this function with a true argument sets embedding for the Standard 14
fonts.  You must also set the directory to load them from with the
embedStd14Dir function. Default value: false.
@arg {boolean} b */
function embedStd14(b) {}

/** Set the directory to load Standard 14 fonts for embedding.
@arg {string} d */
function embedStd14Dir(d) {}

/** Calling this function with a false argument prevents the kerning of text in
the Standard 14 fonts, and in TrueType fonts containing kerning data, as cpdf's
-no-kern. Default value: true.
@arg {boolean} b */
function setKern(b) {}

/** Calling this function with a true argument makes the pages concerned upright
(see upright) before scaling to fit, stretching, centering to fit, adding text
or stamping, as cpdf's -prerotate. Without it, those operations may give
unexpected results on pages with a viewing rotation. When stamping, the stamp is
made upright too, but its own document is not altered. Default: false.
@arg {boolean} b */
function setPrerotate(b) {}

/** Calling this function with a true argument makes the functions which set XMP
metadata fields (setTitleXMP etc.) create the field, or the whole of the XMP
metadata, if it is absent. Otherwise, only an existing field is altered.
Default: false.
@arg {boolean} b */
function setCreateXMP(b) {}

/** Calling this function with a true argument makes operations which can do so
(merging, splitting, selecting pages, stamping, combining pages, imposition,
adding text, tables of contents, text-to-PDF, image-to-PDF) preserve or create
PDF/UA structure trees, as cpdf's -process-struct-trees. Default: false.
@arg {boolean} b */
function setProcessStructTrees(b) {}

/** Remove a PDF from memory, given its number.
@arg {pdf} pdf */
function deletePdf(pdf) {}

/** enumeratePDFs() returns the numbers of the currently allocated PDFs.
@return {pdf[]} */
function enumeratePDFs() {}

/** onExit is a debug function which prints some information about resource usage.
This can be used to detect if PDFs or ranges are being deallocated properly.
Contrary to its name, it may be run at any time. */
function onexit() {}

// CHAPTER 1. Basics

/** Loads a PDF file from a given file. Supply a user password (possibly blank)
in case the file is encrypted. It won't be decrypted, but sometimes the
password is needed just to load the file.
@arg {string} filename File name
@arg {string} userpw User password, or blank if none */
function fromFile(filename, userpw) {}

/** Loads a PDF from a file, doing only minimal parsing. The objects will be
read and parsed when they are actually needed. Use this when the whole file
won't be required. Also supply a user password (possibly blank) in case the
file is encrypted. It won't be decrypted, but sometimes the password is needed
just to load the file.
@arg {string} filename File name
@arg {string} userpw User password, or blank if none */
function fromFileLazy(filename, userpw) {}

/** Loads a file from memory given any user password.
@arg {Uint8Array} data PDF document as an array of bytes
@arg {string} userpw User password, or blank if none */
function fromMemory(data, userpw) {}

/** Loads a file from memory, given the user password, but lazily like
fromFileLazy.
@arg {Uint8Array} data PDF document as an array of bytes
@arg {string} userpw User password, or blank if none */
function fromMemoryLazy(data, userpw) {}

/** Converts a figure in centimetres to points (72 points to 1 inch)
@arg {number} i figure in centimetres
@return {number} figure in points */
function ptOfCm(i) {}

/** Converts a figure in millimetres to points (72 points to 1 inch)
@arg {number} i figure in millimetres
@return {number} figure in points */
function ptOfMm(i) {}

/** Converts a figure in inches to points (72 points to 1 inch)
@arg {number} i figure in inches
@return {number} figure in points */
function ptOfIn(i) {}

/** Converts a figure in points to centimetres (72 points to 1 inch)
@arg {number} i figure in points
@return {number} figure in centimetres */
function cmOfPt(i) {}

/** Converts a figure in points to millimetres (72 points to 1 inch)
@arg {number} i figure in points
@return {number} figure in millimetres */
function mmOfPt(i) {}

/** Converts a figure in points to inches (72 points to 1 inch)
@arg {number} i figure in points 
@return {number} figure in inches */
function inOfPt(i) {}

/** parsePagespec(pdf, range) returns the page numbers which a page range describes
for a given PDF.
@arg {pdf} pdf
@arg {range} range
@return {number[]} */
function parsePagespec(pdf, range) {}

/** validatePagespec(range) returns true if the page range is syntactically valid.
It is not checked against any particular document.
@arg {range} range
@return {boolean} */
function validatePagespec(range) {}

/** Returns the number of pages in a PDF.
@arg {pdf} pdf PDF document
@return {number} number of pages */
function pages(pdf) {}

/** Returns the number of pages in a given PDF, with given user password. It
tries to do this as fast as possible, without loading the whole file.
@arg {string} password user password
@arg {string} filename file name
@return {number} number of pages */
function pagesFast(password, filename) {}

/** Returns the number of pages in a given PDF, with given user password. It
tries to do this as fast as possible, without loading the whole file.
@arg {string} password user password
@arg {Uint8Array} data PDF file as a byte array
@return {number} number of pages */
function pagesFastMemory(password, data) {}

/** Writes the file to a given filename. If linearize is true, it will be
linearized if a linearizer is available. If make_id is true, it will be
given a new ID.
@arg {pdf} pdf PDF document
@arg {string} filename file name
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} make_id make a new /ID */
function toFile(pdf, filename, linearize, make_id) {}

/** Writes the file to a given filename. If make_id is true, it will be given
a new ID.  If preserve_objstm is true, existing object streams will be
preserved. If generate_objstm is true, object streams will be generated even if
not originally present. If compress_objstm is true, object streams will be
compressed (what we usually want). WARNING: the pdf argument will be invalid
after this call, and should be not be used again.
@arg {pdf} pdf PDF document
@arg {string} filename file name
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} preserve_objstm preserve existing object streams
@arg {boolean} generate_objstm create new object streams
@arg {boolean} compress_objstm compress new object streams */
function toFileExt(pdf, filename, linearize, make_id, preserve_objstm, generate_objstm, compress_objstm) {}

/** Writes a PDF file and returns as an array of bytes.
@arg {pdf} pdf PDF document
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} make_id make a new /ID
@result {Uint8Array} PDF document as an array of bytes */
function toMemory(pdf, linearize, make_id) {}

/** Writes the file to memory. If make_id is true, it will be given
a new ID.  If preserve_objstm is true, existing object streams will be
preserved. If generate_objstm is true, object streams will be generated even if
not originally present. If compress_objstm is true, object streams will be
compressed (what we usually want). WARNING: the pdf argument will be invalid
after this call, and should be not be used again.
@arg {pdf} pdf PDF document
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} preserve_objstm preserve existing object streams
@arg {boolean} generate_objstm create new object streams
@arg {boolean} compress_objstm compress new object streams
@result {Uint8Array} PDF file as a byte array */
function toMemoryExt(pdf, linearize, make_id, preserve_objstm, generate_objstm, compress_objstm) {}

/** Returns true if a document is encrypted, false otherwise.
@arg {pdf} pdf PDF document
@return {boolean} true if document encrypted, false otherwise */
function isEncrypted(pdf) {}

/** Attempts to decrypt a PDF using the given user password. An exception is
raised if the decryption fails.
@arg {pdf} pdf PDF document
@arg {string} userpw user password, or empty if none */
function decryptPdf(pdf, userpw) {}

/** Attempts to decrypt a PDF using the given owner password. Raises an
exception if the decryption fails.
@arg {pdf} pdf PDF document
@arg {string} ownerpw owner password, or empty if none */
function decryptPdfOwner(pdf, ownerpw) {}

/** Cannot edit the document */
var noEdit = 0;

/** Cannot print the document */
var noPrint = 1;

/** Cannot copy the document */
var noCopy = 2;

/** Cannot annotate the document */
var noAnnot = 3;

/** Cannot edit forms in the document */
var noForms = 4;

/** Cannot extract information */
var noExtract = 5;

/** Cannot assemble into a bigger document */
var noAssemble = 6;

/** Cannot print high quality */
var noHqPrint = 7;

/** 40 bit RC4 encryption */
var pdf40bit = 0;

/** 128 bit RC4 encryption */
var pdf128bit = 1;

/** 128 bit AES encryption, do not encrypt metadata */
var aes128bitfalse = 2;

/** 128 bit AES encryption, encrypt metadata */
var aes128bittrue = 3;

/** Deprecated. Do not use for new files */
var aes256bitfalse = 4;

/** Deprecated. Do not use for new files */
var aes256bittrue = 5;

/** 256 bit AES encryption, do not encrypt metadata */
var aes256bitisofalse = 6;

/** 256 bit AES encryption, encrypt metadata */
var aes256bitisotrue = 7;

/** Writes a file as encrypted.
@arg {pdf} pdf PDF document
@arg {"encryption method"} encryption_method encryption method
@arg {"permission array"} array of permissions
@arg {string} ownerpw owner password
@arg {string} userpw user password
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} makeid make a new /ID
@arg {string} filename file name */
function toFileEncrypted(pdf, encryption_method, permissions, ownerpw, userpw, linearize, makeid, filename) {}

/** Writes to memory as encrypted.
@arg {pdf} pdf PDF document
@arg {"encryption method"} encryption_method encryption method
@arg {"permission array"} array of permissions
@arg {string} ownerpw owner password
@arg {string} userpw user password
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} makeid make a new /ID
@return {Uint8Array} PDF file as a byte array */
function toMemoryEncrypted(pdf, encryption_method, permissions, ownerpw, userpw, linearize, makeid) {}

/** Writes a file as encrypted with extra parameters. WARNING: the pdf argument
will be invalid after this call, and should not be used again.
@arg {pdf} pdf PDF document
@arg {"encryption method"} encryption_method encryption method
@arg {"permission array"} array of permissions
@arg {string} ownerpw owner password
@arg {string} userpw user password
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} makeid make a new /ID
@arg {boolean} preserve_objstm preserve existing object streams
@arg {boolean} generate_objstm generate new object streams
@arg {boolean} compress_objstm compress object streams
@arg {string} filename file name */
function toFileEncryptedExt(pdf, encryption_method, permissions, ownerpw, userpw, linearize, makeid, preserve_objstm, generate_objstm, compress_objstm, filename) {}

/** Writes a file as encrypted with extra parameters. WARNING: the pdf argument
will be invalid after this call, and should not be used again.
@arg {pdf} pdf PDF document
@arg {"encryption method"} encryption_method encryption method
@arg {"permission array"} array of permissions
@arg {string} ownerpw owner password
@arg {string} userpw user password
@arg {boolean} linearize linearize if a linearizer is available
@arg {boolean} makeid make a new /ID
@arg {boolean} preserve_objstm preserve existing object streams
@arg {boolean} generate_objstm generate new object streams
@arg {boolean} compress_objstm compress object streams
@return {Uint8Array} PDF file as a byte array */
function toMemoryEncryptedExt(pdf, encryption_method, permissions, ownerpw, userpw, linearize, makeid, preserve_objstm, generate_objstm, compress_objstm) {}

/** Returns true if the given permission (restriction) is present.
@arg {pdf} pdf PDF document
@arg {permission} permission permission
@return {boolean} true if permission present */
function hasPermission(pdf, permission) {}

/** Returns the encryption method currently in use on a document.
@arg {pdf} pdf PDF document
@return {"encryption method"} encryption method */
function encryptionKind(pdf) {}

/** numberRevisions(filename) returns the number of revisions in a PDF file. A PDF
with no incremental updates has one revision.
@arg {string} filename
@return {number} */
function numberRevisions(filename) {}

/** fromFileRevision(filename, userpw, revision) loads a given revision of a PDF
file, counting from 1 (the earliest).
@arg {string} filename
@arg {string} userpw
@arg {number} revision
@return {pdf} */
function fromFileRevision(filename, userpw, revision) {}

/** setToolPath(tool, path) sets the path to an external tool used by some
functions. Tools are "gs" (Ghostscript, default "gs"), "magick" (ImageMagick,
default "magick"), "jbig2enc", "jbig2dec" and "pnmtopng" (all default unset).
@arg {string} tool
@arg {string} path */
function setToolPath(tool, path) {}

/** loadFont(a, b) loads a TrueType font from the given file name, and names it. It
may then be used when adding text or drawing, using the name in place of a
standard font name.
@arg {string} a
@arg {string} b */
function loadFont(a, b) {}

// CHAPTER 2. Merging and Splitting

/** Given a list of PDFs, merges the files into a new one, which is returned.
@arg {"array of pdfs"} pdfs array of PDF documents to merge
@return {pdf} merged PDF document */
function mergeSimple(pdfs) {}

/** Merges the PDFs. If retain_numbering is true page labels are not
rewritten. If remove_duplicate_fonts is true, duplicate fonts are merged.
This is useful when the source documents for merging originate from the same
source.
@arg {"array of pdfs"} pdfs array of PDF documents to merge
@arg {boolean} retain_numbering keep page numbering
@arg {boolean} remove_duplicate_fonts remove duplicate font data */
function merge(pdfs, retain_numbering, remove_duplicate_fonts) {}

/** mergeSame(pdfs, retain_numbering, remove_duplicate_fonts, ranges) is the same
as merge, except that it has an additional argument - an array of page ranges,
one for each PDF, e.g ["1-3", "all"]. This is used to select the pages to pick
from each PDF. This avoids duplication of information when multiple discrete
parts of a source PDF are included.
@arg {pdf[]} pdfs
@arg {boolean} retain_numbering
@arg {boolean} remove_duplicate_fonts
@arg {string[]} ranges
@return {pdf} */
function mergeSame(pdfs, retain_numbering, remove_duplicate_fonts, ranges) {}

/** Returns a new document with just those pages in the page range.
@arg {pdf} pdf PDF document
@arg {range} range page range
@return {pdf} new document */
function selectPages(pdf, range) {}

/** splitOnBookmarks(pdf, level) splits a document at the pages of its bookmarks at
the given level (0 = top level), returning an array of new documents. Any pages
before the first such bookmark form a document of their own. When splitting
(here, and with splitMax and spray) any structure tree is removed, unless
setProcessStructTrees has been called with a true argument.
@arg {pdf} pdf
@arg {number} level
@return {pdf[]} */
function splitOnBookmarks(pdf, level) {}

/** splitMax(pdf, size) splits a document into new documents, each having as many
pages as will fit in the given size in bytes when written with toFile or
toMemory (without a new /ID). It is an error if a single page will not fit.
Returns an array of the new documents.
@arg {pdf} pdf
@arg {number} size
@return {pdf[]} */
function splitMax(pdf, size) {}

/** spray(pdf, range, outputs) makes the given number of new documents, dealing the
pages in the range out to them in turn. For example, with two outputs, the first
has the first, third, fifth... pages of the range, and the second has the
others. There must be at least one page for each. Returns an array of the new
documents.
@arg {pdf} pdf
@arg {range} range
@arg {number} outputs
@return {pdf[]} */
function spray(pdf, range, outputs) {}

// CHAPTER 3. Pages

/** Scales the page dimensions and content by the given scale, about (0, 0).
Other boxes (crop etc. are altered as appropriate)
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} sx x scale
@arg {number} sy y scale */
function scalePages(pdf, range, sx, sy) {}

/** scaleToFit(pdf, range, w, h, scale, rotate) scales the content to fit new page
dimensions (width x height) multiplied by scale (typically 1.0). Other boxes
(crop etc. are altered as appropriate). If rotate is 90 or -90, pages whose
orientation (portrait or landscape) differs from the new page dimensions are
first rotated by that amount, clockwise, and made upright. If rotate is 0, no
pages are rotated.
@arg {pdf} pdf
@arg {range} range
@arg {number} w
@arg {number} h
@arg {number} scale
@arg {number} rotate */
function scaleToFit(pdf, range, w, h, scale, rotate) {}

/** A0 Portrait paper */
var a0portrait = 0;

/** A1 Portrait paper */
var a1portrait = 1;

/** A2 Portrait paper */
var a2portrait = 2;

/** A3 Portrait paper */
var a3portrait = 3;

/** A4 Portrait paper */
var a4portrait = 4;

/** A5 Portrait paper */
var a5portrait = 5;

/** A0 Landscape paper */
var a0landscape = 6;

/** A1 Landscape paper */
var a1landscape = 7;

/** A2 Landscape paper */
var a2landscape = 8;

/** A3 Landscape paper */
var a3landscape = 9;

/** A4 Landscape paper */
var a4landscape = 10;

/** A5 Landscape paper */
var a5landscape = 11;

/** US Letter Portrait paper */
var usletterportrait = 12;

/** US Letter Landscape paper */
var usletterlandscape = 13;

/** US Legal Portrait paper */
var uslegalportrait = 14;

/** US Legal Landscape paper */
var uslegallandscape = 15;

/** scaleToFitPaper(pdf, range, papersize, scale, rotate) scales the page content
to fit the given page size, possibly multiplied by scale (typically 1.0). The
rotate argument is as for scaleToFit.
@arg {pdf} pdf
@arg {range} range
@arg {papersize} papersize
@arg {number} scale
@arg {number} rotate */
function scaleToFitPaper(pdf, range, papersize, scale, rotate) {}

/** Positions on the page. Used for scaling about a point, and adding text.

A position is an anchor and zero or one or two parameters.

posCentre: Two parameters, x and y<br/>
posLeft: Two parameters, x and y<br/>
posRight: Two parameters, x and y<br/>
top: One parameter - distance from top<br/>
topLeft: One parameter - distance from top left<br/>
topRight: One parameter - distance from top right<br/>
left: One parameter - distance from left middle<br/>
bottomLeft: One parameter - distance from bottom left<br/>
bottom: One parameter - distance from bottom<br/>
bottomRight: One parameter - distance from bottom right<br/>
right: One parameter - distance from right<br/>
diagonal: Zero parameters<br/>
reverseDiagonal: Zero parameters */

/** Absolute centre */
var posCentre = 0;

/** Absolute left */
var posLeft = 1;

/** Absolute right */
var posRight = 2;

/** The top centre of the page */
var top = 3;

/** The top left of the page */
var topLeft = 4;

/** The top right of the page */
var topRight = 5;

/** The left hand side of the page, halfway down */
var left = 6;

/** The bottom left of the page */
var bottomLeft = 7;

/** The bottom middle of the page */
var bottom = 8;

/** The bottom right of the page */
var bottomRight = 9;

/** The right hand side of the page, halfway down */
var right = 10;

/** Diagonal, bottom left to top right */
var diagonal = 11;

/** Diagonal, top left to bottom right */
var reversediagonal = 12;

/** Scales the contents of the pages in the range about the point given by
the position, by the scale given.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {anchor} anchor anchor to scale contents about
@arg {number} p1 position argument 1
@arg {number} p2 position argument 2
@arg {number} scale scale */
function scaleContents(pdf, range, anchor, p1, p2, scale) {}

/** Shifts the content of the pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} dx x shift
@arg {number} dy y shift */
function shiftContents(pdf, range, dx, dy) {}

/** shiftContents(pdf, range, dx, dy) shifts the boxes of the pages in the range.
@arg {pdf} pdf
@arg {range} range
@arg {number} dx
@arg {number} dy */
function shiftBoxes(pdf, range, dx, dy) {}

/** Changes the viewing rotation to an absolute value. Appropriate rotations
are 0, 90, 180, 270.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} rotation rotation */
function rotate(pdf, range, rotation) {}

/** Rotates the content about the centre of the page by the given number of
degrees, in a clockwise direction. Appropriate rotations
are 0, 90, 180, 270.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} rotation rotation */
function rotateBy(pdf, range, rotation) {}

/** Rotates the content about the centre of the page by the given number of
degrees, in a clockwise direction.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} angle angle */
function rotateContents(pdf, range, angle) {}

/** Changes the viewing rotation of the pages in the range, counter-rotating
the dimensions and content such that there is no visual change.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function upright(pdf, range) {}

/** Flips horizontally the pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function hFlip(pdf, range) {}

/** Flips vertically the pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function vFlip(pdf, range) {}

/** Crops a page, replacing any existing crop box. The dimensions are in
points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} x x position
@arg {number} y y position
@arg {number} w width
@arg {number} h height */
function crop(pdf, range, x, y, w, h) {}

/** Removes any crop box from pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeCrop(pdf, range) {}

/** Removes any trim box from pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeTrim(pdf, range) {}

/** Removes any art box from pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeArt(pdf, range) {}

/** Removes any bleed box from pages in the range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeBleed(pdf, range) {}

/** getUserUnits(pdf, pagenumber) returns the user units of a page: the size of its
default user space unit, in points. This is 1.0 unless set.
@arg {pdf} pdf
@arg {number} pagenumber
@return {number} */
function getUserUnits(pdf, pagenumber) {}

/** setUserUnits(pdf, range, units) sets the user units of the given pages. Nothing
else is altered, so the physical size of the page changes. Must be greater than
zero.
@arg {pdf} pdf
@arg {range} range
@arg {number} units */
function setUserUnits(pdf, range, units) {}

/** Adds trim marks to the given pages, if the trimbox exists.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function trimMarks(pdf, range) {}

/** Shows the boxes on the given pages, for debug.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function showBoxes(pdf, range) {}

/** Makes a given box a 'hard box' i.e clips it explicitly.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {string} boxname box name */
function hardBox(pdf, range, boxname) {}

/** copyBox(pdf, range, from_box, to_box, mediabox_if_missing) copies one box to
another on the given pages, e.g. from "/MediaBox" to "/CropBox". If
mediabox_if_missing is true, the media box is used when the 'from' box is
missing from a page.
@arg {pdf} pdf
@arg {range} range
@arg {string} from_box
@arg {string} to_box
@arg {boolean} mediabox_if_missing */
function copyBox(pdf, range, from_box, to_box, mediabox_if_missing) {}

/** centerToFit(pdf, range, w, h) centers the pages in the range on new pages of
the given size, without scaling.
@arg {pdf} pdf
@arg {range} range
@arg {number} w
@arg {number} h */
function centerToFit(pdf, range, w, h) {}

/** centerToFitPaper(pdf, range, papersize) centers the pages in the range on new
pages of the given paper size, without scaling.
@arg {pdf} pdf
@arg {range} range
@arg {papersize} papersize */
function centerToFitPaper(pdf, range, papersize) {}

/** stretch(pdf, range, w, h) scales pages in the range to the given size, without
preserving aspect ratio.
@arg {pdf} pdf
@arg {range} range
@arg {number} w
@arg {number} h */
function stretch(pdf, range, w, h) {}

// CHAPTER 4. Encryption

// CHAPTER 5. Compression

/** Compresses any uncompressed streams in the given PDF using the Flate
algorithm.
@arg {pdf} pdf PDF document */
function compress(pdf) {}

/** Decompresses any streams in the given PDF, so long as the compression
method is supported.
@arg {pdf} pdf PDF document */
function decompress(pdf) {}

/** Squeezes a pdf in memory. If pagedata is true (as is usual), page content is
recompressed too. If reprocess is also true, operators which have no effect are
removed from page content, form XObjects and Type 3 glyphs. This is slower, but
may give a little more compression.
@arg {pdf} pdf PDF document
@arg {boolean} pagedata recompress page content
@arg {boolean} reprocess remove operators which have no effect */
function squeezeInMemory(pdf, pagedata, reprocess) {}

// CHAPTER 6. Bookmarks

/** getBookmarks(pdf) returns the bookmarks of a PDF, in order.
@arg {pdf} pdf
@return {object[]} array of objects with fields:
- level: Level, 0 being the top level
- page: Target page number
- text: Text, in UTF8
- open: True if open (its children are shown) */
function getBookmarks(pdf) {}

/** setBookmarks(pdf, bookmarks) replaces the bookmarks of a PDF with the bookmarks
given.
@arg {pdf} pdf
@arg {object[]} bookmarks
Each bookmark is an object with fields:
- level: Level, 0 being the top level
- page: Target page number
- text: Text, in UTF8
- open: True if open (its children are shown) */
function setBookmarks(pdf, bookmarks) {}

/** getBookmarksJSON(pdf, preserve_actions) returns the bookmark data. If
preserve_actions is true, the original destinations and actions are preserved,
rather than simplified, so that they round-trip through setBookmarksJSON.
@arg {pdf} pdf
@arg {boolean} preserve_actions
@return {Uint8Array} */
function getBookmarksJSON(pdf, preserve_actions) {}

/** Sets the bookmarks from JSON bookmark data.
@arg {pdf} pdf PDF document
@arg {Uint8Array} byte array of JSON bookmark data */
function setBookmarksJSON(pdf, data) {}

/** bookmarksOpenToLevel(pdf, level) sets the bookmarks to be open down to the
given level (0 = all closed, 1 = top level open etc.), and closed below it.
@arg {pdf} pdf
@arg {number} level */
function bookmarksOpenToLevel(pdf, level) {}

/** tableOfContents(pdf, font, fontsize, title, bookmark, dotleader) typesets a
table of contents from existing bookmarks and prepends it to the document. If
bookmark is set, the table of contents gets its own bookmark. If dotleader is
set, entries are joined to their page numbers by dots.
@arg {pdf} pdf
@arg {font} font
@arg {number} fontsize
@arg {string} title
@arg {boolean} bookmark
@arg {boolean} dotleader */
function tableOfContents(pdf, font, fontsize, title, bookmark, dotleader) {}

// CHAPTER 7. Presentations

/** presentation(pdf, range, transition, duration, horizontal, inward, direction,
effect_duration) adds presentation transitions to pages in the range.
transition is one of "Split", "Blinds", "Box", "Wipe", "Dissolve", "Glitter" or
"" for none. duration is the time in seconds each page is displayed, or
negative for no automatic advance. horizontal and inward apply to "Split",
"Blinds" and "Box". direction is in degrees (0, 90, 180, 270 or 315) for "Wipe"
and "Glitter". effect_duration is the length of the transition itself in
seconds.
@arg {pdf} pdf
@arg {range} range
@arg {string} transition
@arg {number} duration
@arg {boolean} horizontal
@arg {boolean} inward
@arg {number} direction
@arg {number} effect_duration */
function presentation(pdf, range, transition, duration, horizontal, inward, direction, effect_duration) {}
// CHAPTER 8. Logos, Watermarks and Stamps
   
/** Stamps stamp_pdf on all the pages in the document which are in the
range. The stamp is placed with its origin at the origin of the target
document.
@arg {pdf} stamp_pdf stamp
@arg {pdf} pdf PDF document
@arg {range} range page range */
function stampOn(stamp_pdf, pdf, range) {}

/** Stamps stamp_pdf under all the pages in the document which are in the
range. The stamp is placed with its origin at the origin of the target
document.
@arg {pdf} stamp_pdf stamp
@arg {pdf} pdf PDF document
@arg {range} range page range */
function stampUnder(stamp_pdf, pdf, range) {}

/** stampExtended(pdf, pdf2, range, isover, scale_stamp_to_fit, anchor, p1, p2,
relative_to_box) is a stamping function with extra features. If isover is true,
pdf goes over pdf2, otherwise under it. scale_stamp_to_fit scales the stamp to
fit the page. anchor, p1 and p2 give the position to put the stamp.
relative_to_box is the box the position is relative to: "/MediaBox",
"/CropBox", "/BleedBox", "/TrimBox" or "/ArtBox".
@arg {pdf} pdf
@arg {pdf} pdf2
@arg {range} range
@arg {boolean} isover
@arg {boolean} scale_stamp_to_fit
@arg {anchor} anchor
@arg {number} p1
@arg {number} p2
@arg {string} relative_to_box */
function stampExtended(pdf, pdf2, range, isover, scale_stamp_to_fit, anchor, p1, p2, relative_to_box) {}

/** combinePages(under, over, scale_to_fit, underneath) combines the PDFs
page-by-page, putting each page of 'over' over each page of 'under'. If
scale_to_fit is true, the 'over' pages are scaled to fit. If underneath is
true, 'over' is instead put underneath 'under'. Pages with a viewing rotation are
made upright first. Returns a new PDF.
@arg {pdf} under
@arg {pdf} over
@arg {boolean} scale_to_fit
@arg {boolean} underneath
@return {pdf} */
function combinePages(under, over, scale_to_fit, underneath) {}

/** Times Roman */
var timesRoman = 'Times-Roman';

/** Times Bold */
var timesBold = 'Times-Bold';

/** Times Italic */
var timesItalic = 'Times-Italic';

/** Times Bold Italic */
var timesBoldItalic = 'Times-BoldItalic';

/** Helvetica */
var helvetica = 'Helvetica';

/** Helvetica Bold */
var helveticaBold = 'Helvetica-Bold';

/** Helvetica Oblique */
var helveticaOblique = 'Helvetica-Oblique';

/** Helvetica Bold Oblique */
var helveticaBoldOblique = 'Helvetica-BoldOblique';

/** Courier */
var courier = 'Courier';

/** Courier Bold */
var courierBold = 'Courier-Bold';

/** Courier Oblique */
var courierOblique = 'Courier-Oblique';

/** Courier Bold Oblique */
var courierBoldOblique = 'Courier-BoldOblique';

/** Left justify */
var leftJustify = 0;

/** Centre justify */
var centreJustify = 1;

/** Right justify */
var rightJustify = 2;

/** Adds text to the pages in the given range. For the special codes which may be
used in the text, such as %Page, see the CPDF manual.
@arg {boolean} metrics if true, don't actually add text but collect metrics
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {string} text the text to add
@arg {anchor} anchor position anchor
@arg {number} p1 position parameter 1
@arg {number} p2 position parameter 2
@arg {number} linespacing line spacing, 1.0 = normal
@arg {number} bates starting Bates number
@arg {number} bates_pad_to pad Bates numbers with leading zeros to this width (0 = none)
@arg {font} font font
@arg {number} fontsize font size in points
@arg {number} r red component of colour, 0.0 - 1.0
@arg {number} g green component of colour, 0.0 - 1.0
@arg {number} b blue component of colour, 0.0 - 1.0
@arg {boolean} underneath if true, text is added underneath rather than on top
@arg {string} relative_to_box box position is relative to: "/MediaBox", "/CropBox", "/BleedBox", "/TrimBox" or "/ArtBox"
@arg {boolean} outline if true, text is outline rather than filled
@arg {number} opacity opacity, 1.0 = opaque, 0.0 = wholly transparent
@arg {justification} justification justification
@arg {boolean} midline if true, position is relative to midline of text, not baseline
@arg {boolean} topline if true, position is relative to topline of text, not baseline
@arg {number} rotation rotation of text: 0, 90, 180 or 270
@arg {boolean} url_border if true, add a border to %URL links
@arg {string} filename filename that this document was read from (optional)
@arg {number} linewidth line width */
function addText(metrics, pdf, range, text, anchor, p1, p2, linespacing, bates, bates_pad_to, font, fontsize, r, g, b, underneath, relative_to_box, outline, opacity, justification, midline, topline, rotation, url_border, filename, linewidth) {}

/** Adds text with most parameters default.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {string} text text to add. \\n for newline
@arg {anchor} anchor anchor to add text at
@arg {number} p1 position argument 1
@arg {number} p2 position argument 2
@arg {font} font font
@arg {number} fontsize font size */
function addTextSimple(pdf, range, text, anchor, p1, p2, font, fontsize) {}

/** addRectangle(pdf, range, w, h, anchor, p1, p2, r, g, b, outline, linewidth,
opacity, relative_to_box, underneath) adds a rectangle of size w * h at the
given position to each page in the range. Boxes are as for addText.
@arg {pdf} pdf
@arg {range} range
@arg {number} w
@arg {number} h
@arg {anchor} anchor
@arg {number} p1
@arg {number} p2
@arg {number} r
@arg {number} g
@arg {number} b
@arg {boolean} outline
@arg {number} linewidth
@arg {number} opacity
@arg {string} relative_to_box
@arg {boolean} underneath */
function addRectangle(pdf, range, w, h, anchor, p1, p2, r, g, b, outline, linewidth, opacity, relative_to_box, underneath) {}

/** Removes any text added by cpdf from the given pages.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeText(pdf, range) {}

/** Return the width of a given string in the given font (a standard font, or one
loaded with loadFont) in thousandths of a point, for a font size of one point.
This includes any kerning, unless turned off with setKern.
@arg {font} font
@arg {string} text
@return {number} */
function textWidth(font, text) {}

/** Adds page content before (if true) or after (if false) the existing
content to pages in the given range in the given PDF.
@arg {string} content content to add
@arg {boolean} before rather than after
@arg {pdf} pdf PDF document
@arg {range} range page range */
function addContent(content, before, pdf, range) {}

/** Stamps stamp_pdf onto the pages in the given range in pdf as a shared Form
XObject. The name of the newly-created XObject is returned.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {pdf} stamp_pdf stamp pdf
@result {string} name of XObject */
function stampAsXObject(pdf, range, stamp_pdf) {}

// CHAPTER 9. Multipage facilities

/** Imposes the pages in the range, which must be contiguous and in order. Other
pages are left alone. Use "all" for the whole document. There are two modes:
imposing x * y, or imposing to fit a page of size x * y. This is controlled by fit. Columns imposes by columns
rather than rows. rtl is right-to-left, btt bottom-to-top. Center is unused
for now. Margin is the margin around the output, spacing the spacing between
imposed inputs.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} x (explained above)
@arg {number} y (explained above)
@arg {boolean} fit (explained above)
@arg {boolean} columns (explained above)
@arg {boolean} rtl impose right to left
@arg {boolean} btt impose bottom to top
@arg {boolean} center unused
@arg {number} margin margin around output pages
@arg {number} spacing spacing between imposed pages
@arg {number} linewidth line width */
function impose(pdf, range, x, y, fit, columns, rtl, btt, center, margin, spacing, linewidth) {}

/** chop(pdf, range, x, y, columns, rtl, btt) chops each page in the range into x *
y pieces. If columns is set, the pieces go by columns instead of rows. If rtl
is set, the pieces are taken right-to-left. If btt is set, the pieces are taken
from bottom to top.
@arg {pdf} pdf
@arg {range} range
@arg {number} x
@arg {number} y
@arg {boolean} columns
@arg {boolean} rtl
@arg {boolean} btt */
function chop(pdf, range, x, y, columns, rtl, btt) {}

/** chopH(pdf, range, columns, y) chops each page in the range horizontally at
position y. If columns is set, the pieces are arranged in reverse order.
@arg {pdf} pdf
@arg {range} range
@arg {boolean} columns
@arg {number} y */
function chopH(pdf, range, columns, y) {}

/** chopV(pdf, range, columns, x) chops each page in the range vertically at
position x. If columns is set, the pieces are arranged in reverse order.
@arg {pdf} pdf
@arg {range} range
@arg {boolean} columns
@arg {number} x */
function chopV(pdf, range, columns, x) {}

/** Imposes the pages in the range two up. The range must be contiguous and in
order, and other pages are left alone. twoUp does so by retaining the existing
page size, scaling pages down.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function twoUp(pdf, range) {}

/** Imposes the pages in the range two up. The range must be contiguous and in
order, and other pages are left alone. twoUpStack does so by doubling the page
size, to fit two pages on one.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function twoUpStack(pdf, range) {}

/** Adds a blank page before each page in the given range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function padBefore(pdf, range) {}

/** Adds a blank page after every n pages.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function padAfter(pdf, range) {}

/** Adds a blank page after every n pages.
@arg {pdf} pdf PDF document
@arg {number} interval */
function padEvery(pdf, n) {}

/** Adds pages at the end to pad the file to a multiple of n pages in
length.
@arg {pdf} pdf PDF document
@arg {number} multiple to pad to */
function padMultiple(pdf, n) {}

/** Adds pages at the beginning to pad the file to a multiple of n pages in
length.
@arg {pdf} pdf PDF document
@arg {number} multiple to pad to */
function padMultipleBefore(pdf, n) {}

// CHAPTER 10. Annotations 

/** annotationsJSON(pdf, range, subtypes, subtypes_no) returns the annotations on
pages in the range in JSON format.
@arg {pdf} pdf
@arg {range} range
@arg {string} subtypes
@arg {string} subtypes_no
@return {Uint8Array} */
function annotationsJSON(pdf, range, subtypes, subtypes_no) {}

/** removeAnnotations(pdf, range, subtypes, subtypes_no) removes annotations from
pages in the given range.
@arg {pdf} pdf
@arg {range} range
@arg {string} subtypes
@arg {string} subtypes_no */
function removeAnnotations(pdf, range, subtypes, subtypes_no) {}

/** setAnnotationsJSON(pdf, data) adds the annotations given in JSON format to the
PDF, on top of any existing annotations.
@arg {pdf} pdf
@arg {Uint8Array} data */
function setAnnotationsJSON(pdf, data) {}

/** flattenAnnotations(pdf, range, subtypes, subtypes_no) flattens the annotations
on pages in the range, burning their appearances into the page content.
@arg {pdf} pdf
@arg {range} range
@arg {string} subtypes
@arg {string} subtypes_no */
function flattenAnnotations(pdf, range, subtypes, subtypes_no) {}

/** copyAnnotations(pdf_from, pdf_to, range) copies the annotations on the given
pages from one PDF to another.
@arg {pdf} pdf_from
@arg {pdf} pdf_to
@arg {range} range */
function copyAnnotations(pdf_from, pdf_to, range) {}

/** addRedactionAnnotation(pdf, range, minx, miny, maxx, maxy, overlay_text, font,
fontsize) adds a redaction annotation covering the given rectangle to each page
in the range. It can later be applied with redactApply. overlay_text, if not
"", is shown in the given font and size once applied.
@arg {pdf} pdf
@arg {range} range
@arg {number} minx
@arg {number} miny
@arg {number} maxx
@arg {number} maxy
@arg {string} overlay_text
@arg {font} font
@arg {number} fontsize */
function addRedactionAnnotation(pdf, range, minx, miny, maxx, maxy, overlay_text, font, fontsize) {}

/** addRedactionAnnotationExtended(pdf, range, minx, miny, maxx, maxy, fill_r,
fill_g, fill_b, outline_r, outline_g, outline_b, opacity, overlay_text, text_r,
text_g, text_b, justification, repeat, auto_size, font, fontsize) is as
addRedactionAnnotation, but also sets the colour and opacity of the area once
redacted, the colour of the outline shown before redaction, and the colour and
justification of the overlay text, whether it is repeated to fill the area, and
whether its size is chosen to fit (fontsize is then ignored).
@arg {pdf} pdf
@arg {range} range
@arg {number} minx
@arg {number} miny
@arg {number} maxx
@arg {number} maxy
@arg {number} fill_r
@arg {number} fill_g
@arg {number} fill_b
@arg {number} outline_r
@arg {number} outline_g
@arg {number} outline_b
@arg {number} opacity
@arg {string} overlay_text
@arg {number} text_r
@arg {number} text_g
@arg {number} text_b
@arg {justification} justification
@arg {boolean} repeat
@arg {boolean} auto_size
@arg {font} font
@arg {number} fontsize */
function addRedactionAnnotationExtended(pdf, range, minx, miny, maxx, maxy, fill_r, fill_g, fill_b, outline_r, outline_g, outline_b, opacity, overlay_text, text_r, text_g, text_b, justification, repeat, auto_size, font, fontsize) {}

// CHAPTER 11. Document Information and Metadata

/** Finds out if a document is linearized as quickly as possible without
loading it.
@arg {string} filename file name
@result {boolean} true if linearized */
function isLinearized(filename) {}

/** hasObjectStreams(pdf) finds out if a document was written using object streams.
@arg {pdf} pdf
@return {boolean} */
function hasObjectStreams(pdf) {}

/** id1(pdf) returns the first ID string of the PDF, if any, in hexadecimal string
format.
@arg {pdf} pdf
@return {string} */
function id1(pdf) {}

/** id2(pdf) returns the second ID string of the PDF, if any, in hexadecimal string
format.
@arg {pdf} pdf
@return {string} */
function id2(pdf) {}

/** hasAcroForm returns true if the document has an AcroForm
@arg {pdf} pdf
@return {boolean} */
function hasAcroForm(pdf) {}

/** getSubformats(pdf) returns the subformats of a PDF (if any), such as
"PDF/UA-1".
@arg {pdf} pdf
@return {string[]} */
function getSubformats(pdf) {}

/** Returns the minor version number of a document.
@arg {pdf} pdf PDF document
@return {number} version number */
function getVersion(pdf) {}

/** Returns the major version number of a document.
@arg {pdf} pdf PDF document
@return {number} major version number */
function getMajorVersion(pdf) {}

/** Returns the title of a document.
@arg {pdf} pdf PDF document
@return {string} title */
function getTitle(pdf) {}

/** Returns the author of a document.
@arg {pdf} pdf PDF document
@return {string} author */
function getAuthor(pdf) {}

/** Returns the subject of a document.
@arg {pdf} pdf PDF document
@return {string} subject */
function getSubject(pdf) {}

/** Returns the keywords of a document.
@arg {pdf} pdf PDF document
@return {string} keywords */
function getKeywords(pdf) {}

/** Returns the creator of a document.
@arg {pdf} pdf PDF document
@return {string} creator */
function getCreator(pdf) {}

/** Returns the producer of a document.
@arg {pdf} pdf PDF document
@return {string} producer */
function getProducer(pdf) {}

/** Returns the creation date of a document.
@arg {pdf} pdf PDF document
@return {string} creation date */
function getCreationDate(pdf) {}

/** Returns the modification date of a document.
@arg {pdf} pdf PDF document
@return {string} modification date */
function getModificationDate(pdf) {}

/** Returns the XMP title of a document.
@arg {pdf} pdf PDF document
@return {string} XMP title */
function getTitleXMP(pdf) {}

/** Returns the XMP author of a document.
@arg {pdf} pdf PDF document
@return {string} XMP author */
function getAuthorXMP(pdf) {}

/** Returns the XMP subject of a document.
@arg {pdf} pdf PDF document
@return {string} XMP subject */
function getSubjectXMP(pdf) {}

/** Returns the XMP keywords of a document.
@arg {pdf} pdf PDF document
@return {string} XMP keywords */
function getKeywordsXMP(pdf) {}

/** Returns the XMP creator of a document.
@arg {pdf} pdf PDF document
@return {string} XMP creator */
function getCreatorXMP(pdf) {}

/** Returns the XMP producer of a document.
@arg {pdf} pdf PDF document
@return {string} XMP producer */
function getProducerXMP(pdf) {}

/** Returns the XMP creation date of a document.
@arg {pdf} pdf PDF document
@return {string} XMP creation date */
function getCreationDateXMP(pdf) {}

/** Returns the XMP modification date of a document.
@arg {pdf} pdf PDF document
@return {string} XMP modification date */
function getModificationDateXMP(pdf) {}

/** Sets the title of a document.
@arg {pdf} pdf PDF document
@arg {string} s title */
function setTitle(pdf, s) {}

/** Sets the author of a document.
@arg {pdf} pdf PDF document
@arg {string} s author */
function setAuthor(pdf, s) {}

/** Sets the subject of a document.
@arg {pdf} pdf PDF document
@arg {string} s subject */
function setSubject(pdf, s) {}

/** Sets the keywords of a document.
@arg {pdf} pdf PDF document
@arg {string} s keywords */
function setKeywords(pdf, s) {}

/** Sets the creator of a document.
@arg {pdf} pdf PDF document
@arg {string} s creator */
function setCreator(pdf, s) {}

/** Sets the producer of a document.
@arg {pdf} pdf PDF document
@arg {string} s producer */
function setProducer(pdf, s) {}

/** Sets the creation date of a document.
@arg {pdf} pdf PDF document
@arg {string} s creation date */
function setCreationDate(pdf, s) {}

/** Sets the modification date of a document.
@arg {pdf} pdf PDF document
@arg {string} s modification date */
function setModificationDate(pdf, s) {}

/** Sets the XMP title of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP title */
function setTitleXMP(pdf, s) {}

/** Sets the XMP author of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP author */
function setAuthorXMP(pdf, s) {}

/** Sets the XMP author of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP subject */
function setSubjectXMP(pdf, s) {}

/** Sets the XMP keywords of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP keywords */
function setKeywordsXMP(pdf, s) {}

/** Sets the XMP creator of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP creator */
function setCreatorXMP(pdf, s) {}

/** Sets the XMP producer of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP producer */
function setProducerXMP(pdf, s) {}

/** Sets the XMP creation date of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP creation date */
function setCreationDateXMP(pdf, s) {}

/** Sets the XMP modification date of a document.
@arg {pdf} pdf PDF document
@arg {string} s XMP modification date */
function setModificationDateXMP(pdf, s) {}

/** Returns the components from a PDF date string.
@arg {string} string date string
@return {"array of numbers"} date components */
function getDateComponents(string) {}

/** Builds a PDF date string from individual components.
@arg {number} y year
@arg {number} m month
@arg {number} d day
@arg {number} h hour
@arg {number} min minute
@arg {number} sec second
@arg {number} hour_offset hour offset
@arg {number} minute_offset minute offset
@return {string} date string */
function dateStringOfComponents(y, m, d, h, min, sec, hour_offset, minute_offset) {}

/** Gets the viewing rotation for a given page.
@arg {pdf} pdf PDF document
@arg {number} page page number
@result {number} page rotation */
function getPageRotation(pdf, page) {}

/** numAnnots(pdf, page) returns the number of annotations on a given page.
@arg {pdf} pdf
@arg {number} page
@return {number} */
function numAnnots(pdf, page) {}

/** Returns true if that page has the given box. E.g "/CropBox".
@arg {pdf} pdf PDF document
@arg {number} page page number
@arg {string} box box name
@result {boolean} true if box present */
function hasBox(pdf, page, box) {}

/** These functions get a box given the document, page number, min x, max x,
min y, max y in points. Only succeeds if such a box exists, as checked by
hasBox.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@return {"array of numbers"} media box */
function getMediaBox(pdf, pagenumber) {}

/** These functions get a box given the document, page number, min x, max x,
min y, max y in points. Only succeeds if such a box exists, as checked by
hasBox.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@return {"array of numbers"} crop box */
function getCropBox(pdf, pagenumber) {}

/** These functions get a box given the document, page number, min x, max x,
min y, max y in points. Only succeeds if such a box exists, as checked by
hasBox.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@return {"array of numbers"} art box */
function getArtBox(pdf, pagenumber) {}

/** These functions get a box given the document, page number, min x, max x,
min y, max y in points. Only succeeds if such a box exists, as checked by
hasBox.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@return {"array of numbers"} bleed box */
function getBleedBox(pdf, pagenumber) {}

/** These functions get a box given the document, page number, min x, max x,
min y, max y in points. Only succeeds if such a box exists, as checked by
hasBox.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@return {"array of numbers"} trim box */
function getTrimBox(pdf, pagenumber) {}

/** These functions set a box given the document, page range, min x, max x,
min y, max y in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} minx min x
@arg {number} maxx max x
@arg {number} minx min y
@arg {number} maxx max y */
function setMediabox(pdf, range, minx, maxx, miny, maxy) {}

/** These functions set a box given the document, page range, min x, max x,
min y, max y in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} minx min x
@arg {number} maxx max x
@arg {number} minx min y
@arg {number} maxx max y */
function setCropBox(pdf, range, minx, maxx, miny, maxy) {}

/** These functions set a box given the document, page range, min x, max x,
min y, max y in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} minx min x
@arg {number} maxx max x
@arg {number} minx min y
@arg {number} maxx max y */
function setTrimBox(pdf, range, minx, maxx, miny, maxy) {}

/** These functions set a box given the document, page range, min x, max x,
min y, max y in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} minx min x
@arg {number} maxx max x
@arg {number} minx min y
@arg {number} maxx max y */
function setBleedBox(pdf, range, minx, maxx, miny, maxy) {}

/** pageInfoJSON(pdf) returns JSON data for the page information.
@arg {pdf} pdf
@return {Uint8Array} */
function pageInfoJSON(pdf) {}

/** These functions set a box given the document, page range, min x, max x,
min y, max y in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} minx min x
@arg {number} maxx max x
@arg {number} minx min y
@arg {number} maxx max y */
function setArtBox(pdf, range, minx, maxx, miny, maxy) {}

/** Marks a document as trapped.
@arg {pdf} pdf PDF document */
function markTrapped(pdf) {}

/** Marks a document as untrapped.
@arg {pdf} pdf PDF document */
function markUntrapped(pdf) {}

/** Marks a document as trapped in XMP metadata.
@arg {pdf} pdf PDF document */
function markTrappedXMP(pdf) {}

/** Marks a document as untrapped in XMP metadata.
@arg {pdf} pdf PDF document */
function markUntrappedXMP(pdf) {}

/** Single page */
var singlePage = 0;

/** One column */
var oneColumn = 1;

/** Two column left */
var twoColumnLeft = 2;

/** Two column right */
var twoColumnRight = 3;

/** Two page left */
var twoPageLeft = 4;

/** Two page right */
var twoPageRight = 5;
  
/** Sets the page layout for a document.
@arg {pdf} pdf PDF document
@arg {layout} layout page layout */
function setPageLayout(pdf, layout) {}

/** Returns the page layout for a document.
@arg {pdf} pdf
@return {number} */
function getPageLayout(pdf) {}

/** Use none */
var useNone = 0;

/** Use outlines */
var useOutlines = 1;

/** Use thumbs */
var useThumbs = 2;

/** Full screen */
var fullScreen = 3;

/** Use OC */
var useOC = 4;

/** Use attachments */
var useAttachments = 5;

/** Sets the page mode for a document.
@arg {pdf} pdf PDF document
@arg {mode} mode page mode */
function setPageMode(pdf, mode) {}

/** getPageMode(pdf) returns the page mode for a document.
@arg {pdf} pdf
@return {number} */
function getPageMode(pdf) {}

/** Sets the hide toolbar flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag hide toolbar */
function hideToolbar(pdf, flag) {}

/** getHideToolbar(pdf) gets the hide toolbar flag.
@arg {pdf} pdf
@return {boolean} */
function getHideToolbar(pdf) {}

/** Sets the hide menubar flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag hide menubar */
function hideMenubar(pdf, flag) {}

/** getHideMenubar(pdf) gets the hide menu bar flag.
@arg {pdf} pdf
@return {boolean} */
function getHideMenubar(pdf) {}

/** Sets the hide window UI flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag hide UI */
function hideWindowUi(pdf, flag) {}

/** getHideWindowUi(pdf) gets the hide window UI flag.
@arg {pdf} pdf
@return {boolean} */
function getHideWindowUi(pdf) {}

/** Sets the fit window flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag fit window */
function fitWindow(pdf, flag) {}

/** getFitWindow(pdf) gets the fit window flag.
@arg {pdf} pdf
@return {boolean} */
function getFitWindow(pdf) {}

/** Sets the center window flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag center window */
function centerWindow(pdf, flag) {}

/** getCenterWindow(pdf) gets the center window flag.
@arg {pdf} pdf
@return {boolean} */
function getCenterWindow(pdf) {}

/** Sets the display doc title flag.
@arg {pdf} pdf PDF document
@arg {boolean} flag display doc title */
function displayDocTitle(pdf, flag) {}

/** getDisplayDocTitle(pdf) gets the display document title flag.
@arg {pdf} pdf
@return {boolean} */
function getDisplayDocTitle(pdf) {}

/** nonFullScreenPageMode(pdf, mode) sets the non full screen page mode.
@arg {pdf} pdf
@arg {pageMode} mode */
function nonFullScreenPageMode(pdf, mode) {}

/** getNonFullScreenPageMode(pdf) gets the non full screen page mode.
@arg {pdf} pdf
@return {number} */
function getNonFullScreenPageMode(pdf) {}

/** Sets the PDF to open, possibly with zoom-to-fit, at the given page
number.
@arg {pdf} pdf PDF document
@arg {boolean} fit zoom-to-fit
@arg {number} pagenumber page number */
function openAtPage(pdf, fit, pagenumber) {}

/** openAtPageCustom(pdf, s) sets the PDF to open at the destination described by
the string, e.g "[3 /Fit]". The page may be any page range describing a single
page, including a page label e.g "[[iii] /Fit]".
@arg {pdf} pdf
@arg {string} s */
function openAtPageCustom(pdf, s) {}

/** Sets the XMP metadata of a document, given a file name.
@arg {pdf} pdf PDF document
@arg {string} filename file name */
function setMetadataFromFile(pdf, filename) {}

/** Sets the XMP metadata from an array of bytes.
@arg {pdf} pdf PDF document
@arg {Uint8Array} data XMP metadata as an array of bytes */
function setMetadataFromByteArray(pdf, data) {}

/** Removes the XMP metadata from a document.
@arg {pdf} pdf PDF document */
function removeMetadata(pdf) {}

/** Returns the XMP metadata from a document.
@arg {pdf} pdf PDF document
@result {Uint8Array} XMP metadata as a byte array */
function getMetadata(pdf) {}

/** Builds fresh XMP metadata as best it can from existing metadata in the
document.
@arg {pdf} pdf PDF document */
function createMetadata(pdf) {}

/** Sets the metadata date for a PDF. The date is given in PDF date format --
cpdf will convert it to XMP format. The date 'now' means now. */
function setMetadataDate(pdf, date) {}

/** 1, 2, 3... */
var decimalArabic = 0;

/** I, II, III... */
var uppercaseRoman = 1;

/** i, ii, iii... */
var lowercaseRoman = 2;

/** A, B, C... */
var uppercaseLetters = 3;

/** a, b, c... */
var lowercaseLetters = 4;

/** No number, just the prefix */
var noLabelPrefixOnly = 5;

/** Adds page labels. The prefix is prefix text for each label. The range is
the page range the labels apply to. Offset can be used to shift the numbering
up or down.
@arg {pdf} pdf PDF document
@arg {style} style page label style
@arg {string} prefix label prefix
@arg {number} offset offset
@arg {range} range page range
@arg {boolean} progress labels progress */
function addPageLabels(pdf, style, prefix, offset, range, progress) {}

/** Removes the page labels from the document.
@arg {pdf} pdf PDF document */
function removePageLabels(pdf) {}

/** Calculates the full label string for a given page, and returns it.
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number
@result {string} page label string */
function getPageLabelStringForPage(pdf, pagenumber) {}

/** getPageLabels(pdf) returns the page label definitions of a PDF.
@arg {pdf} pdf
@return {object[]} array of objects with fields:
- style: Style of numbering
- prefix: Prefix text for each label
- startpage: First page to which it applies
- startvalue: Number given to that first page */
function getPageLabels(pdf) {}

/** compositionJSON(filesize, pdf) returns the composition data in JSON format.
@arg {number} filesize
@arg {pdf} pdf
@return {Uint8Array} */
function compositionJSON(filesize, pdf) {}

/** setLanguage(pdf, language) sets the document's language, for example "en-US".
@arg {pdf} pdf
@arg {string} language */
function setLanguage(pdf, language) {}

/** getLanguage(pdf) returns the document's language, or "" if not set.
@arg {pdf} pdf
@return {string} */
function getLanguage(pdf) {}

/** removeAllMetadata(pdf) removes all metadata streams from the document, not just
the document-level one.
@arg {pdf} pdf */
function removeAllMetadata(pdf) {}

/** extractAllMetadata(pdf, directory) writes every metadata stream in the document
to a file in the given directory.
@arg {pdf} pdf
@arg {string} directory */
function extractAllMetadata(pdf, directory) {}

/** getPageLabelsJSON(pdf) returns the page labels in JSON format.
@arg {pdf} pdf
@return {Uint8Array} */
function getPageLabelsJSON(pdf) {}

/** addPageLabelsJSON(pdf, data) adds page labels given in the JSON format returned
by getPageLabelsJSON.
@arg {pdf} pdf
@arg {Uint8Array} data */
function addPageLabelsJSON(pdf, data) {}

/** signatureInfoJSON(pdf) returns basic information about any digital signatures
in the document as a JSON array.
@arg {pdf} pdf
@return {Uint8Array} */
function signatureInfoJSON(pdf) {}

// CHAPTER 12. File Attachments
    
/** Attaches a file to the pdf. It is attached at document level.
@arg {string} filename file name
@arg {pdf} pdf PDF document */
function attachFile(filename, pdf) {}

/** Attaches a file, given its file name, pdf, and the page number
to which it should be attached.
@arg {string} filename file name
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number */
function attachFileToPage(filename, pdf, pagenumber) {}

/** Attaches data from memory, just like attachFile.
@arg {Uint8Array} data file as a byte array
@arg {string} filename file name to call it in the PDF
@arg {pdf} pdf PDF document */
function attachFileFromMemory(data, filename, pdf) {}

/** Attaches to a page from memory, just like attachFileToPage.
@arg {Uint8Array} data file as a byte array
@arg {string} filename file name to call it in the PDF
@arg {pdf} pdf PDF document
@arg {number} pagenumber page number */
function attachFileToPageFromMemory(data, filename, pdf, pagenumber) {}

/** Removes all page- and document-level attachments from a document.
@arg {pdf} pdf PDF document */
function removeAttachedFiles(pdf) {}

/** getAttachments(pdf) returns the page- and document-level attachments of a PDF,
including their data.
@arg {pdf} pdf
@return {object[]} array of objects with fields:
- name: File name
- page: Page number, or 0 if attached to the document
- description: Description, or "" if none
- relationship: Associated file relationship e.g "Source", or ""
- data: The file's contents */
function getAttachments(pdf) {}

/** attachFileExtended(filename, pdf, pagenumber, relationship, description)
attaches a file, with an optional associated file relationship and description
("" for none). If pagenumber is zero, it is attached to the document, otherwise
to the given page.
@arg {string} filename
@arg {pdf} pdf
@arg {number} pagenumber
@arg {string} relationship
@arg {string} description */
function attachFileExtended(filename, pdf, pagenumber, relationship, description) {}

/** attachmentsJSON(pdf, include_data) returns the attachments of a PDF as JSON, in
the format of cpdf -list-attached-files -json, including their data if
include_data is true. The return length is filled in.
@arg {pdf} pdf
@arg {boolean} include_data
@return {Uint8Array} */
function attachmentsJSON(pdf, include_data) {}

/** addAttachmentsJSON(pdf, data) adds attachments from JSON in the format returned
by attachmentsJSON with include_data true. "Name" and "Data" are required;
"Page" (0 or absent = document-level), "Description" and "Relationship" are
optional.
@arg {pdf} pdf
@arg {Uint8Array} data */
function addAttachmentsJSON(pdf, data) {}

// CHAPTER 13. Images

/** getImages(pdf, inline) returns the images in a PDF, including inline images if
inline is true.
@arg {pdf} pdf
@arg {boolean} inline
@return {object[]} array of objects with fields:
- objnum: Object number, or 0 for an inline image
- pages: Pages on which it is used, as a page range
- name: Name
- width: Width in pixels
- height: Height in pixels
- size: Size of the image data in bytes
- bpc: Bits per component
- colspace: Colour space
- filter: Compression filter */
function getImages(pdf, inline) {}

/** getImageResolution(pdf, min_required_resolution, inline) returns every use of
an image whose resolution is below min_required_resolution (so a very high
value returns all uses), including inline images if inline is true.
@arg {pdf} pdf
@arg {number} min_required_resolution
@arg {boolean} inline
@return {object[]} array of objects with fields:
- page: Page number
- name: Image name
- xpixels: Width in pixels
- ypixels: Height in pixels
- xres: Horizontal resolution in dpi
- yres: Vertical resolution in dpi
- objnum: Object number, or 0 for an inline image */
function getImageResolution(pdf, min_required_resolution, inline) {}

/** imageResolutionJSON(pdf, min_required_resolution, inline) gets image resolution
data in JSON format, including inline images if inline is true.
@arg {pdf} pdf
@arg {number} min_required_resolution
@arg {boolean} inline
@return {Uint8Array} */
function imageResolutionJSON(pdf, min_required_resolution, inline) {}

/** imagesJSON(pdf, inline) gets image data in JSON format, including inline images
if inline is true.
@arg {pdf} pdf
@arg {boolean} inline
@return {Uint8Array} */
function imagesJSON(pdf, inline) {}

/** extractImages(pdf, range, output_spec, merge_masks, inline, raw) extracts the images
on pages in the range to files. output_spec is as for cpdf's -extract-images
-o, e.g "out/image%%%" to number them. If merge_masks is true, soft masks are
combined with their images. If inline is true, inline images are extracted too.
If raw is true, images which cannot be extracted directly are written as .pnm
files, rather than converted to .png.
@arg {pdf} pdf
@arg {range} range
@arg {string} output_spec
@arg {boolean} merge_masks
@arg {boolean} inline
@arg {boolean} raw */
function extractImages(pdf, range, output_spec, merge_masks, inline, raw) {}

/** extractSingleImage(pdf, objnum, filename, merge_masks, raw) extracts the image
with the given object number (as returned by imagesJSON) to the given file
(without extension). The merge_masks and raw arguments are as for extractImages.
@arg {pdf} pdf
@arg {number} objnum
@arg {string} filename
@arg {boolean} merge_masks
@arg {boolean} raw */
function extractSingleImage(pdf, objnum, filename, merge_masks, raw) {}

/** processImages(pdf, range, jpeg_quality, jpeg_quality_lossless,
jpeg2000_quality_lossless, onebppmethod, dpi_threshold, resample_factor,
jpeg_to_jpeg_scale, jpeg_to_jpeg_dpi, force) recompresses or resamples images
on pages in the range. Qualities are 0..100, with 101 meaning "do not convert"
for the lossless options. onebppmethod is "JBIG2", "JBIG2Lossy", "CCITT",
"CCITTG4" or "None". resample_factor is a percentage (101 means do not
resample) applied to images above dpi_threshold dpi (0 means all).
jpeg_to_jpeg_scale (percentage, 100 = none) and jpeg_to_jpeg_dpi (0 = none)
rescale JPEGs. force processes images even if the result is larger. Needs
ImageMagick for most operations, and jbig2enc for JBIG2; see setToolPath.
@arg {pdf} pdf
@arg {range} range
@arg {number} jpeg_quality
@arg {number} jpeg_quality_lossless
@arg {number} jpeg2000_quality_lossless
@arg {string} onebppmethod
@arg {number} dpi_threshold
@arg {number} resample_factor
@arg {number} jpeg_to_jpeg_scale
@arg {number} jpeg_to_jpeg_dpi
@arg {boolean} force */
function processImages(pdf, range, jpeg_quality, jpeg_quality_lossless, jpeg2000_quality_lossless, onebppmethod, dpi_threshold, resample_factor, jpeg_to_jpeg_scale, jpeg_to_jpeg_dpi, force) {}

/** rasterize(pdf, range, device, resolution, annots, antialias, downsample,
jpeg_quality, remake) replaces pages in the range with images of themselves,
using Ghostscript. device is a Ghostscript device, e.g "png16m", "png16malpha",
"pnggray", "pngmono", "jpeg", "jpeggray". Resolution is in dpi. If annots is
true, annotations are rasterized too. If antialias is true (as is usual), the
result is antialiased. If downsample is true, a better but slower method of
antialiasing is used. jpeg_quality (0..100, usually 75) applies to the JPEG
devices. If remake is true, a new PDF is built from the images, so that nothing
else from the original remains.
@arg {pdf} pdf
@arg {range} range
@arg {string} device
@arg {number} resolution
@arg {boolean} annots
@arg {boolean} antialias
@arg {boolean} downsample
@arg {number} jpeg_quality
@arg {boolean} remake */
function rasterize(pdf, range, device, resolution, annots, antialias, downsample, jpeg_quality, remake) {}

/** outputImages(pdf, range, output_spec, device, resolution, box, annots,
antialias, downsample, jpeg_quality) renders pages in the range to image files
using Ghostscript. output_spec is as for cpdf's -output-image -o, e.g
"out/page%%%.png". The box, e.g "/TrimBox", is the part of the page to render, or
"" for the default. Other arguments are as for rasterize.
@arg {pdf} pdf
@arg {range} range
@arg {string} output_spec
@arg {string} device
@arg {number} resolution
@arg {string} box
@arg {boolean} annots
@arg {boolean} antialias
@arg {boolean} downsample
@arg {number} jpeg_quality */
function outputImages(pdf, range, output_spec, device, resolution, box, annots, antialias, downsample, jpeg_quality) {}

// CHAPTER 14. Fonts.

/** getFonts(pdf) returns the fonts used on each page of a PDF.
@arg {pdf} pdf
@return {object[]} array of objects with fields:
- page: Page number
- name: Font name
- type: Font type, e.g "/TrueType"
- encoding: Encoding */
function getFonts(pdf) {}

/** fontsJSON(pdf) returns JSON data for the font list.
@arg {pdf} pdf
@return {Uint8Array} */
function fontsJSON(pdf) {}

/** Removes all font data from a file.
@arg {pdf} pdf PDF document */
function removeFonts(pdf) {}

/** Copies the given font from the given page in the 'from' PDF to every page
in the range of the 'to' PDF. The new font is stored under its font name.
@arg {pdf} docfrom source document
@arg {pdf} docto destination document
@arg {range} page range
@arg {number} pagenumber source page number
@arg {string} fontname font name */
function copyFont(docfrom, docto, range, pagenumber, fontname) {}

/** getMissingFonts(pdf, range) returns the fonts used but not embedded on the
given pages.
@arg {pdf} pdf
@arg {range} range
@return {object[]} array of objects with fields:
- page: Page number
- name: Resource name, e.g "/F0"
- type: Font type, e.g "/Type1"
- basefont: Base font, e.g "/Helvetica"
- encoding: Encoding, or "Built-in" */
function getMissingFonts(pdf, range) {}

/** embedMissingFonts(infile, outfile) embeds missing fonts by running the file
through Ghostscript, writing the result to outfile. Set the path to gs with
setToolPath("gs",...) if it is not on the PATH.
@arg {string} infile
@arg {string} outfile */
function embedMissingFonts(infile, outfile) {}

/** extractFontFile(pdf, pagenumber, fontname) returns the embedded font file of
the given font on the given page. The font is given by its resource name (e.g
"/F0", or a chain through Form XObjects, e.g "/X1/F0") or its base font name
(e.g "/Times-Italic"). It is an error if the font is not found or not embedded.
@arg {pdf} pdf
@arg {number} pagenumber
@arg {string} fontname
@return {Uint8Array} */
function extractFontFile(pdf, pagenumber, fontname) {}

/** getFontTable(pdf, pagenumber, fontname) returns the encoding table of the given
font (named as for extractFontFile) on the given page, as cpdf
-print-font-table does: an entry for each code which maps to a glyph.
@arg {pdf} pdf
@arg {number} pagenumber
@arg {string} fontname
@return {object[]} array of objects with fields:
- code: Character code, 0-255
- unicode: Unicode codepoint in hex, e.g "0041", "" if unknown
- utf8: The character as UTF8, or "<nonprintable>"
- unicodename: Unicode character name, e.g "LATIN CAPITAL LETTER A"
- glyphname: Glyph name, e.g "A" */
function getFontTable(pdf, pagenumber, fontname) {}

// CHAPTER 15. PDF and JSON

/** Outputs a PDF in JSON format to the given filename. If parse_content is
true, page content is parsed. If no_stream_data is true, all stream data is
suppressed entirely. If decompress_streams is true, streams are decompressed.
Strings are written in UTF8 where possible, as {"U": "..."}.
@arg {string} filename file name
@arg {boolean} parse_content parse page content
@arg {boolean} no_stream_data suppress stream data
@arg {boolean} decompress_streams decompress streams
@arg {pdf} pdf PDF document */
function outputJSON(filename, parse_content, no_stream_data, decompress_streams, pdf) {}

/** Like outputJSON, but it writes to a byte array in memory.
@arg {boolean} parse_content parse page content
@arg {boolean} no_stream_data suppress stream data
@arg {boolean} decompress_streams decompress streams
@arg {pdf} pdf PDF document
@return {Uint8Array} JSON data as a byte array */
function outputJSONMemory(parse_content, no_stream_data, decompress_streams, pdf) {}

/** Loads a PDF from a JSON file given its filename.
@arg {string} filename file name
@return {pdf} PDF document */
function fromJSON(filename) {}

/** Loads a PDF from a JSON file in memory. 
@arg {Uint8Array} data JSON data as a byte array
@return {pdf} PDF document */
function fromJSONMemory(data) {}

/** pageContentJSON(pdf, range, graphics, text, images) returns the content of pages
in the range, interpreted, as JSON. Vector graphics, text and images are included
only if the respective argument is true.
@arg {pdf} pdf
@arg {range} range
@arg {boolean} graphics
@arg {boolean} text
@arg {boolean} images
@return {Uint8Array} */
function pageContentJSON(pdf, range, graphics, text, images) {}

// CHAPTER 16. Optional Content Groups

/** getOCGList(pdf) returns the names of the optional content groups in a PDF.
@arg {pdf} pdf
@return {string[]} */
function getOCGList(pdf) {}

/** Renames an optional content group.
@arg {pdf} pdf PDF document
@arg {string} name_from source name
@arg {string} name_to destination name */
function ocgRename(pdf, name_from, name_to) {}

/** Ensures that every optional content group appears in the OCG order list.
@arg {pdf} pdf PDF document */
function ocgOrderAll(pdf) {}

/** ocgRemove(pdf) removes all optional content from a document.
@arg {pdf} pdf */
function ocgRemove(pdf) {}

/** ocgReplace(pdf, filename) replaces the optional content information of a
document with that from a JSON file in the format output by "cpdf
-ocg-list-json".
@arg {pdf} pdf
@arg {string} filename */
function ocgReplace(pdf, filename) {}

/** Coalesces optional content groups. For example, if we merge or stamp two
files both with an OCG called "Layer 1", we will have two different optional
content groups. This function will merge the two into a single optional
content group.
@arg {pdf} pdf PDF document */
function ocgCoalesce(pdf) {}

// CHAPTER 17. Creating new PDFs

/** Creates a blank document with pages of the given width (in points), height
(in points), and number of pages.
@arg {number} w page width
@arg {number} h page height
@arg {number} number of pages
@return {pdf} PDF document */
function blankDocument(w, h, pages) {}

/** Makes a blank document given a page size and number of pages.
@arg {"paper size"} papersize paper size
@arg {number} pages number of pages
@return {pdf} PDF document */
function blankDocumentPaper(papersize, pages) {}

/** PDF/UA-1 */
var pdfua1 = 0;

/** PDF/UA-2 */
var pdfua2 = 1;

/** textToPDF(w, h, font, fontsize, r, g, b, margin, filename) typesets a UTF8 text
file ragged right on a page of size w * h in points in the given font, font
size and colour, with the given margin in points (negative for the default).
@arg {number} w
@arg {number} h
@arg {font} font
@arg {number} fontsize
@arg {number} r
@arg {number} g
@arg {number} b
@arg {number} margin
@arg {string} filename
@return {pdf} */
function textToPDF(w, h, font, fontsize, r, g, b, margin, filename) {}

/** textToPDFMemory(w, h, font, fontsize, r, g, b, margin, data) is as textToPDF,
but reading the text from memory.
@arg {number} w
@arg {number} h
@arg {font} font
@arg {number} fontsize
@arg {number} r
@arg {number} g
@arg {number} b
@arg {number} margin
@arg {Uint8Array} data
@return {pdf} */
function textToPDFMemory(w, h, font, fontsize, r, g, b, margin, data) {}

/** textToPDFPaper(papersize, font, fontsize, r, g, b, margin, filename) is as
textToPDF, but using a paper size.
@arg {papersize} papersize
@arg {font} font
@arg {number} fontsize
@arg {number} r
@arg {number} g
@arg {number} b
@arg {number} margin
@arg {string} filename
@return {pdf} */
function textToPDFPaper(papersize, font, fontsize, r, g, b, margin, filename) {}

/** textToPDFPaperMemory(papersize, font, fontsize, r, g, b, margin, data) is as
textToPDFPaper, but reading the text from memory.
@arg {papersize} papersize
@arg {font} font
@arg {number} fontsize
@arg {number} r
@arg {number} g
@arg {number} b
@arg {number} margin
@arg {Uint8Array} data
@return {pdf} */
function textToPDFPaperMemory(papersize, font, fontsize, r, g, b, margin, data) {}

/** fromPNG(filename) builds a PDF from a PNG.
@arg {string} filename
@return {pdf} */
function fromPNG(filename) {}

/** fromPNGMemory(d) builds a PDF from a PNG.
@arg {Uint8Array} d
@return {pdf} */
function fromPNGMemory(d) {}

/** fromJPEG(filename) builds a PDF from a JPEG.
@arg {string} filename
@return {pdf} */
function fromJPEG(filename) {}

/** fromJPEGMemory(d) builds a PDF from a JPEG.
@arg {Uint8Array} d
@return {pdf} */
function fromJPEGMemory(d) {}

/** fromJPEG2000(filename) builds a PDF from a JPEG2000.
@arg {string} filename
@return {pdf} */
function fromJPEG2000(filename) {}

/** fromJPEG2000Memory(d) builds a PDF from a JPEG2000.
@arg {Uint8Array} d
@return {pdf} */
function fromJPEG2000Memory(d) {}

/** fromJBIG2(filename, globalfilename) builds a PDF from a JBIG2 fragment, such as
is produced by jbig2enc, and the global stream it uses, or "" if there is none.
@arg {string} filename
@arg {string} globalfilename
@return {pdf} */
function fromJBIG2(filename, globalfilename) {}

/** fromJBIG2Memory(d, globaldata) is the same, but from memory. If there is no
global stream, globaldata may be null or omitted.
@arg {Uint8Array} d
@arg {Uint8Array} globaldata
@return {pdf} */
function fromJBIG2Memory(d, globaldata) {}

/** blankDocumentPDFUA(subformat, title, papersize, pages) creates a blank PDF/UA
document of the given subformat with the given title, paper size and number of
pages.
@arg {pdfuaSubformat} subformat
@arg {string} title
@arg {papersize} papersize
@arg {number} pages
@return {pdf} */
function blankDocumentPDFUA(subformat, title, papersize, pages) {}

/** portfolio(pdf, filenames, relationships, descriptions) makes the PDF into a PDF
portfolio containing the files given. relationships and descriptions are arrays
of strings, one for each file, any of which may be "". Either may instead be
null or undefined if none are required.
@arg {pdf} pdf
@arg {string[]} filenames
@arg {string[]} relationships
@arg {string[]} descriptions */
function portfolio(pdf, filenames, relationships, descriptions) {}

// CHAPTER 18. Drawing on PDFs

/** drawBegin sets up the drawing process. It must be called before any other draw*
function. */
function drawBegin() {}

/** drawEnd(pdf, range) commits the drawing to the given PDF on pages in the given
range.
@arg {pdf} pdf
@arg {range} range */
function drawEnd(pdf, range) {}

/** drawEndExtended(pdf, range, struct_tree, underneath, bates, bates_pad_to,
filename) is the same as drawEnd, but with extra features. struct_tree builds a
structure tree, for a new PDF/UA file made with blankDocumentPDFUA. When drawing
on any other file, what is drawn is instead marked as an artifact. underneath
draws under, rather than over, the existing content. bates, bates_pad_to (0 for
no padding) and filename are used by the special parameters of drawSText.
@arg {pdf} pdf
@arg {range} range
@arg {boolean} struct_tree
@arg {boolean} underneath
@arg {number} bates
@arg {number} bates_pad_to
@arg {string} filename */
function drawEndExtended(pdf, range, struct_tree, underneath, bates, bates_pad_to, filename) {}

/** drawRect(a, b, c, d) adds a rectangle to the current path.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawRect(a, b, c, d) {}

/** drawTo(a, b) moves the current point to (x, y).
@arg {number} a
@arg {number} b */
function drawTo(a, b) {}

/** drawLine(a, b) adds a line from the current point to (x, y) to the current
path.
@arg {number} a
@arg {number} b */
function drawLine(a, b) {}

/** drawBez(a, b, c, d, e, f) adds a bezier curve to the current path.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d
@arg {number} e
@arg {number} f */
function drawBez(a, b, c, d, e, f) {}

/** drawBez23(a, b, c, d) add a bezier curve with (x1, y1) = current point.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawBez23(a, b, c, d) {}

/** drawBez13(a, b, c, d) add a bezier curve with (x3, y3) = new current point.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawBez13(a, b, c, d) {}

/** drawCircle(a, b, c) adds a circle to the current path.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawCircle(a, b, c) {}

/** drawStroke() strokes the curent path, and clears it. */
function drawStroke() {}

/** drawFill() fills the current path with a non-zero winding rule, and clears it. */
function drawFill() {}

/** drawFillEo() fills the current path with an even-odd winding rule, and clears
it. */
function drawFillEo() {}

/** drawStrokeFill() fills and then strokes the current path with a non-zero
winding rule, and clears it. */
function drawStrokeFill() {}

/** drawStrokeFillEo() fills and then strokes the current path with an even odd
winding rule, and clears it. */
function drawStrokeFillEo() {}

/** drawClose closes the current path by appending a straight line segment from the
current point to the starting point of the subpath. */
function drawClose() {}

/** drawClip uses the current path as a clipping region, using the non-zero winding
rule. */
function drawClip() {}

/** drawClipEo uses the current path as a clipping region, using the even-odd
winding rule. */
function drawClipEo() {}

/** drawStrokeColGrey(a) changes to a greyscale stroke colourspace and sets the
stroke colour.
@arg {number} a */
function drawStrokeColGrey(a) {}

/** drawStrokeColRGB(a, b, c) changes to an RGB stroke colourspace and sets the
stroke colour.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawStrokeColRGB(a, b, c) {}

/** drawStrokeColCYMK(a, b, c, d) changes to a CYMK stroke colourspace and sets the
stroke colour.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawStrokeColCYMK(a, b, c, d) {}

/** drawFillColGrey(a) changes to a greyscale fill colourspace and sets the fill
colour.
@arg {number} a */
function drawFillColGrey(a) {}

/** drawFillColRGB(a, b, c) changes to an RGB fill colourspace and sets the fill
colour.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawFillColRGB(a, b, c) {}

/** drawFillColCYMK(a, b, c, d) changes to a CYMK fill colourspace and sets the
fill colour.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawFillColCYMK(a, b, c, d) {}

/** drawThick(a) sets the line thickness.
@arg {number} a */
function drawThick(a) {}

/** Butt cap */
var capButt = 0;

/** Round cap */
var capRound = 1;

/** Square cap */
var capSquare = 2;

/** Miter join */
var joinMiter = 0;

/** Round join */
var joinRound = 1;

/** Bevel join */
var joinBevel = 2;

/** drawCap(a) sets the line cap.
@arg {number} a */
function drawCap(a) {}

/** drawJoin(a) sets the line join type.
@arg {number} a */
function drawJoin(a) {}

/** drawMiter(a) sets the miter limit.
@arg {number} a */
function drawMiter(a) {}

/** drawDash(a) sets the line dash style.
@arg {string} a */
function drawDash(a) {}

/** drawPush() saves the current graphics state on the stack. */
function drawPush() {}

/** drawPop() restores the graphics state from the stack. */
function drawPop() {}

/** drawMatrix(a, b, c, d, e, f) appends the given matrix to the Current
Transformation Matrix.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d
@arg {number} e
@arg {number} f */
function drawMatrix(a, b, c, d, e, f) {}

/** drawMTrans(a, b) appends a translation by (tx, ty) to the Current
Transformation Matrix.
@arg {number} a
@arg {number} b */
function drawMTrans(a, b) {}

/** drawMRot(a, b, c) appends a rotation by a around (a, y) to the Current
Transformation Matrix.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawMRot(a, b, c) {}

/** drawMScale(a, b, c, d) appends a scaling by (sx, sy) around (x, y) to the
Current Transformation Matrix.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawMScale(a, b, c, d) {}

/** drawMShearX(a, b, c) appends an X shearing of angle a around (x, y) to the
Current Transformation Matrix.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawMShearX(a, b, c) {}

/** drawMShearY(a, b, c) appends an Y shearing of angle a around (x, y) to the
Current Transformation Matrix.
@arg {number} a
@arg {number} b
@arg {number} c */
function drawMShearY(a, b, c) {}

/** drawXObjBBox(a, b, c, d) sets the XObject bounding box.
@arg {number} a
@arg {number} b
@arg {number} c
@arg {number} d */
function drawXObjBBox(a, b, c, d) {}

/** drawXObj(a) begins the storing of an XObject.
@arg {string} a */
function drawXObj(a) {}

/** drawEndXObj() ends the storing of an XObject. */
function drawEndXObj() {}

/** drawUse(a) uses the named XObject.
@arg {string} a */
function drawUse(a) {}

/** drawJPEG(a, b) loads a JPEG from the given file, storing it under the given
name.
@arg {string} a
@arg {string} b */
function drawJPEG(a, b) {}

/** drawJPEGMemory(name, data) loads a JPEG from memory, storing it under the given
name.
@arg {string} a
@arg {Uint8Array} b */
function drawJPEGMemory(a, b) {}

/** drawJPEG2000(name, filename) loads a JPEG2000 from the given file, storing it
under the given name.
@arg {string} a
@arg {string} b */
function drawJPEG2000(a, b) {}

/** drawJPEG2000Memory(name, data) loads a JPEG2000 from memory, storing it under
the given name.
@arg {string} a
@arg {Uint8Array} b */
function drawJPEG2000Memory(a, b) {}

/** drawPNG(a, b) loads a PNG from the given file,
storing it under the given name.
@arg {string} a
@arg {string} b */
function drawPNG(a, b) {}

/** drawPNGMemory(name, data) loads a PNG from
memory, storing it under the given name.
@arg {string} a
@arg {Uint8Array} b */
function drawPNGMemory(a, b) {}

/** drawImage(a) draws a stored image. To draw at the expected size, it is required
to scale the Current Transformation Matrix by the width and height of the
image.
@arg {string} a */
function drawImage(a) {}

/** drawFillOpacity(a) sets the fill opacity.
@arg {number} a */
function drawFillOpacity(a) {}

/** drawStrokeOpacity(a) sets the stroke opacity.
@arg {number} a */
function drawStrokeOpacity(a) {}

/** drawBT() begins a text section. */
function drawBT() {}

/** drawET() ends a text section. */
function drawET() {}

/** drawFont(a) sets the font.
@arg {string} a */
function drawFont(a) {}

/** drawFontSize(a) sets the font size.
@arg {number} a */
function drawFontSize(a) {}

/** drawText(a) draws text.
@arg {string} a */
function drawText(a) {}

/** drawSText(a) draws text with %Specials. You may need to use drawEndExtended
instead of drawEnd later, to provide the extra information required.
@arg {string} a */
function drawSText(a) {}

/** drawLeading(a) sets the leading.
@arg {number} a */
function drawLeading(a) {}

/** drawCharSpace(a) sets the character spacing.
@arg {number} a */
function drawCharSpace(a) {}

/** drawWordSpace(a) sets the word spacing.
@arg {number} a */
function drawWordSpace(a) {}

/** drawTextScale(a) sets the text scaling.
@arg {number} a */
function drawTextScale(a) {}

/** drawRenderMode(a) sets the text rendering mode.
@arg {number} a */
function drawRenderMode(a) {}

/** drawRise(a) sets the text rise.
@arg {number} a */
function drawRise(a) {}

/** drawNL() moves to the next line. */
function drawNL() {}

/** drawNewPage() moves to the next page, creating it if necessary, and setting the
range to just that new page. */
function drawNewPage() {}

/** drawPara(justification, width, text) draws a paragraph of text, split into lines
to fit the given width in points. Like drawText, it must be in a text section.
@arg {justification} justification
@arg {number} width
@arg {string} text */
function drawPara(justification, width, text) {}

/** drawParas(indent, justification, width, text) draws several paragraphs,
separated in the text by newlines. The first line of each, other than the first
paragraph, is indented by the given number of points.
@arg {number} indent
@arg {justification} justification
@arg {number} width
@arg {string} text */
function drawParas(indent, justification, width, text) {}

/** drawTag(tag) begins a structure item, e.g "H1". Everything drawn before
drawEndTag() is its content. This and the following functions add structure
information when drawing on a new PDF/UA document. Use drawEndExtended with its
struct_tree argument true.
@arg {string} tag */
function drawTag(tag) {}

/** drawEndTag() ends a structure item. */
function drawEndTag() {}

/** drawSTag(tag) begins a structure branch, e.g "Sect". Items and branches begun
before drawEndSTag() are its children.
@arg {string} tag */
function drawSTag(tag) {}

/** drawEndSTag() ends a structure branch. */
function drawEndSTag() {}

/** drawAutoTags(b) sets whether paragraphs and figures are tagged automatically
from now on. Default for each drawing: true.
@arg {boolean} b */
function drawAutoTags(b) {}

/** drawArtifact() begins an artifact: content which is not part of the logical
structure, such as a page number. drawEndArtifact() ends it. */
function drawArtifact() {}

/** drawEndArtifact() ends an artifact. */
function drawEndArtifact() {}

/** drawAutoArtifacts(b) sets whether content which has not been tagged is marked as
an artifact automatically, throughout the drawing. Default for each drawing:
true.
@arg {boolean} b */
function drawAutoArtifacts(b) {}

/** drawEltInfo(key, json) adds an entry to the structure elements which follow,
until drawEndEltInfo(key). The value is in CPDFJSON format. For example, key
"Alt" and value '{"U": "A cat"}' for alternate text.
@arg {string} key
@arg {string} json */
function drawEltInfo(key, json) {}

/** drawEndEltInfo(key) stops adding the entry with the given key.
@arg {string} key */
function drawEndEltInfo(key) {}

/** drawNamespace(namespace) sets the namespace of the structure elements which
follow: "PDF", "PDF2" or a URL.
@arg {string} namespace */
function drawNamespace(namespace) {}

/** drawRoleMap(rolemap) sets the role map for the drawing, e.g "/S1 /H1 /S2 /H2" to
map S1 to H1 and S2 to H2.
@arg {string} rolemap */
function drawRoleMap(rolemap) {}
// CHAPTER 19. Miscellaneous

/** Removes images on the given pages, replacing them with crossed boxes if
'boxes' is true.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {boolean} boxes replace with crossed boxes */
function draft(pdf, range, boxes) {}

/** Removes all text from the given pages in a given document. If only_invisible is
true, just invisible text, such as that added to a scan by OCR, is removed.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {boolean} only_invisible remove only invisible text */
function removeAllText(pdf, range, only_invisible) {}

/** Blackens all text on the given pages.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function blackText(pdf, range) {}

/** Blackens all lines on the given pages.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function blackLines(pdf, range) {}

/** Blackens all fills on the given pages.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function blackFills(pdf, range) {}

/** revealText(pdf, range) reveals hidden text on the given pages, such as the
invisible text layer of an OCR'd scan, by removing all text rendering mode
operators, so text is drawn in the default (fill) mode.
@arg {pdf} pdf
@arg {range} range */
function revealText(pdf, range) {}

/** getSpotColours(pdf) returns the names of the separation (spot) colours used in
a PDF, without duplicates.
@arg {pdf} pdf
@return {string[]} */
function getSpotColours(pdf) {}

/** Thickens every line less than min_thickness to min_thickness. Thickness
given in points.
@arg {pdf} pdf PDF document
@arg {range} range page range
@arg {number} min_thickness minimum required thickness */
function thinLines(pdf, range, min_thickness) {}

/** Copies the /ID from one document to another.
@arg {pdf} pdf_from source document
@arg {pdf} pdf_to destination document */
function copyId(pdf_from, pdf_to) {}

/** Removes a document's /ID.
@arg {pdf} pdf PDF document */
function removeId(pdf) {}

/** Sets the minor version number of a document.
@arg {pdf} pdf PDF document
@arg {number} version */
function setVersion(pdf, version) {}

/** Sets the full version number of a document.
@arg {pdf} pdf PDF document
@arg {number} major version
@arg {number} minor version */
function setFullVersion(pdf, major, minor) {}

/** Removes any dictionary entry with the given key anywhere in the document.
@arg {pdf} pdf PDF document
@arg {string} key key to remove */
function removeDictEntry(pdf, key) {}

/** Removes any dictionary entry with the given key whose value matches the
given search term.
@arg {pdf} pdf PDF document
@arg {string} key key to remove
@arg {string} searchterm search term */
function removeDictEntrySearch(pdf, key, searchterm) {}

/** Replaces the value associated with the given key.
@arg {pdf} pdf PDF document
@arg {string} key key to remove
@arg {string} newval new value */
function replaceDictEntry(pdf, key, newval) {}

/** Replaces the value associated with the given key if the existing value
matches the search term.
@arg {pdf} pdf PDF document
@arg {string} key key to remove
@arg {string} newval new value
@arg {string} searchterm search term */
function replaceDictEntrySearch(pdf, key, newval, searchterm) {}

/** Removes all clipping from pages in the given range.
@arg {pdf} pdf PDF document
@arg {range} range page range */
function removeClipping(pdf, range) {}

/** joinContentStreams(pdf, range) joins the content streams of each page in the
range into one.
@arg {pdf} pdf
@arg {range} range */
function joinContentStreams(pdf, range) {}

/** checkTransparency(pdf, range) returns the page numbers of those pages in the
range which contain transparency.
@arg {pdf} pdf
@arg {range} range
@return {number[]} */
function checkTransparency(pdf, range) {}

/** removeJavaScript(pdf) removes all JavaScript.
@arg {pdf} pdf */
function removeJavaScript(pdf) {}

/** removeArticleThreads(pdf) removes article threads.
@arg {pdf} pdf */
function removeArticleThreads(pdf) {}

/** removePagePiece(pdf) removes page piece dictionaries.
@arg {pdf} pdf */
function removePagePiece(pdf) {}

/** removeSearchIndex(pdf) removes any search index.
@arg {pdf} pdf */
function removeSearchIndex(pdf) {}

/** removeOutputIntents(pdf) removes output intents.
@arg {pdf} pdf */
function removeOutputIntents(pdf) {}

/** removeWebCapture(pdf) removes web capture information.
@arg {pdf} pdf */
function removeWebCapture(pdf) {}

/** removeProcsets(pdf) removes procedure sets.
@arg {pdf} pdf */
function removeProcsets(pdf) {}

/** removeAcroForm(pdf) removes the interactive form and its fields.
@arg {pdf} pdf */
function removeAcroForm(pdf) {}

/** removeThumbnails(pdf) removes page thumbnails.
@arg {pdf} pdf */
function removeThumbnails(pdf) {}

/** removePageComments(pdf) removes comments in page content streams.
@arg {pdf} pdf */
function removePageComments(pdf) {}

/** containsJavaScript(pdf) returns true if the document contains JavaScript.
@arg {pdf} pdf
@return {boolean} */
function containsJavaScript(pdf) {}

/** sanitize(pdf) removes attachments, JavaScript, metadata, link annotations,
thumbnails, page comments and invisible text, and blanks the document
information dictionary.
@arg {pdf} pdf */
function sanitize(pdf) {}

/** removeMarkedContent(pdf, range) removes marked content from pages in the range.
@arg {pdf} pdf
@arg {range} range */
function removeMarkedContent(pdf, range) {}

/** getObjJSON(pdf, objspec) returns the object in JSON format.
@arg {pdf} pdf
@arg {string} objspec
@return {Uint8Array} */
function getObjJSON(pdf, objspec) {}

/** replaceObj(pdf, chain, json) replaces the object at the given chain of keys
from the trailer, e.g "/Root/PageMode", with the one given in CPDFJSON format,
e.g "{\"N\": \"/UseThumbs\"}" for a name.
@arg {pdf} pdf
@arg {string} chain
@arg {string} json */
function replaceObj(pdf, chain, json) {}

/** removeObj(pdf, objnum) removes the object with the given number, given as a
string e.g "4".
@arg {pdf} pdf
@arg {string} objnum */
function removeObj(pdf, objnum) {}

/** extractStream(pdf, objspec, decompress) returns the data of a stream object,
optionally decompressed.
@arg {pdf} pdf
@arg {string} objspec
@arg {boolean} decompress
@return {Uint8Array} */
function extractStream(pdf, objspec, decompress) {}

/** replaceStream(pdf, objspec, filename) replaces the data of a stream object with
the contents of the given file.
@arg {pdf} pdf
@arg {string} objspec
@arg {string} filename */
function replaceStream(pdf, objspec, filename) {}

// CHAPTER 20. Accessibility (PDF/UA)

/** verifyJSON(pdf, test) runs the PDF/UA-1 Matterhorn protocol tests, or only the
named one (e.g "01-005") if test is not "", returning failures as a JSON array.
@arg {pdf} pdf
@arg {string} test
@return {Uint8Array} */
function verifyJSON(pdf, test) {}

/** markAs(pdf, subformat) marks the document as conforming to PDF/UA-1 or
PDF/UA-2. It does not check conformance.
@arg {pdf} pdf
@arg {pdfuaSubformat} subformat */
function markAs(pdf, subformat) {}

/** removeMark(pdf) removes any PDF/UA conformance mark.
@arg {pdf} pdf */
function removeMark(pdf) {}

/** extractStructTree(pdf) returns the structure tree as JSON.
@arg {pdf} pdf
@return {Uint8Array} */
function extractStructTree(pdf) {}

/** replaceStructTree(pdf, data) replaces the structure tree with one, edited, from
extractStructTree.
@arg {pdf} pdf
@arg {Uint8Array} data */
function replaceStructTree(pdf, data) {}

/** removeStructTree(pdf) removes the whole structure tree.
@arg {pdf} pdf */
function removeStructTree(pdf) {}

/** markAsArtifact(pdf) marks all page content as artifact.
@arg {pdf} pdf */
function markAsArtifact(pdf) {}

// CHAPTER 21. Redaction

/** redactReset() restores the default redaction settings. */
function redactReset() {}

/** redactSetSpecs(text, images, inline_images, vectors, annotations) sets what
happens to each kind of content within the redacted area. Each is "leave", or
"remove" or "chop" optionally followed by ",touches", ",encloses" or
",covers<n>" (n a percentage 0..99) e.g "remove,encloses". Defaults: text
"remove,covers25", others "leave".
@arg {string} text
@arg {string} images
@arg {string} inline_images
@arg {string} vectors
@arg {string} annotations */
function redactSetSpecs(text, images, inline_images, vectors, annotations) {}

/** redactSetLinkSpecs(bookmarks, links, structure) sets what happens to bookmarks
and links ("leave", "remove,touches" or "remove,page") and to the structure
tree ("leave", "remove,innermost", "remove,containing" or "remove,all").
Defaults: all "leave".
@arg {string} bookmarks
@arg {string} links
@arg {string} structure */
function redactSetLinkSpecs(bookmarks, links, structure) {}

/** redactPreset(presets) changes several settings at once. It takes one or more of
these, separated by commas: "all-content" removes images, inline images, vectors
and annotations which touch the redacted area; "all-content-scan" does the same,
but chops images, for scanned documents; "process-metadata" removes bookmarks
and links to the redacted area, and the innermost structure tree elements of
redacted content; "sanitize" is the same as redactSetSanitize(true).
@arg {string} presets */
function redactPreset(presets) {}

/** redactSetAppearance(show, r, g, b, outline, opacity, linewidth, underneath)
sets whether and how redacted areas are drawn: colour, whether outlined (with
line width) rather than filled, opacity, and whether underneath the remaining
content. Defaults: show, black, filled, opacity 1, linewidth 1, not underneath.
@arg {boolean} show
@arg {number} r
@arg {number} g
@arg {number} b
@arg {boolean} outline
@arg {number} opacity
@arg {number} linewidth
@arg {boolean} underneath */
function redactSetAppearance(show, r, g, b, outline, opacity, linewidth, underneath) {}

/** redactSetInvert(b) redacts everything outside the shapes rather than inside.
Default: false.
@arg {boolean} b */
function redactSetInvert(b) {}

/** redactSetApplyAppearance(b) uses the appearance from redaction annotations when
applying them. Default: false.
@arg {boolean} b */
function redactSetApplyAppearance(b) {}

/** redactSetSanitize(b) additionally sanitizes the document (see sanitize) after
redacting. Default: false.
@arg {boolean} b */
function redactSetSanitize(b) {}

/** redactPages(pdf, range) redacts the whole of each page in the range.
@arg {pdf} pdf
@arg {range} range */
function redactPages(pdf, range) {}

/** redactShape(pdf, range, rectangles) redacts the given rectangles on each page
in the range. Rectangles are as for cpdf's -redact-shape e.g "100 100 200 300"
(x y w h) or several separated by semicolons.
@arg {pdf} pdf
@arg {range} range
@arg {string} rectangles */
function redactShape(pdf, range, rectangles) {}

/** redactApply(pdf, range) applies the redaction annotations on pages in the
range.
@arg {pdf} pdf
@arg {range} range */
function redactApply(pdf, range) {}

/** redactApplyType(pdf, range, subtype) applies annotations of another subtype,
e.g "Square" or "Highlight", as redactions.
@arg {pdf} pdf
@arg {range} range
@arg {string} subtype */
function redactApplyType(pdf, range, subtype) {}

/** showBoundingBoxes(pdf, range) draws the bounding boxes of page content on pages
in the range, which can help in choosing redaction shapes.
@arg {pdf} pdf
@arg {range} range */
function showBoundingBoxes(pdf, range) {}

/** Returns a JSON array containing any and all values associated with the
given key.
@arg {pdf} pdf PDF docment
@arg {string} key key
@return {Uint8Array} results as an array of bytes */
function getDictEntries(pdf, key) {}
