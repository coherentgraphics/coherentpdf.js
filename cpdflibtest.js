// Uses every function in coherentpdf.js. A port of cpdflibtest.c, producing
// the same output where possible.
const cpdf = require('./coherentpdf.js');
const fs = require('fs');

// Booleans are printed as integers, as in the C test.
function n(b) { return b ? 1 : 0; }

// Bytes from a string, and a string from bytes.
function bytes(s) { return new Uint8Array(Buffer.from(s)); }
function str(d) { return Buffer.from(d).toString(); }

// Errors are raised as exceptions. Extract the message.
function errstr(e) {
  if (Array.isArray(e) && e.length >= 3) return String(e[2]);
  if (e && e.message) return e.message;
  return String(e);
}

// Run a function, printing any error as the C test's prerr() would.
function prerr(f) {
  try { return f(); } catch (e) { console.log("(1 | %s)", errstr(e)); }
}

// Run a function which is expected to fail.
function expected(f) {
  try { f(); console.log("(expected error) "); }
  catch (e) { console.log("(expected error) (1 | %s)", errstr(e)); }
}

/* CHAPTER 0. Preliminaries */
console.log("***** CHAPTER 0. Preliminaries");
console.log("---cpdf_startup()");
console.log("---cpdf_version()");
console.log("version = %s", cpdf.version());
console.log("---cpdf_setFast()");
cpdf.setFast();
console.log("---cpdf_setSlow()");
cpdf.setSlow();
console.log("---cpdf_embedStd14()");
cpdf.embedStd14(true);
console.log("---cpdf_embedStd14Dir()");
cpdf.embedStd14Dir("fonts");
console.log("---cpdf_setKern()");
cpdf.setKern(true);
console.log("---cpdf_clearError()");

/* CHAPTER 1. Basics */
console.log("***** CHAPTER 1. Basics");
console.log("---cpdf_fromFile()");
var f = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_fromFileLazy()");
var f2 = cpdf.fromFileLazy("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_toMemory()");
var buf = cpdf.toMemory(f, false, false);
console.log("---cpdf_fromMemory()");
var frommem = cpdf.fromMemory(buf, "");
cpdf.toFile(frommem, "testoutputs/01fromMemory.pdf", false, false);
console.log("---cpdf_fromMemoryLazy()");
var frommemlazy = cpdf.fromMemoryLazy(buf, "");
cpdf.toFile(frommemlazy, "testoutputs/01fromMemoryLazy.pdf", false, false);
cpdf.deletePdf(f);
cpdf.deletePdf(f2);
f2 = frommem;
console.log("---cpdf_enumeratePDFs()");
var pdfkeys = cpdf.enumeratePDFs();
console.log("There are %i PDFs", pdfkeys.length);
console.log("---cpdf_ptOfIn()");
console.log("One inch is %s points", cpdf.ptOfIn(1.0).toFixed(6));
console.log("---cpdf_ptOfCm()");
console.log("One centimetre is %s points", cpdf.ptOfCm(1.0).toFixed(6));
console.log("---cpdf_ptOfMm()");
console.log("One millimetre is %s points", cpdf.ptOfMm(1.0).toFixed(6));
console.log("---cpdf_inOfPt()");
console.log("One point is %s inches", cpdf.inOfPt(1.0).toFixed(6));
console.log("---cpdf_cmOfPt()");
console.log("One point is %s centimetres", cpdf.cmOfPt(1.0).toFixed(6));
console.log("---cpdf_mmOfPt()");
console.log("One point is %s millimetres", cpdf.mmOfPt(1.0).toFixed(6));
console.log("---cpdf_parsePagespec()");
var pages = cpdf.parsePagespec(f2, "1-3,end");
console.log("1-3,end is %s", pages.join(" "));
console.log("---cpdf_validatePagespec()");
console.log("Validating 1-3,end: %i", n(cpdf.validatePagespec("1-3,end")));
console.log("Validating 1-3,,: %i", n(cpdf.validatePagespec("1-3,,")));
console.log("---cpdf_pages()");
console.log("Pages = %i", cpdf.pages(f2));
console.log("---cpdf_pagesFast()");
console.log("Pages = %i", cpdf.pagesFast("", "testinputs/cpdflibmanual.pdf"));
console.log("---cpdf_toFile()");
var fout = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.toFile(fout, "testoutputs/01tofile.pdf", false, false);
console.log("---cpdf_toFile() linearized");
cpdf.toFile(fout, "testoutputs/01tofilelinearized.pdf", true, false);
console.log("islinearized:%i", n(cpdf.isLinearized("testoutputs/01tofilelinearized.pdf")));
console.log("---cpdf_toMemory() linearized");
var linbuf = cpdf.toMemory(fout, true, false);
var linpdf = cpdf.fromMemory(linbuf, "");
console.log("Pages = %i", cpdf.pages(linpdf));
cpdf.deletePdf(linpdf);
console.log("---cpdf_toFileEncrypted() linearized");
var linenc = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.toFileEncrypted(linenc, cpdf.aes256bitisotrue, [cpdf.noEdit], "owner", "user", true, false,
                     "testoutputs/01tofilelinearizedencrypted.pdf");
console.log("islinearized:%i", n(cpdf.isLinearized("testoutputs/01tofilelinearizedencrypted.pdf")));
cpdf.deletePdf(linenc);
console.log("---cpdf_toFileExt()");
cpdf.toFileExt(fout, "testoutputs/01tofileext.pdf", false, true, true, true, true);
cpdf.deletePdf(f2);
cpdf.deletePdf(fout);
var f3 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_isEncrypted()");
console.log("isencrypted:%i", n(cpdf.isEncrypted(f3)));
console.log("---cpdf_isLinearized()");
console.log("islinearized:%i", n(cpdf.isLinearized("testinputs/cpdflibmanual.pdf")));
console.log("---cpdf_hasObjectStreams()");
console.log("hasObjectStreams:%i", n(cpdf.hasObjectStreams(f3)));
console.log("---cpdf_id1()");
console.log("id1:%s", cpdf.id1(f3));
console.log("---cpdf_id2()");
console.log("id2:%s", cpdf.id2(f3));
console.log("---cpdf_hasAcroForm()");
console.log("hasAcroForm:%i", n(cpdf.hasAcroForm(f3)));
console.log("---cpdf_getSubformats()");
var subs = cpdf.getSubformats(f3);
console.log("n subformats: %i", subs.length);
for (var x = 0; x < subs.length; x++) console.log("Subformat: %s", subs[x]);
console.log("---cpdf_toFileEncrypted()");
var permissions = [cpdf.noEdit];
var encmethod = cpdf.pdf40bit;
cpdf.toFileEncrypted(f3, encmethod, permissions, "owner", "user", false, false, "testoutputs/01encrypted.pdf");
console.log("---cpdf_toFileEncryptedExt()");
cpdf.toFileEncryptedExt(f3, encmethod, permissions, "owner", "user", false, false, true, true, true,
                        "testoutputs/01encryptedext.pdf");
cpdf.deletePdf(f3);
var pdfenc = cpdf.fromFile("testoutputs/01encrypted.pdf", "user");
console.log("---cpdf_hasPermission()");
console.log("Haspermission %i, %i", n(cpdf.hasPermission(pdfenc, cpdf.noEdit)),
            n(cpdf.hasPermission(pdfenc, cpdf.noCopy)));
console.log("---cpdf_encryptionKind()");
console.log("encryption kind is %i", cpdf.encryptionKind(pdfenc));
console.log("---cpdf_decryptPdf()");
cpdf.decryptPdf(pdfenc, "user");
console.log("---cpdf_decryptPdfOwner()");
var pdfenc3 = cpdf.fromFile("testoutputs/01encrypted.pdf", "");
cpdf.decryptPdfOwner(pdfenc3, "owner");
cpdf.deletePdf(frommemlazy);
cpdf.deletePdf(pdfenc);
cpdf.deletePdf(pdfenc3);

/* CHAPTER 2. Merging and Splitting */
console.log("***** CHAPTER 2. Merging and Splitting");
var mergepdf = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var pdfs = [mergepdf, mergepdf, mergepdf];
console.log("---cpdf_mergeSimple()");
var merged = cpdf.mergeSimple(pdfs);
cpdf.toFile(merged, "testoutputs/02merged.pdf", false, false);
console.log("---cpdf_merge()");
var merged2 = cpdf.merge(pdfs, false, false);
cpdf.toFile(merged2, "testoutputs/02merged2.pdf", false, false);
console.log("---cpdf_mergeSame()");
var merged3 = cpdf.mergeSame(pdfs, false, false, ["all", "all", "all"]);
cpdf.toFile(merged3, "testoutputs/02merged3.pdf", false, false);
console.log("---cpdf_selectPages()");
var selected = cpdf.selectPages(mergepdf, "1-3");
cpdf.toFile(selected, "testoutputs/02selected.pdf", false, false);
cpdf.deletePdf(mergepdf);
cpdf.deletePdf(merged);
cpdf.deletePdf(merged2);
cpdf.deletePdf(merged3);
cpdf.deletePdf(selected);
console.log("---cpdf_splitOnBookmarks()");
var splitpdf = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var splits = cpdf.splitOnBookmarks(splitpdf, 0);
console.log("Split into %i documents", splits.length);
for (var x = 0; x < splits.length; x++) {
  if (x < 3) console.log("Document %i has %i pages", x, cpdf.pages(splits[x]));
  cpdf.deletePdf(splits[x]);
}
cpdf.deletePdf(splitpdf);

/* CHAPTER 3. Pages */
console.log("***** CHAPTER 3. Pages");
var pagespdf = [];
for (var x = 1; x <= 19; x++) pagespdf[x] = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var r3 = "all";
console.log("---cpdf_scalePages()");
cpdf.scalePages(pagespdf[1], r3, 1.5, 1.8);
cpdf.toFile(pagespdf[1], "testoutputs/03scalepages.pdf", false, false);
console.log("---cpdf_scaleToFit()");
cpdf.scaleToFit(pagespdf[2], r3, 1.5, 1.8, 0.9, 0);
cpdf.toFile(pagespdf[2], "testoutputs/03scaletofit.pdf", false, false);
console.log("---cpdf_scaleToFitPaper()");
cpdf.scaleToFitPaper(pagespdf[3], r3, cpdf.a4portrait, 0.8, 0);
cpdf.toFile(pagespdf[3], "testoutputs/03scaletofitpaper.pdf", false, false);
console.log("---cpdf_scaleToFitPaper() with rotation");
var rotatepdf = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.scaleToFitPaper(rotatepdf, r3, cpdf.a4landscape, 1.0, 90);
cpdf.toFile(rotatepdf, "testoutputs/03scaletofitrotate.pdf", false, false);
console.log("Page 1 rotation is now %i", cpdf.getPageRotation(rotatepdf, 1));
console.log("---cpdf_scaleToFit() with a bad rotation");
prerr(() => cpdf.scaleToFit(rotatepdf, r3, 100, 100, 1.0, 45));
cpdf.deletePdf(rotatepdf);
console.log("---cpdf_scaleContents()");
cpdf.scaleContents(pagespdf[4], r3, cpdf.topLeft, 20, 20, 2.0);
cpdf.toFile(pagespdf[4], "testoutputs/03scalecontents.pdf", false, false);
console.log("---cpdf_shiftContents()");
cpdf.shiftContents(pagespdf[5], r3, 1.5, 1.25);
cpdf.toFile(pagespdf[5], "testoutputs/03shiftcontents.pdf", false, false);
console.log("---cpdf_shiftBoxes()");
cpdf.shiftBoxes(pagespdf[5], r3, 100, 100);
cpdf.toFile(pagespdf[5], "testoutputs/03shiftboxes.pdf", false, false);
console.log("---cpdf_rotate()");
cpdf.rotate(pagespdf[6], r3, 90);
cpdf.toFile(pagespdf[6], "testoutputs/03rotate.pdf", false, false);
console.log("---cpdf_rotateBy()");
cpdf.rotateBy(pagespdf[7], r3, 90);
cpdf.toFile(pagespdf[7], "testoutputs/03rotateby.pdf", false, false);
console.log("---cpdf_rotateContents()");
cpdf.rotateContents(pagespdf[8], r3, 35.0);
cpdf.toFile(pagespdf[8], "testoutputs/03rotatecontents.pdf", false, false);
console.log("---cpdf_upright()");
cpdf.upright(pagespdf[9], r3);
cpdf.toFile(pagespdf[9], "testoutputs/03upright.pdf", false, false);
console.log("---cpdf_hFlip()");
cpdf.hFlip(pagespdf[10], r3);
cpdf.toFile(pagespdf[10], "testoutputs/03hflip.pdf", false, false);
console.log("---cpdf_vFlip()");
cpdf.vFlip(pagespdf[11], r3);
cpdf.toFile(pagespdf[11], "testoutputs/03vflip.pdf", false, false);
console.log("---cpdf_crop()");
cpdf.crop(pagespdf[12], r3, 0.0, 0.0, 400.0, 500.0);
cpdf.toFile(pagespdf[12], "testoutputs/03crop.pdf", false, false);
console.log("---cpdf_trimMarks()");
cpdf.trimMarks(pagespdf[13], r3);
cpdf.toFile(pagespdf[13], "testoutputs/03trim_marks.pdf", false, false);
console.log("---cpdf_showBoxes()");
cpdf.showBoxes(pagespdf[14], r3);
cpdf.toFile(pagespdf[14], "testoutputs/03show_boxes.pdf", false, false);
console.log("---cpdf_hardBox()");
cpdf.hardBox(pagespdf[15], r3, "/MediaBox");
cpdf.toFile(pagespdf[15], "testoutputs/03hard_box.pdf", false, false);
console.log("---cpdf_copyBox()");
var copyboxpdf = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.setCropBox(copyboxpdf, r3, 50, 400, 50, 400);
cpdf.copyBox(copyboxpdf, r3, "/CropBox", "/TrimBox", false);
var tb = cpdf.getTrimBox(copyboxpdf, 1);
console.log("Trim box is now %s %s %s %s",
            tb[0].toFixed(6), tb[1].toFixed(6), tb[2].toFixed(6), tb[3].toFixed(6));
cpdf.toFile(copyboxpdf, "testoutputs/03copybox.pdf", false, false);
cpdf.deletePdf(copyboxpdf);
console.log("---cpdf_removeCrop()");
cpdf.removeCrop(pagespdf[16], r3);
cpdf.toFile(pagespdf[16], "testoutputs/03remove_crop.pdf", false, false);
console.log("---cpdf_removeTrim()");
cpdf.removeTrim(pagespdf[17], r3);
cpdf.toFile(pagespdf[17], "testoutputs/03remove_trim.pdf", false, false);
console.log("---cpdf_removeArt()");
cpdf.removeArt(pagespdf[18], r3);
cpdf.toFile(pagespdf[18], "testoutputs/03remove_art.pdf", false, false);
console.log("---cpdf_removeBleed()");
cpdf.removeBleed(pagespdf[19], r3);
cpdf.toFile(pagespdf[19], "testoutputs/03remove_bleed.pdf", false, false);
for (var x = 1; x <= 19; x++) cpdf.deletePdf(pagespdf[x]);

/* CHAPTER 4. Encryption */
/* Encryption covered under Chapter 1 in cpdflib. */

/* CHAPTER 5. Compression */
console.log("***** CHAPTER 5. Compression");
var tocompress = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_compress()");
cpdf.compress(tocompress);
cpdf.toFile(tocompress, "testoutputs/05compressed.pdf", false, false);
console.log("---cpdf_decompress()");
cpdf.decompress(tocompress);
cpdf.toFile(tocompress, "testoutputs/05decompressed.pdf", false, false);
console.log("---cpdf_squeezeInMemory()");
cpdf.squeezeInMemory(tocompress, true, false);
cpdf.squeezeInMemory(tocompress, true, true);
cpdf.toFile(tocompress, "testoutputs/05squeezedinmemory.pdf", false, false);
cpdf.deletePdf(tocompress);

/* CHAPTER 6. Bookmarks */
console.log("***** CHAPTER 6. Bookmarks");
var markspdf = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_getBookmarks()");
var marks = cpdf.getBookmarks(markspdf);
console.log("There are %i bookmarks", marks.length);
for (var x = 0; x < 1; x++) {
  console.log("Bookmark at level %i points to page %i and has text \"%s\" and open %i",
              marks[x].level, marks[x].page, marks[x].text, n(marks[x].open));
}
console.log("---cpdf_setBookmarks()");
cpdf.setBookmarks(markspdf, [{level: 0, page: 20, text: "New bookmark!", open: true}]);
cpdf.toFile(markspdf, "testoutputs/06newmarks.pdf", false, false);
cpdf.deletePdf(markspdf);
console.log("---cpdf_getBookmarksJSON()");
var marksjson = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var marksdata = cpdf.getBookmarksJSON(marksjson, false);
console.log("Contains %i bytes of data", marksdata.length);
console.log("---cpdf_setBookmarksJSON()");
cpdf.setBookmarksJSON(marksjson, marksdata);
cpdf.toFile(marksjson, "testoutputs/06jsonmarks.pdf", false, false);
console.log("---cpdf_tableOfContents()");
var tocfile = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.loadFont("A", "testinputs/NotoSans-Black.ttf");
cpdf.tableOfContents(tocfile, "A", 12.0, "Table of Contents", false, true);
cpdf.toFile(tocfile, "testoutputs/06toc.pdf", false, false);
console.log("---cpdf_bookmarksOpenToLevel()");
cpdf.bookmarksOpenToLevel(tocfile, 1);
var opened = cpdf.getBookmarks(tocfile);
var n_open = 0;
for (var x = 0; x < opened.length; x++) if (opened[x].open) n_open++;
console.log("%i of %i bookmarks are now open", n_open, opened.length);
cpdf.deletePdf(tocfile);
cpdf.deletePdf(marksjson);

/* CHAPTER 7. Presentations */
/* Not included in the library version */

/* CHAPTER 8. Logos, Watermarks and Stamps */
console.log("***** CHAPTER 8. Logos, Watermarks and Stamps");
var textfile = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var textfile_all = "all";
cpdf.loadFont("A", "testinputs/NotoSans-Black.ttf");
console.log("---cpdf_addText()");
cpdf.addText(false,                  /* Just get metrics, don't add text */
             textfile,               /* pdf */
             textfile_all,           /* range */
             "Some Text~~~~~~~~~~!", /* text */
             cpdf.topLeft, 20, 20,   /* position */
             1.0,                    /* line spacing */
             1,                      /* starting bates number */
             0,                      /* bates padding */
             "A",                    /* font */
             20,                     /* font size */
             0.5,                    /* r */
             0.5,                    /* g */
             0.5,                    /* b */
             false,                  /* underneath */
             "/CropBox",             /* relative to crop box */
             true,                   /* outline text */
             0.5,                    /* opacity */
             cpdf.leftJustify,       /* justification */
             false,                  /* midline */
             false,                  /* topline */
             0,                      /* rotation */
             false,                  /* URL border */
             "",                     /* filename */
             1.0);                   /* line width */
console.log("---cpdf_addText() rotated, Bates numbered");
cpdf.addText(false, textfile, textfile_all, "Page %Bates", cpdf.left, 30.0, 0.0, 1.0, 7, 6,
             "Helvetica", 14.0, 0.0, 0.0, 1.0, false, "/MediaBox", false, 1.0,
             cpdf.centreJustify, true, false, 90, false, "", 1.0);
console.log("---cpdf_addText() bad rotation");
expected(() =>
  cpdf.addText(false, textfile, textfile_all, "x", cpdf.left, 30.0, 0.0, 1.0, 0, 0,
               "Helvetica", 14.0, 0.0, 0.0, 0.0, false, "/MediaBox", false, 1.0,
               cpdf.leftJustify, false, false, 45, false, "", 1.0));
console.log("---cpdf_addRectangle()");
cpdf.addRectangle(textfile, textfile_all, 100.0, 50.0, cpdf.bottomLeft, 20.0, 0.0, 1.0, 0.0, 0.0,
                  true, 2.0, 0.8, "/CropBox", false);
console.log("---cpdf_addTextSimple()");
cpdf.addTextSimple(textfile, textfile_all, "The text!", cpdf.topLeft, 20, 20, cpdf.timesRoman, 50.0);
cpdf.toFile(textfile, "testoutputs/08added_text.pdf", false, false);
console.log("---cpdf_removeText()");
cpdf.removeText(textfile, textfile_all);
cpdf.toFile(textfile, "testoutputs/08removed_text.pdf", false, false);
console.log("---cpdf_textWidth()");
var width = cpdf.textWidth(cpdf.timesRoman, "What is the width of this?");
console.log("width is %i thousandths of a point", width);
var stamp = cpdf.fromFile("testinputs/logo.pdf", "");
var stampee = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var stamp_range = "all";
console.log("---cpdf_stampOn()");
cpdf.stampOn(stamp, stampee, stamp_range);
console.log("---cpdf_stampUnder()");
cpdf.stampUnder(stamp, stampee, stamp_range);
console.log("---cpdf_stampExtended()");
cpdf.stampExtended(stamp, stampee, stamp_range, true, true, cpdf.topLeft, 20, 20, "/CropBox");
cpdf.toFile(stamp, "testoutputs/08stamp_after.pdf", false, false);
cpdf.toFile(stampee, "testoutputs/08stampee_after.pdf", false, false);
var c1 = cpdf.fromFile("testinputs/logo.pdf", "");
var c2 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_combinePages()");
var c3 = cpdf.combinePages(c1, c2, false, false);
cpdf.toFile(c3, "testoutputs/08c3after.pdf", false, false);
var c4 = cpdf.combinePages(c2, c1, true, true);
cpdf.toFile(c4, "testoutputs/08c4underneath.pdf", false, false);
cpdf.deletePdf(c4);
cpdf.deletePdf(stamp);
cpdf.deletePdf(stampee);
cpdf.deletePdf(c1);
cpdf.deletePdf(c2);
cpdf.deletePdf(c3);
cpdf.deletePdf(textfile);

var undoc = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var logo = cpdf.fromFile("testinputs/logo.pdf", "");
var r_undoc = "all";
console.log("---cpdf_stampAsXObject()");
var name = cpdf.stampAsXObject(undoc, r_undoc, logo);
var content =
  "q 1 0 0 1 100 100 cm " + name + " Do Q q 1 0 0 1 300 300 cm " + name +
  " Do Q q 1 0 0 1 500 500 cm " + name + " Do Q";
console.log("---cpdf_addContent()");
cpdf.addContent(content, true, undoc, r_undoc);
cpdf.toFile(undoc, "testoutputs/08demo.pdf", false, false);
cpdf.deletePdf(undoc);
cpdf.deletePdf(logo);

/* CHAPTER 9. Multipage facilities */
console.log("***** CHAPTER 9. Multipage facilities");
var mp = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_twoUp()");
cpdf.twoUp(mp, "all");
cpdf.toFile(mp, "testoutputs/09mp.pdf", false, false);
console.log("---cpdf_twoUpStack()");
var mp2 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.twoUpStack(mp2, "all");
cpdf.toFile(mp2, "testoutputs/09mp2.pdf", false, false);
console.log("---cpdf_impose()");
var mp25 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.impose(mp25, "all", 5.0, 4.0, false, false, false, false, false, 40.0, 20.0, 2.0);
cpdf.toFile(mp25, "testoutputs/09mp25.pdf", false, false);
var mp26 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.impose(mp26, "all", 2000, 1000, true, false, false, false, false, 40.0, 20.0, 2.0);
cpdf.toFile(mp26, "testoutputs/09mp26.pdf", false, false);
var mp27 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.impose(mp27, "2-5", 2.0, 1.0, false, false, false, false, false, 0.0, 0.0, 0.0);
cpdf.toFile(mp27, "testoutputs/09mp27.pdf", false, false);
console.log("---cpdf_chop()");
var mp25a = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var all25abc = "all";
cpdf.chop(mp25a, all25abc, 2, 3, false, false, false);
cpdf.toFile(mp25a, "testoutputs/09mp25a.pdf", false, false);
console.log("---cpdf_chopH()");
var mp25b = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.chopH(mp25b, all25abc, false, 200.);
cpdf.toFile(mp25b, "testoutputs/09mp25b.pdf", false, false);
console.log("---cpdf_chopV()");
var mp25c = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.chopV(mp25c, all25abc, true, 300.);
cpdf.toFile(mp25c, "testoutputs/09mp25c.pdf", false, false);
console.log("---cpdf_padBefore()");
var r = "1-10";
var mp3 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.padBefore(mp3, r);
cpdf.toFile(mp3, "testoutputs/09mp3.pdf", false, false);
console.log("---cpdf_padAfter()");
var mp4 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.padAfter(mp4, r);
cpdf.toFile(mp4, "testoutputs/09mp4.pdf", false, false);
console.log("---cpdf_padEvery()");
var mp5 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.padEvery(mp5, 5);
cpdf.toFile(mp5, "testoutputs/09mp5.pdf", false, false);
console.log("---cpdf_padMultiple()");
var mp6 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.padMultiple(mp6, 10);
cpdf.toFile(mp6, "testoutputs/09mp6.pdf", false, false);
console.log("---cpdf_padMultipleBefore()");
var mp7 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.padMultipleBefore(mp7, 23);
cpdf.toFile(mp7, "testoutputs/09mp7.pdf", false, false);
[mp, mp2, mp3, mp4, mp5, mp6, mp7, mp25, mp25a, mp25b, mp25c, mp26].forEach(cpdf.deletePdf);

/* CHAPTER 10. Annotations */
console.log("***** CHAPTER 10. Annotations");
var annot = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_annotationsJSON()");
var annot_all = "all";
var data = cpdf.annotationsJSON(annot, annot_all, "", "");
console.log("---cpdf_annotationsJSON() links only");
cpdf.addRedactionAnnotation(annot, "1", 10.0, 10.0, 50.0, 50.0, "", "Helvetica", 10.0);
data = cpdf.annotationsJSON(annot, annot_all, "", "");
var linkdata = cpdf.annotationsJSON(annot, annot_all, "/Link", "");
var nonlinkdata = cpdf.annotationsJSON(annot, annot_all, "", "/Link");
console.log("all > links only > non-links > empty: %i",
            n(data.length > linkdata.length && linkdata.length > nonlinkdata.length &&
              nonlinkdata.length > 10));
console.log("Contains %i bytes of data", data.length);
console.log("---cpdf_removeAnnotations()");
cpdf.removeAnnotations(annot, "1", "", "");
console.log("---cpdf_setAnnotationsJSON()");
cpdf.setAnnotationsJSON(annot, data);
cpdf.deletePdf(annot);

/* CHAPTER 11. Document Information and Metadata */
console.log("***** CHAPTER 11. Document Information and Metadata");
var info = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var r_info = "all";
console.log("---cpdf_getVersion()");
console.log("minor version:%i", cpdf.getVersion(info));
console.log("---cpdf_getMajorVersion()");
console.log("major version:%i", cpdf.getMajorVersion(info));
console.log("---cpdf_getTitle()");
console.log("title: %s", cpdf.getTitle(info));
console.log("---cpdf_getAuthor()");
console.log("author: %s", cpdf.getAuthor(info));
console.log("---cpdf_getSubject()");
console.log("subject: %s", cpdf.getSubject(info));
console.log("---cpdf_getKeywords()");
console.log("keywords: %s", cpdf.getKeywords(info));
console.log("---cpdf_getCreator()");
console.log("creator: %s", cpdf.getCreator(info));
console.log("---cpdf_getProducer()");
console.log("producer: %s", cpdf.getProducer(info));
console.log("---cpdf_getCreationDate()");
console.log("creationdate: %s", cpdf.getCreationDate(info));
console.log("---cpdf_getModificationDate()");
console.log("modificationdate: %s", cpdf.getModificationDate(info));
console.log("---cpdf_getTitleXMP()");
console.log("titleXMP: %s", cpdf.getTitleXMP(info));
console.log("---cpdf_getAuthorXMP()");
console.log("authorXMP: %s", cpdf.getAuthorXMP(info));
console.log("---cpdf_getSubjectXMP()");
console.log("subjectXMP: %s", cpdf.getSubjectXMP(info));
console.log("---cpdf_getKeywordsXMP()");
console.log("keywordsXMP: %s", cpdf.getKeywordsXMP(info));
console.log("---cpdf_getCreatorXMP()");
console.log("creatorXMP: %s", cpdf.getCreatorXMP(info));
console.log("---cpdf_getProducerXMP()");
console.log("producerXMP: %s", cpdf.getProducerXMP(info));
console.log("---cpdf_getCreationDateXMP()");
console.log("creationdateXMP: %s", cpdf.getCreationDateXMP(info));
console.log("---cpdf_getModificationDateXMP()");
console.log("modificationdateXMP: %s", cpdf.getModificationDateXMP(info));
console.log("---cpdf_pageInfoJSON()");
var pijson = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var pidata = cpdf.pageInfoJSON(pijson);
console.log("Contains %i bytes of data", pidata.length);
console.log("---cpdf_setTitle()");
cpdf.setTitle(info, "title");
console.log("---cpdf_setAuthor()");
cpdf.setAuthor(info, "author");
console.log("---cpdf_setSubject()");
cpdf.setSubject(info, "subject");
console.log("---cpdf_setKeywords()");
cpdf.setKeywords(info, "keywords");
console.log("---cpdf_setCreator()");
cpdf.setCreator(info, "creator");
console.log("---cpdf_setProducer()");
cpdf.setProducer(info, "producer");
console.log("---cpdf_setCreationDate()");
cpdf.setCreationDate(info, "now");
console.log("---cpdf_setModificationDate()");
cpdf.setModificationDate(info, "now");
console.log("---cpdf_setTitleXMP()");
cpdf.setTitleXMP(info, "title");
console.log("---cpdf_setAuthorXMP()");
cpdf.setAuthorXMP(info, "author");
console.log("---cpdf_setSubjectXMP()");
cpdf.setSubjectXMP(info, "subject");
console.log("---cpdf_setKeywordsXMP()");
cpdf.setKeywordsXMP(info, "keywords");
console.log("---cpdf_setCreatorXMP()");
cpdf.setCreatorXMP(info, "creator");
console.log("---cpdf_setProducerXMP()");
cpdf.setProducerXMP(info, "producer");
console.log("---cpdf_setCreationDateXMP()");
cpdf.setCreationDateXMP(info, "now");
console.log("---cpdf_setModificationDateXMP()");
cpdf.setModificationDateXMP(info, "now");
cpdf.toFile(info, "testoutputs/11setinfo.pdf", false, false);
console.log("---cpdf_getDateComponents()");
var t = cpdf.getDateComponents("D:20061108125017Z");
console.log("D:20061108125017Z = %s", t.join(", "));
console.log("---cpdf_dateStringOfComponents()");
console.log("%s", cpdf.dateStringOfComponents(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7]));
console.log("---cpdf_getPageRotation()");
console.log("/Rotate on page 1 = %i", cpdf.getPageRotation(info, 1));
console.log("---cpdf_hasBox()");
console.log("hasbox: %i", n(cpdf.hasBox(info, 1, "/CropBox")));
console.log("---cpdf_numAnnots()");
console.log("numAnnots: %i", cpdf.numAnnots(info, 1));
function printbox(label, b) {
  console.log("%s: %s", label, b.map(v => v.toFixed(6)).join(" "));
}
console.log("---cpdf_getMediaBox()");
printbox("Media", cpdf.getMediaBox(info, 1));
console.log("---cpdf_getCropBox()");
printbox("Crop", cpdf.getCropBox(info, 1));
console.log("---cpdf_getBleedBox()");
printbox("Bleed", cpdf.getBleedBox(info, 1));
console.log("---cpdf_getArtBox()");
printbox("Art", cpdf.getArtBox(info, 1));
console.log("---cpdf_getTrimBox()");
printbox("Trim", cpdf.getTrimBox(info, 1));
console.log("---cpdf_setMediaBox()");
cpdf.setMediabox(info, r_info, 100, 500, 150, 550);
console.log("---cpdf_setCropBox()");
cpdf.setCropBox(info, r_info, 100, 500, 150, 550);
console.log("---cpdf_setTrimBox()");
cpdf.setTrimBox(info, r_info, 100, 500, 150, 550);
console.log("---cpdf_setArtBox()");
cpdf.setArtBox(info, r_info, 100, 500, 150, 550);
console.log("---cpdf_setBleedBox()");
cpdf.setBleedBox(info, r_info, 100, 500, 150, 550);
cpdf.toFile(info, "testoutputs/11setboxes.pdf", false, false);
console.log("---cpdf_markTrapped()");
cpdf.markTrapped(info);
console.log("---cpdf_markTrappedXMP()");
cpdf.markTrappedXMP(info);
cpdf.toFile(info, "testoutputs/11trapped.pdf", false, false);
console.log("---cpdf_markUntrapped()");
cpdf.markUntrapped(info);
console.log("---cpdf_markUntrappedXMP()");
cpdf.markUntrappedXMP(info);
cpdf.toFile(info, "testoutputs/11untrapped.pdf", false, false);
console.log("---cpdf_setPageLayout()");
cpdf.setPageLayout(info, cpdf.twoColumnLeft);
console.log("---cpdf_getPageLayout()");
var pagelayout = cpdf.getPageLayout(info);
console.log("---cpdf_setPageMode()");
cpdf.setPageMode(info, cpdf.useOutlines);
console.log("---cpdf_getPageMode()");
var pagemode = cpdf.getPageMode(info);
console.log("---cpdf_hideToolbar()");
cpdf.hideToolbar(info, true);
console.log("---cpdf_getHideToolbar()");
var hidetoolbar = cpdf.getHideToolbar(info);
console.log("---cpdf_hideMenubar()");
cpdf.hideMenubar(info, true);
console.log("---cpdf_getHideMenubar()");
var hidemenubar = cpdf.getHideMenubar(info);
console.log("---cpdf_hideWindowUi()");
cpdf.hideWindowUi(info, true);
console.log("---cpdf_getHideWindowUi()");
var windowui = cpdf.getHideWindowUi(info);
console.log("---cpdf_fitWindow()");
cpdf.fitWindow(info, true);
console.log("---cpdf_getFitWindow()");
var fitwindow = cpdf.getFitWindow(info);
console.log("---cpdf_centerWindow()");
cpdf.centerWindow(info, true);
console.log("---cpdf_getCenterWindow()");
var centerwindow = cpdf.getCenterWindow(info);
console.log("---cpdf_displayDocTitle()");
cpdf.displayDocTitle(info, true);
console.log("---cpdf_getDisplayDocTitle()");
var displaydoc = cpdf.getDisplayDocTitle(info);
console.log("---cpdf_nonFullScreenPageMode()");
cpdf.nonFullScreenPageMode(info, cpdf.useOutlines);
console.log("---cpdf_getNonFullScreenPageMode()");
var nonfullscreenpagemode = cpdf.getNonFullScreenPageMode(info);
console.log("---cpdf_openAtPage()");
cpdf.openAtPage(info, true, 4);
console.log("---cpdf_openAtPageCustom()");
cpdf.openAtPageCustom(info, "[4 /FitR 100 100 300 300]");
cpdf.toFile(info, "testoutputs/11open.pdf", false, false);
console.log("---cpdf_setMetadataFromFile()");
cpdf.setMetadataFromFile(info, "testinputs/cpdflibmanual.pdf");
cpdf.toFile(info, "testoutputs/11metadata1.pdf", false, false);
console.log("---cpdf_setMetadataFromByteArray()");
cpdf.setMetadataFromByteArray(info, bytes("BYTEARRAY"));
cpdf.toFile(info, "testoutputs/11metadata2.pdf", false, false);
console.log("---cpdf_getMetadata()");
var metadata = cpdf.getMetadata(info);
console.log("---cpdf_removeMetadata()");
cpdf.removeMetadata(info);
console.log("---cpdf_createMetadata()");
cpdf.createMetadata(info);
cpdf.toFile(info, "testoutputs/11metadata3.pdf", false, false);
console.log("---cpdf_setMetadataDate()");
cpdf.setMetadataDate(info, "now");
cpdf.toFile(info, "testoutputs/11metadata4.pdf", false, false);
console.log("---cpdf_addPageLabels()");
cpdf.addPageLabels(info, cpdf.uppercaseRoman, "PREFIX-", 1, r_info, false);
console.log("---cpdf_getPageLabels()");
var labels = cpdf.getPageLabels(info);
console.log("There are %i labels", labels.length);
console.log("Page label: %i, %s, %i, %i", labels[0].style, labels[0].prefix,
            labels[0].startpage, labels[0].startvalue);
console.log("---cpdf_removePageLabels()");
cpdf.removePageLabels(info);
cpdf.toFile(info, "testoutputs/11pagelabels.pdf", false, false);
console.log("---cpdf_getPageLabelStringForPage()");
console.log("Label string is %s", cpdf.getPageLabelStringForPage(info, 1));
console.log("---cpdf_compositionJSON()");
var compjson = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var compdata = cpdf.compositionJSON(1000000, compjson);
console.log("Contains %i bytes of data", compdata.length);
cpdf.deletePdf(compjson);
cpdf.deletePdf(info);
cpdf.deletePdf(pijson);

/* CHAPTER 12. File Attachments */
console.log("***** CHAPTER 12. File Attachments");
var attachments = cpdf.fromFile("testinputs/has_attachments.pdf", "");
console.log("---cpdf_attachFile()");
cpdf.attachFile("testinputs/image.pdf", attachments);
console.log("---cpdf_attachFileToPage()");
cpdf.attachFileToPage("testinputs/image.pdf", attachments, 1);
console.log("---cpdf_attachFileFromMemory()");
cpdf.attachFileFromMemory(new Uint8Array(0), "metadata.txt", attachments);
console.log("---cpdf_attachFileToPageFromMemory()");
cpdf.attachFileToPageFromMemory(new Uint8Array(0), "metadata.txt", attachments, 1);
cpdf.toFile(attachments, "testoutputs/12with_attachments.pdf", false, false);
console.log("---cpdf_getAttachments()");
var atts = cpdf.getAttachments(attachments);
console.log("There are %i attachments to get", atts.length);
for (var x = 0; x < atts.length; x++) {
  console.log("Attachment %i is named %s", x, atts[x].name);
  console.log("It is on page %i", atts[x].page);
  console.log("Contains %i bytes of data", atts[x].data.length);
}
console.log("---cpdf_attachmentsJSON()");
var attjson = cpdf.attachmentsJSON(attachments, true);
console.log("Contains %i bytes of data", attjson.length);
var attjson_nodata = cpdf.attachmentsJSON(attachments, false);
console.log("Without data: %s", str(attjson_nodata));
console.log("---cpdf_removeAttachedFiles()");
cpdf.removeAttachedFiles(attachments);
cpdf.toFile(attachments, "testoutputs/12removed_attachments.pdf", false, false);
console.log("---cpdf_addAttachmentsJSON()");
cpdf.addAttachmentsJSON(attachments, attjson);
var readded = cpdf.getAttachments(attachments);
console.log("There are %i attachments after adding from JSON", readded.length);
for (var x = 0; x < readded.length; x++)
  console.log("%s on page %i, %i bytes", readded[x].name, readded[x].page, readded[x].data.length);
cpdf.toFile(attachments, "testoutputs/12attachmentsjson.pdf", false, false);
console.log("---cpdf_addAttachmentsJSON() with bad JSON");
prerr(() => cpdf.addAttachmentsJSON(attachments, bytes("[{\"Page\": 0}]")));
cpdf.deletePdf(attachments);

/* CHAPTER 13. Images */
console.log("***** CHAPTER 13. Images");
console.log("---cpdf_getImages()");
var images2 = cpdf.fromFile("testinputs/image.pdf", "");
var imgs = cpdf.getImages(images2, true);
for (var x = 0; x < imgs.length; x++) {
  var i = imgs[x];
  console.log("IMAGE: %i, %s, %s, %i, %i, %i, %i, %s, %s", i.objnum, i.pages, i.name, i.width,
              i.height, i.size, i.bpc, i.colspace, i.filter);
}
console.log("---cpdf_getImageResolution()");
var images = cpdf.fromFile("testinputs/image.pdf", "");
var res = cpdf.getImageResolution(images, 500000., true);
for (var x = 0; x < res.length; x++) {
  var ir = res[x];
  console.log("IMAGE: %i, %s, %i, %i, %s, %s, %i", ir.page, ir.name, ir.xpixels, ir.ypixels,
              ir.xres.toFixed(6), ir.yres.toFixed(6), ir.objnum);
}
console.log("---cpdf_imageResolutionJSON()");
var irdata = cpdf.imageResolutionJSON(images, 300., true);
console.log("Contains %i bytes of data", irdata.length);
console.log("---cpdf_imagesJSON()");
var irdata2 = cpdf.imagesJSON(images, true);
console.log("Contains %i bytes of data", irdata2.length);
cpdf.deletePdf(images);
cpdf.deletePdf(images2);

/* CHAPTER 14. Fonts */
console.log("***** CHAPTER 14. Fonts");
var fonts = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var fonts2 = cpdf.fromFile("testinputs/frontmatter.pdf", "");
console.log("---cpdf_getFonts()");
var fontlist = cpdf.getFonts(fonts);
for (var x = 0; x < 1; x++) {
  console.log("Page %i, font %s has type %s and encoding %s", fontlist[x].page,
              fontlist[x].name, fontlist[x].type, fontlist[x].encoding);
}
console.log("---cpdf_fontsJSON()");
var fontsjson = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var fontsdata = cpdf.fontsJSON(fontsjson);
console.log("Contains %i bytes of data", fontsdata.length);
console.log("---cpdf_copyFont()");
cpdf.copyFont(fonts, fonts2, "all", 1, "/F55");
cpdf.toFile(fonts2, "testoutputs/14copy_font.pdf", false, false);
var copied = cpdf.getFonts(fonts2);
for (var x = 0; x < copied.length; x++)
  if (copied[x].page == 1) console.log("After copy, page 1 has font %s", copied[x].name);
console.log("---cpdf_copyFont() with a missing font");
prerr(() => cpdf.copyFont(fonts, fonts2, "all", 1, "/NoSuchFont"));
console.log("---cpdf_getMissingFonts()");
var hello = cpdf.fromFile("hello.pdf", "");
var missing = cpdf.getMissingFonts(hello, "all");
console.log("There are %i missing fonts", missing.length);
for (var x = 0; x < missing.length; x++)
  console.log("Page %i, font %s, type %s, basefont %s, encoding %s", missing[x].page,
              missing[x].name, missing[x].type, missing[x].basefont, missing[x].encoding);
cpdf.deletePdf(hello);
console.log("---cpdf_embedMissingFonts()");
cpdf.setToolPath("gs", "/no/such/gs");
expected(() => cpdf.embedMissingFonts("hello.pdf", "testoutputs/14embedded.pdf"));
cpdf.setToolPath("gs", "gs");
console.log("---cpdf_extractFontFile()");
var fontfile = cpdf.extractFontFile(fonts, 1, "/F55");
console.log("Font file has %i bytes", fontfile.length);
console.log("---cpdf_extractFontFile() by base font name");
fontfile = cpdf.extractFontFile(fonts, 1, "/MBTGWJ+NimbusSanL-Bold");
console.log("Font file has %i bytes", fontfile.length);
console.log("---cpdf_extractFontFile() with a missing font");
expected(() => cpdf.extractFontFile(fonts, 1, "/NoSuchFont"));
console.log("---cpdf_getFontTable()");
var table = cpdf.getFontTable(fonts, 1, "/F55");
console.log("Font table has %i entries", table.length);
for (var x = 0; x < table.length && x < 3; x++)
  console.log("%i = U+%s (%s - %s) = %s", table[x].code, table[x].unicode, table[x].utf8,
              table[x].unicodename, table[x].glyphname);
console.log("---cpdf_getFontTable() by base font name");
table = cpdf.getFontTable(fonts, 1, "/MBTGWJ+NimbusSanL-Bold");
console.log("Font table has %i entries", table.length);
console.log("---cpdf_removeFonts()");
cpdf.removeFonts(fonts);
cpdf.toFile(fonts, "testoutputs/14remove_fonts.pdf", false, false);
cpdf.deletePdf(fonts);
cpdf.deletePdf(fonts2);
cpdf.deletePdf(fontsjson);

/* CHAPTER 15. PDF and JSON */
console.log("***** CHAPTER 15. PDF and JSON");
console.log("---cpdf_outputJSON()");
var json = cpdf.fromFile("hello.pdf", "");
cpdf.outputJSON("testoutputs/15json.json", false, false, false, json);
cpdf.outputJSON("testoutputs/15jsonnostream.json", false, true, false, json);
cpdf.outputJSON("testoutputs/15jsonparsed.json", true, true, true, json);
cpdf.outputJSON("testoutputs/15jsondecomp.json", false, false, true, json);
var jsonpdf = cpdf.fromJSON("testoutputs/15json.json");
cpdf.toFile(jsonpdf, "testoutputs/15fromjson.pdf", false, false);
var jbuf = cpdf.outputJSONMemory(false, false, false, jsonpdf);
var jfrommem = cpdf.fromJSONMemory(jbuf);
cpdf.toFile(jfrommem, "testoutputs/15fromJSONMemory.pdf", false, false);
cpdf.deletePdf(json);
cpdf.deletePdf(jsonpdf);
cpdf.deletePdf(jfrommem);

/* CHAPTER 16. Optional Content Groups */
var ocg = cpdf.fromFile("testinputs/has_ocgs.pdf", "");
console.log("***** CHAPTER 16. Optional Content Groups");
console.log("---cpdf_getOCGList()");
var ocgs = cpdf.getOCGList(ocg);
console.log("%s", ocgs[0]);
console.log("---cpdf_OCGCoalesce()");
cpdf.ocgCoalesce(ocg);
console.log("---cpdf_OCGRename()");
cpdf.ocgRename(ocg, "Layer 1", "Layer 2");
console.log("---cpdf_OCGOrderAll()");
cpdf.ocgOrderAll(ocg);
cpdf.deletePdf(ocg);

/* CHAPTER 17. Creating New PDFs */
console.log("***** CHAPTER 17. Creating New PDFs");
console.log("---cpdf_blankDocument()");
var blankdoc = cpdf.blankDocument(100.0, 200.0, 20);
cpdf.toFile(blankdoc, "testoutputs/17blank.pdf", false, false);
console.log("---cpdf_blankDocumentPaper()");
var blanksized = cpdf.blankDocumentPaper(cpdf.a4portrait, 10);
cpdf.toFile(blanksized, "testoutputs/17blanka4.pdf", false, false);
console.log("---cpdf_textToPDF()");
var ttpdf = cpdf.textToPDF(500.0, 600.0, "A", 8.0, 0.0, 0.0, 0.5, 72.0, "cpdflibtest.js");
cpdf.toFile(ttpdf, "testoutputs/17ttpdf.pdf", false, false);
console.log("---cpdf_textToPDFMemory()");
var hw = bytes("Hello, World!");
var ttpdf2 = cpdf.textToPDFMemory(500.0, 600.0, "A", 8.0, 0.0, 0.0, 0.0, -1.0, hw);
cpdf.toFile(ttpdf2, "testoutputs/17ttpdf2.pdf", false, false);
console.log("---cpdf_textToPDFPaper()");
var ttpdfpaper = cpdf.textToPDFPaper(cpdf.a4portrait, "A", 10.0, 0.0, 0.0, 0.0, -1.0, "cpdflibtest.js");
cpdf.toFile(ttpdfpaper, "testoutputs/17ttpdfpaper.pdf", false, false);
console.log("---cpdf_textToPDFPaperMemory()");
var ttpdfpaper2 = cpdf.textToPDFPaperMemory(cpdf.a4portrait, "A", 10.0, 1.0, 0.0, 0.0, 36.0, hw);
cpdf.toFile(ttpdfpaper2, "testoutputs/17ttpdfpaper2.pdf", false, false);
console.log("---cpdf_fromPNG()");
var png = cpdf.fromPNG("testinputs/png.png");
cpdf.toFile(png, "testoutputs/17png.pdf", false, false);
console.log("---cpdf_fromPNGMemory()");
var png2 = cpdf.fromPNGMemory(fs.readFileSync("testinputs/png.png"));
cpdf.toFile(png2, "testoutputs/17png2.pdf", false, false);
console.log("---cpdf_fromJPEG()");
var jpg = cpdf.fromJPEG("testinputs/jpg.jpg");
cpdf.toFile(jpg, "testoutputs/17jpg.pdf", false, false);
console.log("---cpdf_fromJPEGMemory()");
var jpg2 = cpdf.fromJPEGMemory(fs.readFileSync("testinputs/jpg.jpg"));
cpdf.toFile(jpg2, "testoutputs/17jpg2.pdf", false, false);
[ttpdf, ttpdfpaper, ttpdf2, ttpdfpaper2, blankdoc, blanksized, png, jpg, png2, jpg2].forEach(cpdf.deletePdf);

/* CHAPTER 18. Drawing on PDFs */
console.log("***** CHAPTER 18. Drawing on PDFs");
var draw = cpdf.fromFile("hello.pdf", "");
var drawall = "all";
console.log("---cpdf_drawBegin()");
cpdf.drawBegin();
console.log("---cpdf_drawTo()");
cpdf.drawTo(0, 0);
console.log("---cpdf_drawLine()");
cpdf.drawLine(100, 100);
console.log("---cpdf_drawStroke()");
cpdf.drawStroke();
console.log("---cpdf_drawRect()");
cpdf.drawRect(200.0, 200.0, 300.0, 300.0);
cpdf.drawFill();
console.log("---cpdf_drawBez()");
cpdf.drawTo(300.0, 300.0);
cpdf.drawStrokeColRGB(1.0, 0.0, 0.0);
cpdf.drawBez(100.0, 200.0, 100.0, 100.0, 200.0, 250.0);
console.log("---cpdf_drawBez23()");
cpdf.drawBez23(50.0, 450.0, 200.0, 50.0);
console.log("---cpdf_drawBez13()");
cpdf.drawBez13(75.0, 150.0, 123.0, 456.0);
cpdf.drawStroke();
console.log("---cpdf_drawCircle()");
cpdf.drawFillColRGB(0.0, 1.0, 0.5);
cpdf.drawCircle(500.0, 400.0, 50.0);
cpdf.drawFill();
console.log("---cpdf_drawStrokeColGrey()");
cpdf.drawStrokeColGrey(0.5);
cpdf.drawCircle(500.0, 420.0, 50.0);
cpdf.drawStroke();
console.log("---cpdf_drawStrokeColRGB()");
cpdf.drawStrokeColRGB(0.5, 0.0, 0.5);
cpdf.drawCircle(500.0, 440.0, 50.0);
cpdf.drawStroke();
console.log("---cpdf_drawStrokeColCYMK()");
cpdf.drawStrokeColCYMK(0.3, 0.4, 0.5, 0.1);
cpdf.drawCircle(500.0, 460.0, 50.0);
cpdf.drawStroke();
console.log("---cpdf_drawFillColGrey()");
cpdf.drawFillColGrey(0.5);
cpdf.drawCircle(500.0, 480.0, 50.0);
cpdf.drawFill();
console.log("---cpdf_drawFillColRGB()");
cpdf.drawFillColRGB(0.5, 0.0, 0.5);
cpdf.drawCircle(500.0, 500.0, 50.0);
cpdf.drawFill();
console.log("---cpdf_drawFillColCYMK()");
cpdf.drawFillColCYMK(0.3, 0.4, 0.5, 0.1);
cpdf.drawCircle(500.0, 520.0, 50.0);
cpdf.drawFill();
console.log("---cpdf_drawFill()");
cpdf.drawFill();
cpdf.drawTo(100, 100);
cpdf.drawLine(100, 300);
cpdf.drawLine(200, 100);
cpdf.drawLine(0, 200);
cpdf.drawLine(200, 200);
cpdf.drawClose();
console.log("---cpdf_drawFillEo()");
cpdf.drawFill();
cpdf.drawFillColRGB(0, 0.5, 0);
cpdf.drawTo(100, 100);
cpdf.drawLine(100, 300);
cpdf.drawLine(200, 100);
cpdf.drawLine(0, 200);
cpdf.drawLine(200, 200);
cpdf.drawClose();
console.log("---cpdf_drawFillEo()");
cpdf.drawFillEo();
cpdf.drawTo(300, 300);
cpdf.drawLine(300, 500);
cpdf.drawLine(400, 300);
cpdf.drawLine(200, 400);
cpdf.drawLine(400, 400);
cpdf.drawClose();
console.log("---cpdf_drawStrokeFill()");
cpdf.drawStrokeFill();
cpdf.drawFillColRGB(0, 0, 0.5);
cpdf.drawStrokeColRGB(0, 0.5, 0.5);
cpdf.drawFillEo();
cpdf.drawTo(300, 300);
cpdf.drawLine(300, 500);
cpdf.drawLine(400, 300);
cpdf.drawLine(200, 400);
cpdf.drawLine(400, 400);
cpdf.drawClose();
console.log("---cpdf_drawStrokeFillEo()");
cpdf.drawStrokeFillEo();
console.log("---cpdf_drawClose()");
cpdf.drawClose();
cpdf.drawPush();
cpdf.drawCircle(300, 300, 100);
console.log("---cpdf_drawClip()");
cpdf.drawClip();
cpdf.drawCircle(300, 350, 100);
cpdf.drawFill();
cpdf.drawCircle(500, 500, 300);
console.log("---cpdf_drawClipEo()");
cpdf.drawClipEo();
cpdf.drawCircle(500, 550, 300);
cpdf.drawFill();
cpdf.drawPop();
console.log("---cpdf_drawThick()");
cpdf.drawThick(20.0);
cpdf.drawTo(0, 0);
cpdf.drawLine(100, 50);
cpdf.drawStroke();
console.log("---cpdf_drawCap()");
cpdf.drawCap(cpdf.capRound);
cpdf.drawTo(100, 100);
cpdf.drawLine(150, 100);
cpdf.drawStroke();
console.log("---cpdf_drawJoin()");
cpdf.drawJoin(cpdf.joinRound);
cpdf.drawTo(200, 200);
cpdf.drawLine(250, 200);
cpdf.drawLine(350, 0);
cpdf.drawStroke();
console.log("---cpdf_drawMiter()");
cpdf.drawMiter(0.0);
console.log("---cpdf_drawDash()");
cpdf.drawDash("30 20 10");
cpdf.drawStrokeColRGB(0, 0.0, 0.9);
cpdf.drawTo(200, 200);
cpdf.drawLine(250, 200);
cpdf.drawLine(350, 0);
cpdf.drawStroke();
/* Here, we will use push/pop and the translation functions to draw a
 * rectangle, transformed */
cpdf.drawThick(5);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
console.log("---cpdf_drawPush()");
cpdf.drawPush();
console.log("---cpdf_drawPop()");
cpdf.drawPop();
console.log("---cpdf_drawMTrans()");
cpdf.drawPush();
cpdf.drawMTrans(20.0, 20.0);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawMRot()");
cpdf.drawPush();
cpdf.drawMRot(0.0, 0.0, 0.1);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawMScale()");
cpdf.drawPush();
cpdf.drawMScale(0.0, 0.0, 0.9, 1.1);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawShearX()");
cpdf.drawPush();
cpdf.drawMShearX(100.0, 500.0, 0.5);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawShearY()");
cpdf.drawPush();
cpdf.drawMShearY(100.0, 500.0, 0.5);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawMatrix()");
cpdf.drawPush();
cpdf.drawMatrix(0.0, 1.0, 2.0, 3.0, 4.0, 5.0);
cpdf.drawRect(100, 500, 100, 100);
cpdf.drawStroke();
cpdf.drawPop();
console.log("---cpdf_drawXObjBBox()");
cpdf.drawXObjBBox(0.0, 0.0, 1000.0, 1000.0);
console.log("---cpdf_drawXObj()");
cpdf.drawXObj("A");
cpdf.drawCircle(0.0, 0.0, 200.0);
cpdf.drawStroke();
console.log("---cpdf_drawEndXObj()");
cpdf.drawEndXObj();
console.log("---cpdf_drawUse()");
cpdf.drawUse("A");
cpdf.drawMTrans(100, 100);
cpdf.drawUse("A");
cpdf.drawPush();
cpdf.drawMScale(0, 0, 100, 100);
console.log("---cpdf_drawJPEG()");
cpdf.drawJPEG("A", "testinputs/jpg.jpg");
console.log("---cpdf_drawJPEGMemory()");
cpdf.drawJPEGMemory("A2", fs.readFileSync("testinputs/jpg.jpg"));
console.log("---cpdf_drawPNG()");
cpdf.drawPNG("B", "testinputs/png.png");
console.log("---cpdf_drawPNGMemory()");
cpdf.drawPNGMemory("B2", fs.readFileSync("testinputs/png.png"));
console.log("---cpdf_drawImage()");
cpdf.drawImage("A");
cpdf.drawMScale(0, 0, 0.95, 0.95);
cpdf.drawImage("B");
cpdf.drawMScale(0, 0, 0.95, 0.95);
cpdf.drawImage("A2");
cpdf.drawMScale(0, 0, 0.95, 0.95);
cpdf.drawImage("B2");
cpdf.drawPop();
console.log("---cpdf_drawFillOpacity()");
cpdf.drawFillOpacity(0.5);
console.log("---cpdf_drawStrokeOpacity()");
cpdf.drawStrokeOpacity(0.5);
cpdf.drawCircle(0., 0., 300.);
cpdf.drawStrokeFill();
console.log("---cpdf_drawBT()");
cpdf.drawBT();
console.log("---cpdf_loadFont()");
cpdf.loadFont("A", "testinputs/NotoSans-Black.ttf");
console.log("---cpdf_drawFont()");
cpdf.drawFont("Times-Roman");
console.log("---cpdf_drawFontSize()");
cpdf.drawFontSize(15.0);
console.log("---cpdf_drawText()");
cpdf.drawText("Hello!");
cpdf.drawFont("A");
console.log("---cpdf_drawSText()");
cpdf.drawSText("Page %Page with bates |%Bates|");
console.log("---cpdf_drawET()");
cpdf.drawET();
cpdf.drawMTrans(100, 100);
cpdf.drawDash("0");
cpdf.drawStrokeColGrey(1.0);
cpdf.drawThick(0.5);
console.log("---cpdf_drawCharSpace()");
cpdf.drawCharSpace(10.0);
console.log("---cpdf_drawWordSpace()");
cpdf.drawWordSpace(20.0);
console.log("---cpdf_drawTextScale()");
cpdf.drawTextScale(70.0);
console.log("---cpdf_drawRenderMode()");
cpdf.drawRenderMode(1);
console.log("---cpdf_drawRise()");
cpdf.drawRise(10.0);
cpdf.drawBT();
cpdf.drawText("With parameters...");
console.log("---cpdf_drawLeading()");
cpdf.drawLeading(30.0);
console.log("---cpdf_drawNL()");
cpdf.drawNL();
cpdf.drawText("another line...");
cpdf.drawNL();
cpdf.drawText("and yet more......");
cpdf.drawET();
console.log("---cpdf_drawNewPage()");
cpdf.drawNewPage();
cpdf.drawBT();
cpdf.drawText("Another page");
cpdf.drawET();
console.log("---cpdf_drawEndExtended()");
cpdf.drawEndExtended(draw, drawall, false, true, 10, 4, "filename.txt");
cpdf.toFile(draw, "testoutputs/drawn.pdf", false, false);
cpdf.deletePdf(draw);

/* CHAPTER 19. Miscellaneous */
console.log("***** CHAPTER 19. Miscellaneous");
var misc = [];
for (var x = 1; x <= 16; x++) misc[x] = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var misclogo = cpdf.fromFile("testinputs/logo.pdf", "");
var misc_r = "all";
console.log("---cpdf_draft()");
cpdf.draft(misc[1], misc_r, true);
cpdf.toFile(misc[1], "testoutputs/99draft.pdf", false, false);
console.log("---cpdf_removeAllText()");
cpdf.removeAllText(misc[2], misc_r, true);
cpdf.removeAllText(misc[2], misc_r, false);
cpdf.toFile(misc[2], "testoutputs/99removealltext.pdf", false, false);
console.log("---cpdf_blackText()");
cpdf.blackText(misc[3], misc_r);
cpdf.toFile(misc[3], "testoutputs/99blacktext.pdf", false, false);
console.log("---cpdf_blackLines()");
cpdf.blackLines(misc[4], misc_r);
cpdf.toFile(misc[4], "testoutputs/99blacklines.pdf", false, false);
console.log("---cpdf_blackFills()");
cpdf.blackFills(misc[5], misc_r);
console.log("---cpdf_revealText()");
var reveal = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.revealText(reveal, misc_r);
cpdf.toFile(reveal, "testoutputs/99revealtext.pdf", false, false);
console.log("---cpdf_getSpotColours()");
cpdf.deletePdf(reveal);
var spot = cpdf.fromFile("testinputs/spot.pdf", "");
var spots = cpdf.getSpotColours(spot);
console.log("There are %i spot colours", spots.length);
for (var x = 0; x < spots.length; x++) console.log("Spot colour %s", spots[x]);
cpdf.deletePdf(spot);
cpdf.toFile(misc[5], "testoutputs/99blackfills.pdf", false, false);
console.log("---cpdf_thinLines()");
cpdf.thinLines(misc[6], misc_r, 2.0);
cpdf.toFile(misc[6], "testoutputs/99thinlines.pdf", false, false);
console.log("---cpdf_copyId()");
cpdf.copyId(misclogo, misc[7]);
cpdf.toFile(misc[7], "testoutputs/99copyid.pdf", false, false);
console.log("---cpdf_removeId()");
cpdf.removeId(misc[8]);
cpdf.toFile(misc[8], "testoutputs/99removeid.pdf", false, false);
console.log("---cpdf_setVersion()");
cpdf.setVersion(misc[9], 1);
cpdf.toFile(misc[9], "testoutputs/99setversion.pdf", false, false);
console.log("---cpdf_setFullVersion()");
cpdf.setFullVersion(misc[10], 2, 0);
cpdf.toFile(misc[10], "testoutputs/99setfullversion.pdf", false, false);
console.log("---cpdf_removeDictEntry()");
cpdf.removeDictEntry(misc[11], "/Producer");
cpdf.toFile(misc[11], "testoutputs/99removedictentry.pdf", false, false);
console.log("---cpdf_removeDictEntrySearch()");
cpdf.removeDictEntrySearch(misc[13], "/Producer", "1");
cpdf.toFile(misc[13], "testoutputs/99removedictentrysearch.pdf", false, false);
console.log("---cpdf_replaceDictEntry()");
cpdf.replaceDictEntry(misc[14], "/Producer", "\"NewProducer\"");
cpdf.toFile(misc[14], "testoutputs/99replacedictentry.pdf", false, false);
console.log("---cpdf_replaceDictEntrySearch()");
cpdf.replaceDictEntrySearch(misc[15], "/Producer", "\"NewProducer2\"", "\"pdfTeX-1.40.22\"");
cpdf.toFile(misc[15], "testoutputs/99replacedictentrysearch.pdf", false, false);
console.log("---cpdf_getDictEntries()");
var geddata = cpdf.getDictEntries(misc[16], "/Producer");
console.log("length of entries data = %i", geddata.length);
console.log("---cpdf_removeClipping()");
cpdf.removeClipping(misc[12], misc_r);
cpdf.toFile(misc[12], "testoutputs/99removeclipping.pdf", false, false);
for (var x = 1; x <= 16; x++) cpdf.deletePdf(misc[x]);
cpdf.deletePdf(misclogo);

/* Functions added for cpdf 2.8 - 2.9.3, by chapter */
console.log("***** NEW FUNCTIONS (cpdf 2.8 - 2.9.3)");

/* CHAPTER 1. Basics */
console.log("---cpdf_numberRevisions()");
console.log("revisions = %i", cpdf.numberRevisions("testinputs/cpdflibmanual.pdf"));
console.log("---cpdf_fromFileRevision()");
var rev = cpdf.fromFileRevision("testinputs/cpdflibmanual.pdf", "", 1);
console.log("pages = %i", cpdf.pages(rev));
cpdf.deletePdf(rev);
console.log("---cpdf_setToolPath()");
cpdf.setToolPath("gs", "gs");
cpdf.setToolPath("magick", "magick");
expected(() => cpdf.setToolPath("nosuchtool", "x"));

console.log("---cpdf_toMemoryExt()");
var n1 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var mem = cpdf.toMemoryExt(n1, false, false, true, true, true);
console.log("---cpdf_pagesFastMemory()");
console.log("pages = %i", cpdf.pagesFastMemory("", mem));
var perms = [cpdf.noEdit, cpdf.noCopy];
console.log("---cpdf_toMemoryEncrypted()");
cpdf.deletePdf(n1);
n1 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
mem = cpdf.toMemoryEncrypted(n1, cpdf.aes256bitisotrue, perms, "owner", "user", false, false);
var fromenc = cpdf.fromMemory(mem, "user");
console.log("encrypted in memory, read back with user password: %i pages",
            cpdf.pagesFastMemory("user", mem));
cpdf.deletePdf(fromenc);
console.log("---cpdf_toMemoryEncryptedExt()");
var n1b = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
mem = cpdf.toMemoryEncryptedExt(n1b, cpdf.aes128bittrue, perms, "owner", "", false, false, true, true, true);
console.log("encrypted length > 0: %i", n(mem.length > 0));
cpdf.deletePdf(n1);
cpdf.deletePdf(n1b);

/* CHAPTER 0. Preliminaries */
console.log("---cpdf_setProcessStructTrees()");
cpdf.setProcessStructTrees(true);
var uastamp = cpdf.blankDocumentPDFUA(cpdf.pdfua2, "Stamped PDF/UA-2", cpdf.a4portrait, 1);
cpdf.addTextSimple(uastamp, "all", "Added with struct tree processing", cpdf.top, 50.0, 0.0,
                   "Helvetica", 20.0);
cpdf.toFile(uastamp, "testoutputs/00processstructtrees.pdf", false, false);
cpdf.setProcessStructTrees(false);
cpdf.deletePdf(uastamp);

/* CHAPTER 6. Bookmarks */
console.log("---cpdf_getBookmarksJSON() preserving actions");
var n6 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n6data = cpdf.getBookmarksJSON(n6, true);
cpdf.setBookmarksJSON(n6, n6data);
cpdf.toFile(n6, "testoutputs/06bookmarksjsonactions.pdf", false, false);
cpdf.deletePdf(n6);

/* CHAPTER 3. Pages */
var n3 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n3r = "all";
console.log("---cpdf_centerToFit()");
cpdf.centerToFit(n3, n3r, 800.0, 900.0);
cpdf.toFile(n3, "testoutputs/03centertofit.pdf", false, false);
console.log("---cpdf_centerToFitPaper()");
cpdf.centerToFitPaper(n3, n3r, cpdf.a3portrait);
cpdf.toFile(n3, "testoutputs/03centertofitpaper.pdf", false, false);
console.log("---cpdf_stretch()");
cpdf.stretch(n3, n3r, 300.0, 600.0);
cpdf.toFile(n3, "testoutputs/03stretch.pdf", false, false);
cpdf.deletePdf(n3);

/* CHAPTER 7. Presentations */
console.log("---cpdf_presentation()");
var n7 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.presentation(n7, "1-5", "Split", 10.0, true, true, 0, 1.0);
cpdf.toFile(n7, "testoutputs/07presentation.pdf", false, false);
cpdf.deletePdf(n7);

/* CHAPTER 10. Annotations */
var n10 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n10b = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n10r = "all";
var n10one = "1";
console.log("---cpdf_flattenAnnotations()");
cpdf.flattenAnnotations(n10, n10r, "", "/Link");
cpdf.toFile(n10, "testoutputs/10flattened.pdf", false, false);
console.log("---cpdf_copyAnnotations()");
cpdf.removeAnnotations(n10b, n10r, "", "");
cpdf.copyAnnotations(n10, n10b, n10r);
cpdf.toFile(n10b, "testoutputs/10copyannotations.pdf", false, false);
console.log("---cpdf_addRedactionAnnotation()");
var n10c = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.addRedactionAnnotation(n10c, n10one, 100.0, 100.0, 300.0, 200.0, "REDACTED", "Helvetica", 14.0);
console.log("annotations on page 1 = %i", cpdf.numAnnots(n10c, 1));
cpdf.toFile(n10c, "testoutputs/10redactionannotation.pdf", false, false);
cpdf.deletePdf(n10);
cpdf.deletePdf(n10b);
cpdf.deletePdf(n10c);

/* CHAPTER 11. Document Information and Metadata */
var n11 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_setLanguage()");
cpdf.setLanguage(n11, "en-GB");
console.log("---cpdf_getLanguage()");
console.log("language = %s", cpdf.getLanguage(n11));
console.log("---cpdf_removeAllMetadata()");
cpdf.removeAllMetadata(n11);
cpdf.toFile(n11, "testoutputs/11removeallmetadata.pdf", false, false);
console.log("---cpdf_addPageLabelsJSON()");
var pljson =
  "[{\"labelstyle\": \"UppercaseRoman\", \"labelprefix\": \"Intro-\", " +
  "\"startpage\": 1, \"startvalue\": 1}, " +
  "{\"labelstyle\": \"DecimalArabic\", \"labelprefix\": null, " +
  "\"startpage\": 3, \"startvalue\": 1}]";
cpdf.removePageLabels(n11);
cpdf.addPageLabelsJSON(n11, bytes(pljson));
console.log("label for page 2 = %s", cpdf.getPageLabelStringForPage(n11, 2));
cpdf.toFile(n11, "testoutputs/11pagelabelsjson.pdf", false, false);
console.log("---cpdf_signatureInfoJSON()");
var sigdata = cpdf.signatureInfoJSON(n11);
console.log("signature info: %s", str(sigdata));
cpdf.deletePdf(n11);

/* CHAPTER 12. File Attachments */
var n12 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("---cpdf_attachFileExtended()");
cpdf.attachFileExtended("testinputs/OFL.txt", n12, 0, "Supplement", "The font licence");
cpdf.attachFileExtended("testinputs/png.png", n12, 1, "", "");
cpdf.toFile(n12, "testoutputs/12attachextended.pdf", false, false);
console.log("---cpdf_getAttachments()");
var n12a = cpdf.getAttachments(n12);
for (var x = 0; x < n12a.length; x++) {
  console.log("attachment %s, page %i, description '%s', relationship '%s'", n12a[x].name,
              n12a[x].page, n12a[x].description, n12a[x].relationship);
}
cpdf.deletePdf(n12);

/* CHAPTER 13. Images */
var n13 = cpdf.fromFile("testinputs/image.pdf", "");
var n13r = "all";
console.log("---cpdf_extractImages()");
prerr(() => cpdf.extractImages(n13, n13r, "testoutputs/13extracted%%%", false, true, false));
prerr(() => cpdf.extractImages(n13, n13r, "testoutputs/13extractedmerged%%%", true, false, false));
prerr(() => cpdf.extractImages(n13, n13r, "testoutputs/13extractedraw%%%", false, false, true));
console.log("---cpdf_extractSingleImage()");
prerr(() => cpdf.extractSingleImage(n13, 5, "testoutputs/13extractedsingle", false, false));
console.log("---cpdf_processImages()");
prerr(() => cpdf.processImages(n13, n13r, 100.0, 50.0, 101.0, "None", 0.0, 101.0, 100.0, 0.0, false));
cpdf.toFile(n13, "testoutputs/13processimages.pdf", false, false);
cpdf.deletePdf(n13);
var n13b = cpdf.fromFile("hello.pdf", "");
var n13br = "all";
console.log("---cpdf_rasterize()");
prerr(() => cpdf.rasterize(n13b, n13br, "png16m", 72.0, false, true, false, 75, false));
prerr(() => cpdf.rasterize(n13b, n13br, "jpeg", 72.0, true, true, true, 50, true));
cpdf.toFile(n13b, "testoutputs/13rasterize.pdf", false, false);
console.log("---cpdf_outputImages()");
var n13c = cpdf.fromFile("hello.pdf", "");
prerr(() => cpdf.outputImages(n13c, n13br, "testoutputs/13outputimage%%%.png", "png16m", 72.0,
                              "/CropBox", true, true, false, 75));
cpdf.deletePdf(n13b);
cpdf.deletePdf(n13c);

/* CHAPTER 15. PDF and JSON */
console.log("---cpdf_pageContentJSON()");
var n15 = cpdf.fromFile("hello.pdf", "");
var pcjdata = cpdf.pageContentJSON(n15, "all", true, true, true);
console.log("page content JSON length > 0: %i", n(pcjdata.length > 0));
var pcjdata2 = cpdf.pageContentJSON(n15, "all", true, false, true);
console.log("shorter without text: %i", n(pcjdata2.length < pcjdata.length));
cpdf.deletePdf(n15);

/* CHAPTER 16. Optional Content Groups */
var n16 = cpdf.fromFile("testinputs/has_ocgs.pdf", "");
console.log("---cpdf_OCGReplace()");
cpdf.ocgReplace(n16, "testinputs/ocgs.json");
var n16ocgs = cpdf.getOCGList(n16);
for (var x = 0; x < n16ocgs.length; x++) console.log("OCG: %s", n16ocgs[x]);
cpdf.toFile(n16, "testoutputs/16ocgreplace.pdf", false, false);
console.log("---cpdf_OCGRemove()");
cpdf.ocgRemove(n16);
console.log("OCGs after removal = %i", cpdf.getOCGList(n16).length);
cpdf.toFile(n16, "testoutputs/16ocgremove.pdf", false, false);
cpdf.deletePdf(n16);

/* CHAPTER 17. Creating New PDFs */
console.log("---cpdf_blankDocumentPDFUA()");
var ua1 = cpdf.blankDocumentPDFUA(cpdf.pdfua1, "PDF/UA-1 Document", cpdf.a4portrait, 2);
cpdf.toFile(ua1, "testoutputs/17pdfua1.pdf", false, false);
var ua2 = cpdf.blankDocumentPDFUA(cpdf.pdfua2, "PDF/UA-2 Document", cpdf.usletterportrait, 1);
cpdf.toFile(ua2, "testoutputs/17pdfua2.pdf", false, false);
console.log("---cpdf_portfolio()");
var n17 = cpdf.fromFile("testinputs/logo.pdf", "");
cpdf.portfolio(n17, ["hello.pdf", "testinputs/png.png"], ["Source", ""], ["A hello world PDF", ""]);
cpdf.toFile(n17, "testoutputs/17portfolio.pdf", false, false);
cpdf.deletePdf(n17);

/* CHAPTER 19. Miscellaneous */
var n19 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n19r = "all";
console.log("---cpdf_containsJavaScript()");
console.log("contains JavaScript = %i", n(cpdf.containsJavaScript(n19)));
console.log("---cpdf_removeJavaScript()");
cpdf.removeJavaScript(n19);
console.log("---cpdf_removeArticleThreads()");
cpdf.removeArticleThreads(n19);
console.log("---cpdf_removePagePiece()");
cpdf.removePagePiece(n19);
console.log("---cpdf_removeSearchIndex()");
cpdf.removeSearchIndex(n19);
console.log("---cpdf_removeOutputIntents()");
cpdf.removeOutputIntents(n19);
console.log("---cpdf_removeWebCapture()");
cpdf.removeWebCapture(n19);
console.log("---cpdf_removeProcsets()");
cpdf.removeProcsets(n19);
console.log("---cpdf_removeAcroForm()");
cpdf.removeAcroForm(n19);
console.log("---cpdf_removeThumbnails()");
cpdf.removeThumbnails(n19);
console.log("---cpdf_removePageComments()");
cpdf.removePageComments(n19);
console.log("---cpdf_removeMarkedContent()");
cpdf.removeMarkedContent(n19, n19r);
cpdf.toFile(n19, "testoutputs/19removals.pdf", false, false);
console.log("---cpdf_sanitize()");
var n19b = cpdf.fromFile("testinputs/has_attachments.pdf", "");
cpdf.sanitize(n19b);
console.log("attachments after sanitize = %i", cpdf.getAttachments(n19b).length);
cpdf.toFile(n19b, "testoutputs/19sanitize.pdf", false, false);
cpdf.deletePdf(n19b);
console.log("---cpdf_getObjJSON()");
console.log("/Root/PageMode = %s", str(cpdf.getObjJSON(n19, "/Root/PageMode")));
console.log("---cpdf_replaceObj()");
cpdf.replaceObj(n19, "/Root/PageMode", "{\"N\": \"/UseThumbs\"}");
console.log("/Root/PageMode = %s", str(cpdf.getObjJSON(n19, "/Root/PageMode")));
console.log("---cpdf_extractStream()");
var n19s = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var streamdata = cpdf.extractStream(n19s, "P1/Contents", true);
console.log("decompressed page 1 content length > 0: %i", n(streamdata.length > 0));
fs.writeFileSync("testoutputs/19stream.txt", streamdata);
console.log("---cpdf_replaceStream()");
cpdf.replaceStream(n19s, "P1/Contents", "testoutputs/19stream.txt");
cpdf.toFile(n19s, "testoutputs/19replacestream.pdf", false, false);
cpdf.deletePdf(n19s);
console.log("---cpdf_removeObj()");
var n19c = cpdf.fromFile("hello.pdf", "");
cpdf.removeObj(n19c, "1");
cpdf.deletePdf(n19c);
cpdf.deletePdf(n19);

/* CHAPTER 20. Accessibility (PDF/UA) */
console.log("***** CHAPTER 20. Accessibility (PDF/UA)");
console.log("---cpdf_verifyJSON()");
var verdata = cpdf.verifyJSON(ua1, "");
console.log("PDF/UA-1 verification of blank PDF/UA-1 document: %s", str(verdata));
var n20 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
verdata = cpdf.verifyJSON(n20, "");
console.log("PDF/UA-1 verification of manual has failures: %i", n(verdata.length > 5));
console.log("---cpdf_markAs()");
cpdf.markAs(n20, cpdf.pdfua1);
cpdf.toFile(n20, "testoutputs/20markas.pdf", false, false);
console.log("---cpdf_removeMark()");
cpdf.removeMark(n20);
cpdf.toFile(n20, "testoutputs/20removemark.pdf", false, false);
console.log("---cpdf_extractStructTree()");
var stdata = cpdf.extractStructTree(ua1);
console.log("structure tree JSON length > 0: %i", n(stdata.length > 0));
console.log("---cpdf_replaceStructTree()");
cpdf.replaceStructTree(ua1, stdata);
cpdf.toFile(ua1, "testoutputs/20replacestructtree.pdf", false, false);
console.log("---cpdf_removeStructTree()");
cpdf.removeStructTree(ua2);
cpdf.toFile(ua2, "testoutputs/20removestructtree.pdf", false, false);
console.log("---cpdf_markAsArtifact()");
cpdf.markAsArtifact(n20);
cpdf.toFile(n20, "testoutputs/20markasartifact.pdf", false, false);
cpdf.deletePdf(n20);
cpdf.deletePdf(ua1);
cpdf.deletePdf(ua2);

/* CHAPTER 21. Redaction */
console.log("***** CHAPTER 21. Redaction");
var n21 = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var n21one = "1";
var n21two = "2";
var n21all = "all";
console.log("---cpdf_redactReset()");
cpdf.redactReset();
console.log("---cpdf_redactSetSpecs()");
cpdf.redactSetSpecs("remove,touches", "remove", "remove", "chop", "remove");
expected(() => cpdf.redactSetSpecs("bad", "leave", "leave", "leave", "leave"));
console.log("---cpdf_redactSetLinkSpecs()");
cpdf.redactSetLinkSpecs("remove,touches", "remove,touches", "leave");
console.log("---cpdf_redactSetAppearance()");
cpdf.redactSetAppearance(true, 1.0, 0.0, 0.0, false, 1.0, 1.0, false);
console.log("---cpdf_redactSetInvert()");
cpdf.redactSetInvert(false);
console.log("---cpdf_redactShape()");
cpdf.redactShape(n21, n21one, "50 400 500 200");
cpdf.toFile(n21, "testoutputs/21redactshape.pdf", false, false);
console.log("---cpdf_redactPages()");
cpdf.redactPages(n21, n21two);
cpdf.toFile(n21, "testoutputs/21redactpages.pdf", false, false);
console.log("---cpdf_redactSetApplyAppearance()");
cpdf.redactSetApplyAppearance(true);
console.log("---cpdf_redactApply()");
var n21b = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.addRedactionAnnotation(n21b, n21one, 100.0, 100.0, 400.0, 300.0, "REDACTED", "Helvetica", 14.0);
cpdf.redactApply(n21b, n21one);
console.log("annotations on page 1 after apply = %i", cpdf.numAnnots(n21b, 1));
cpdf.toFile(n21b, "testoutputs/21redactapply.pdf", false, false);
console.log("---cpdf_redactApplyType()");
cpdf.redactApplyType(n21b, n21all, "Link");
cpdf.toFile(n21b, "testoutputs/21redactapplytype.pdf", false, false);
console.log("---cpdf_redactSetSanitize()");
cpdf.redactSetSanitize(true);
var n21c = cpdf.fromFile("testinputs/has_attachments.pdf", "");
cpdf.redactPages(n21c, n21one);
cpdf.toFile(n21c, "testoutputs/21redactsanitize.pdf", false, false);
cpdf.redactReset();
console.log("---cpdf_showBoundingBoxes()");
var n21d = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.showBoundingBoxes(n21d, n21one);
cpdf.toFile(n21d, "testoutputs/21showboundingboxes.pdf", false, false);
cpdf.deletePdf(n21);
cpdf.deletePdf(n21b);
cpdf.deletePdf(n21c);
cpdf.deletePdf(n21d);

/* Additions for cpdf 3.0, and changes in behaviour. */
var all30 = "all";
function filebytes(f) { return new Uint8Array(fs.readFileSync(f)); }

/* CHAPTER 0. Preliminaries */
console.log("---cpdf_setCreateXMP()");
var n30 = cpdf.fromFile("hello.pdf", "");
cpdf.setTitle(n30, "Old-style title");
cpdf.removeMetadata(n30);
cpdf.setTitleXMP(n30, "XMP title");
console.log("XMP title when not creating = [%s]", cpdf.getTitleXMP(n30));
cpdf.setCreateXMP(true);
cpdf.setTitleXMP(n30, "XMP title");
cpdf.setCreateXMP(false);
console.log("XMP title when creating = [%s]", cpdf.getTitleXMP(n30));
console.log("title = [%s]", cpdf.getTitle(n30));
console.log("---cpdf_extractAllMetadata()");
cpdf.extractAllMetadata(n30, "testoutputs");
cpdf.deletePdf(n30);
console.log("---cpdf_setPrerotate()");
var rotated = cpdf.fromFile("hello.pdf", "");
var rotatedstamp = cpdf.fromFile("testinputs/logo.pdf", "");
cpdf.rotate(rotated, all30, 90);
cpdf.rotate(rotatedstamp, all30, 90);
cpdf.stampOn(rotatedstamp, rotated, all30);
console.log("rotation without prerotate = %i", cpdf.getPageRotation(rotated, 1));
cpdf.setPrerotate(true);
cpdf.stampOn(rotatedstamp, rotated, all30);
cpdf.setPrerotate(false);
console.log("rotation with prerotate = %i", cpdf.getPageRotation(rotated, 1));
console.log("rotation of stamp unaltered = %i", cpdf.getPageRotation(rotatedstamp, 1));
cpdf.toFile(rotated, "testoutputs/30prerotate.pdf", false, false);
var rotatedcombine = cpdf.combinePages(rotated, rotatedstamp, false, false);
console.log("rotation after cpdf_combinePages = %i, stamp unaltered = %i",
            cpdf.getPageRotation(rotatedcombine, 1), cpdf.getPageRotation(rotatedstamp, 1));
cpdf.toFile(rotatedcombine, "testoutputs/30combinerotated.pdf", false, false);
var rotatedfit = cpdf.fromFile("hello.pdf", "");
cpdf.rotate(rotatedfit, all30, 90);
cpdf.setPrerotate(true);
cpdf.scaleToFitPaper(rotatedfit, all30, cpdf.a4portrait, 1.0, 0);
cpdf.rotate(rotatedfit, all30, 90);
cpdf.stretch(rotatedfit, all30, 400.0, 300.0);
cpdf.rotate(rotatedfit, all30, 90);
cpdf.centerToFit(rotatedfit, all30, 600.0, 600.0);
cpdf.rotate(rotatedfit, all30, 90);
cpdf.addTextSimple(rotatedfit, all30, "Prerotated", cpdf.topLeft, 20.0, 20.0, "Times-Roman", 20.0);
cpdf.setPrerotate(false);
console.log("rotation after fitting = %i", cpdf.getPageRotation(rotatedfit, 1));
cpdf.toFile(rotatedfit, "testoutputs/30prerotatefit.pdf", false, false);
cpdf.deletePdf(rotated);
cpdf.deletePdf(rotatedstamp);
cpdf.deletePdf(rotatedcombine);
cpdf.deletePdf(rotatedfit);

/* CHAPTER 2. Merging and Splitting */
console.log("---cpdf_splitMax()");
var tosplit = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
var splitmax = cpdf.splitMax(tosplit, 200000);
var splitpages = 0;
var splitfits = true;
for (var x = 0; x < splitmax.length; x++) {
  if (cpdf.toMemory(splitmax[x], false, false).length > 200000) splitfits = false;
  splitpages += cpdf.pages(splitmax[x]);
  cpdf.deletePdf(splitmax[x]);
}
console.log("more than one = %i, all fit = %i, all pages = %i", n(splitmax.length > 1), n(splitfits),
            n(splitpages === cpdf.pages(tosplit)));
expected(() => cpdf.splitMax(tosplit, 100));
console.log("---cpdf_spray()");
var sprayed = cpdf.spray(tosplit, "1-7", 3);
for (var x = 0; x < sprayed.length; x++) {
  console.log("output %i has %i pages", x, cpdf.pages(sprayed[x]));
  cpdf.deletePdf(sprayed[x]);
}
expected(() => cpdf.spray(tosplit, "1-2", 3));
cpdf.deletePdf(tosplit);
var ua30 = cpdf.blankDocumentPDFUA(cpdf.pdfua1, "Tagged", cpdf.a4portrait, 2);
sprayed = cpdf.spray(ua30, all30, 2);
process.stdout.write("(expected error: no structure tree) ");
prerr(() => cpdf.getObjJSON(sprayed[0], "/Root/StructTreeRoot"));
cpdf.deletePdf(sprayed[0]);
cpdf.deletePdf(sprayed[1]);
console.log("original still has structure tree = %i",
            n(cpdf.getObjJSON(ua30, "/Root/StructTreeRoot").length > 0));
cpdf.deletePdf(ua30);

/* CHAPTER 3. Pages */
console.log("---cpdf_getUserUnits()");
var units = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
console.log("user units = %s", cpdf.getUserUnits(units, 1).toFixed(6));
console.log("---cpdf_setUserUnits()");
cpdf.setUserUnits(units, "2-3", 2.5);
console.log("user units = %s, %s", cpdf.getUserUnits(units, 1).toFixed(6),
            cpdf.getUserUnits(units, 2).toFixed(6));
expected(() => cpdf.setUserUnits(units, all30, 0.0));

/* CHAPTER 10. Annotations */
console.log("---cpdf_addRedactionAnnotationExtended()");
cpdf.addRedactionAnnotationExtended(units, "1", 100.0, 100.0, 400.0, 300.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0,
                                    0.5, "REDACTED ", 1.0, 1.0, 1.0, cpdf.centreJustify, true, false,
                                    "Helvetica", 12.0);
cpdf.toFile(units, "testoutputs/30redactionannotation.pdf", false, false);

/* CHAPTER 11. Document Information and Metadata */
console.log("---cpdf_getPageLabelsJSON()");
cpdf.addPageLabels(units, cpdf.lowercaseRoman, "P-", 1, "1-3", false);
var labelsdata = cpdf.getPageLabelsJSON(units);
cpdf.removePageLabels(units);
cpdf.addPageLabelsJSON(units, labelsdata);
console.log("label after round trip = %s", cpdf.getPageLabelStringForPage(units, 2));
cpdf.openAtPageCustom(units, "[[P-iii] /Fit]");
cpdf.setPageMode(units, cpdf.useOC);
console.log("page mode is useOC = %i", n(cpdf.getPageMode(units) === cpdf.useOC));
cpdf.deletePdf(units);

/* CHAPTER 17. Creating New PDFs */
console.log("---cpdf_fromJPEG2000()");
var jp2 = cpdf.fromJPEG2000("testinputs/jp2.jp2");
cpdf.toFile(jp2, "testoutputs/30jpeg2000.pdf", false, false);
cpdf.deletePdf(jp2);
console.log("---cpdf_fromJPEG2000Memory()");
var jp2file = filebytes("testinputs/jp2.jp2");
var jp2mem = cpdf.fromJPEG2000Memory(jp2file);
cpdf.toFile(jp2mem, "testoutputs/30jpeg2000memory.pdf", false, false);
cpdf.deletePdf(jp2mem);
console.log("---cpdf_fromJBIG2()");
var jbig2 = cpdf.fromJBIG2("testinputs/jbig2.jbig2", "testinputs/jbig2global.jbig2");
cpdf.toFile(jbig2, "testoutputs/30jbig2.pdf", false, false);
cpdf.deletePdf(jbig2);
console.log("---cpdf_fromJBIG2Memory()");
var jbig2file = filebytes("testinputs/jbig2.jbig2");
var jbig2global = filebytes("testinputs/jbig2global.jbig2");
var jbig2mem = cpdf.fromJBIG2Memory(jbig2file, jbig2global);
cpdf.toFile(jbig2mem, "testoutputs/30jbig2memory.pdf", false, false);
cpdf.deletePdf(jbig2mem);
cpdf.deletePdf(cpdf.fromJBIG2Memory(jbig2file, null));
cpdf.deletePdf(cpdf.fromJBIG2Memory(jbig2file));

/* CHAPTER 18. Drawing on PDFs */
var tagged = cpdf.blankDocumentPDFUA(cpdf.pdfua2, "Tagged drawing", cpdf.a4portrait, 1);
cpdf.drawBegin();
console.log("---cpdf_drawRoleMap()");
cpdf.drawRoleMap("/S1 /H1");
console.log("---cpdf_drawNamespace()");
cpdf.drawNamespace("PDF2");
cpdf.drawMTrans(50.0, 700.0);
console.log("---cpdf_drawSTag()");
cpdf.drawSTag("Sect");
console.log("---cpdf_drawTag()");
cpdf.drawTag("S1");
cpdf.drawBT();
cpdf.drawFont("Times-Roman");
cpdf.drawFontSize(24.0);
console.log("---cpdf_drawAutoTags()");
cpdf.drawAutoTags(false);
cpdf.drawText("A heading");
cpdf.drawAutoTags(true);
cpdf.drawET();
console.log("---cpdf_drawEndTag()");
cpdf.drawEndTag();
expected(() => cpdf.drawPara(cpdf.leftJustify, 200.0, "Not in a text section"));
cpdf.drawMTrans(0.0, -50.0);
cpdf.drawBT();
cpdf.drawFontSize(12.0);
cpdf.drawLeading(14.0);
console.log("---cpdf_drawPara()");
cpdf.drawPara(cpdf.centreJustify, 200.0,
              "A paragraph with a = b in it, long enough to need more than one line at this width.");
console.log("---cpdf_drawParas()");
cpdf.drawParas(20.0, cpdf.leftJustify, 200.0,
               "The first of two paragraphs, each of which is indented.\n" +
               "The second of two paragraphs, each of which is indented.");
cpdf.drawET();
console.log("---cpdf_drawEndSTag()");
cpdf.drawEndSTag();
console.log("---cpdf_drawEltInfo()");
cpdf.drawEltInfo("Alt", "{\"U\": \"An image\"}");
console.log("---cpdf_drawJPEG2000()");
cpdf.drawJPEG2000("J", "testinputs/jp2.jp2");
console.log("---cpdf_drawJPEG2000Memory()");
cpdf.drawJPEG2000Memory("J2", jp2file);
cpdf.drawMTrans(0.0, -300.0);
cpdf.drawPush();
cpdf.drawMScale(0.0, 0.0, 100.0, 100.0);
cpdf.drawImage("J");
cpdf.drawPop();
cpdf.drawMTrans(150.0, 0.0);
cpdf.drawPush();
cpdf.drawMScale(0.0, 0.0, 100.0, 100.0);
cpdf.drawImage("J2");
cpdf.drawPop();
console.log("---cpdf_drawEndEltInfo()");
cpdf.drawEndEltInfo("Alt");
console.log("---cpdf_drawAutoArtifacts()");
cpdf.drawAutoArtifacts(false);
console.log("---cpdf_drawArtifact()");
cpdf.drawArtifact();
cpdf.drawRect(0.0, -50.0, 100.0, 20.0);
cpdf.drawFill();
console.log("---cpdf_drawEndArtifact()");
cpdf.drawEndArtifact();
cpdf.drawEndExtended(tagged, all30, true, false, 0, 0, "");
cpdf.toFile(tagged, "testoutputs/30tagged.pdf", false, false);
console.log("%s", str(cpdf.extractStructTree(tagged)));
cpdf.deletePdf(tagged);

console.log("---cpdf_drawEnd()");
var drawnplain = cpdf.blankDocumentPaper(cpdf.a4portrait, 1);
cpdf.drawBegin();
cpdf.drawRect(100.0, 100.0, 100.0, 100.0);
cpdf.drawFill();
cpdf.drawEnd(drawnplain, all30);
cpdf.toFile(drawnplain, "testoutputs/30drawend.pdf", false, false);
cpdf.deletePdf(drawnplain);

/* CHAPTER 19. Miscellaneous */
console.log("---cpdf_joinContentStreams()");
var joined = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.addContent("BT ET", false, joined, all30);
cpdf.joinContentStreams(joined, all30);
cpdf.toFile(joined, "testoutputs/30joined.pdf", false, false);
console.log("---cpdf_checkTransparency()");
cpdf.addText(false, joined, "2,4", "Transparent", cpdf.topLeft, 20.0, 20.0, 1.0, 0, 0, "Helvetica", 20.0,
             0.0, 0.0, 0.0, false, "/MediaBox", false, 0.5, cpdf.leftJustify, false, false, 0, false, "", 0.0);
var transparent = cpdf.checkTransparency(joined, "1-5");
for (var x = 0; x < transparent.length; x++) console.log("page %i has transparency", transparent[x]);
cpdf.deletePdf(joined);

/* CHAPTER 21. Redaction */
console.log("---cpdf_redactPreset()");
cpdf.redactPreset("all-content,process-metadata,sanitize");
var preset = cpdf.fromFile("testinputs/cpdflibmanual.pdf", "");
cpdf.redactShape(preset, "1", "0 0 1000 1000");
cpdf.toFile(preset, "testoutputs/30redactpreset.pdf", false, false);
cpdf.deletePdf(preset);
cpdf.redactPreset("all-content-scan");
expected(() => cpdf.redactPreset("nosuchpreset"));
cpdf.redactReset();
