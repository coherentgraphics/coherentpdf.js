// Makes sample.pdf, the document which the demo opens with. It is drawn wholly
// with coherentpdf.js. Run from this directory: node make-sample.js
const cpdf = require('../dist/coherentpdf.js');
const fs = require('fs');

const W = 420, H = 595; // A5
const INK = [0.09, 0.09, 0.11], PAPER = [1, 1, 1];
const C = [0, 0.62, 0.86], M = [0.87, 0.05, 0.45], Y = [1, 0.83, 0.05];

const fill = c => cpdf.drawFillColRGB(...c);
const stroke = c => cpdf.drawStrokeColRGB(...c);

function text(font, size, colour, x, y, s) {
  cpdf.drawPush();
  fill(colour);
  cpdf.drawFillOpacity(1);
  cpdf.drawFont(font);
  cpdf.drawFontSize(size);
  cpdf.drawMTrans(x, y);
  cpdf.drawBT();
  cpdf.drawText(s);
  cpdf.drawET();
  cpdf.drawPop();
}

function para(colour, x, y, width, s) {
  cpdf.drawPush();
  fill(colour);
  cpdf.drawFillOpacity(1);
  cpdf.drawFont(cpdf.helvetica);
  cpdf.drawFontSize(12);
  cpdf.drawLeading(17);
  cpdf.drawMTrans(x, y);
  cpdf.drawBT();
  cpdf.drawPara(cpdf.leftJustify, width, s);
  cpdf.drawET();
  cpdf.drawPop();
}

function ground(c) {
  cpdf.drawPush();
  fill(c);
  cpdf.drawRect(0, 0, W, H);
  cpdf.drawFill();
  cpdf.drawPop();
}

function disc(c, x, y, r, opacity) {
  cpdf.drawPush();
  fill(c);
  cpdf.drawFillOpacity(opacity);
  cpdf.drawCircle(x, y, r);
  cpdf.drawFill();
  cpdf.drawPop();
}

const pages = [
  ['A short book of shapes', () => {
    ground(Y);
    disc(M, 300, 400, 190, 1);
    disc(C, 130, 270, 150, 0.85);
    text(cpdf.helveticaBold, 46, INK, 32, 118, 'A short book');
    text(cpdf.helveticaBold, 46, INK, 32, 70, 'of shapes');
    text(cpdf.helvetica, 12, INK, 32, 36, 'Sample document. Every page was drawn by coherentpdf.js.');
  }],
  ['Line', () => {
    ground(PAPER);
    cpdf.drawPush();
    stroke(INK);
    for (let i = 0; i < 24; i++) {
      cpdf.drawThick(0.5 + i * 0.45);
      cpdf.drawTo(0, 210 + i * 17);
      cpdf.drawLine(W, 210 + i * 17 - (i - 12) * 7);
      cpdf.drawStroke();
    }
    cpdf.drawPop();
  }, 'drawTo picks a starting point, and drawLine carries on from it. Only the thickness and the slope change here.'],
  ['Circle', () => {
    ground(M);
    for (let i = 7; i > 0; i--) disc(i % 2 ? PAPER : M, 210, 390, i * 25, 1);
  }, 'drawCircle takes a centre and a radius. These seven are stacked, largest first.', PAPER],
  ['Curve', () => {
    ground(PAPER);
    [C, M, Y].forEach((c, i) => {
      cpdf.drawPush();
      fill(c);
      cpdf.drawFillOpacity(0.85);
      cpdf.drawTo(0, 560 - i * 80);
      cpdf.drawBez(140, 680 - i * 80, 260, 330 - i * 80, W, 540 - i * 70);
      cpdf.drawLine(W, 430 - i * 80);
      cpdf.drawBez(280, 250 - i * 40, 150, 560 - i * 80, 0, 400 - i * 60);
      cpdf.drawClose();
      cpdf.drawFill();
      cpdf.drawPop();
    });
  }, 'drawBez draws a Bezier curve: two control points, then the place to finish.'],
  ['Opacity', () => {
    ground(PAPER);
    disc(C, 150, 440, 120, 0.8);
    disc(M, 270, 440, 120, 0.8);
    disc(Y, 210, 335, 120, 0.8);
  }, 'drawFillOpacity lets one colour show through another. All the text stays live, and can be selected.'],
  ['Repeat', () => {
    ground(C);
    cpdf.drawXObjBBox(0, 0, 60, 60);
    cpdf.drawXObj('tile');
    fill(PAPER);
    cpdf.drawTo(0, 0);
    cpdf.drawBez(33, 0, 60, 27, 60, 60);
    cpdf.drawLine(0, 60);
    cpdf.drawClose();
    cpdf.drawFill();
    cpdf.drawEndXObj();
    for (let x = 0; x < 7; x++) for (let y = 0; y < 6; y++) {
      cpdf.drawPush();
      cpdf.drawMTrans(x * 60, 225 + y * 60 + 5);
      if ((x * 3 + y * 5) % 4 > 1) cpdf.drawMatrix(-1, 0, 0, -1, 60, 60);
      cpdf.drawUse('tile');
      cpdf.drawPop();
    }
  }, 'One tile, stored once in the file with drawXObj and placed 42 times with drawUse.', PAPER],
  ['Dash', () => {
    ground(INK);
    cpdf.drawPush();
    cpdf.drawThick(9);
    cpdf.drawCap(cpdf.capRound);
    [Y, M, C, PAPER, Y, M, C].forEach((c, i) => {
      stroke(c);
      cpdf.drawDash(`${i * 9} ${18 + i * 3} 0`);
      cpdf.drawCircle(210, 390, 30 + i * 22);
      cpdf.drawStroke();
    });
    cpdf.drawPop();
  }, 'drawDash sets a pattern of marks and gaps. Round caps turn the shortest marks into dots.', PAPER],
  ['Something to hide', () => {
    ground(PAPER);
    cpdf.drawPush();
    fill(Y);
    cpdf.drawRect(32, 290, W - 64, 240);
    cpdf.drawFill();
    cpdf.drawPop();
    [['Name', 'Sam Sample'], ['Telephone', '555 0142'], ['Account', '0000 1111 2222']].forEach(([k, v], i) => {
      text(cpdf.helvetica, 12, INK, 52, 490 - i * 68, k);
      text(cpdf.helveticaBold, 26, INK, 52, 462 - i * 68, v);
    });
  }, 'These details are made up. Redact them: the text is taken out of the file, not just covered over.'],
];

const pdf = cpdf.blankDocument(W, H, pages.length);
pages.forEach(([title, art, body, colour], i) => {
  cpdf.drawBegin();
  art();
  if (body) {
    text(cpdf.helveticaBold, 36, colour || INK, 32, 140, title);
    para(colour || INK, 32, 108, W - 90, body);
  }
  cpdf.drawEnd(pdf, String(i + 1));
});
cpdf.setBookmarks(pdf, pages.map(([title], i) => ({level: 0, text: title, page: i + 1, open: false})));
cpdf.setTitle(pdf, 'A short book of shapes');
cpdf.setAuthor(pdf, 'Coherent Graphics Ltd');
cpdf.setCreator(pdf, 'coherentpdf.js');
cpdf.setProducer(pdf, 'coherentpdf.js');
const bytes = cpdf.toMemory(pdf, false, false);
fs.writeFileSync(__dirname + '/sample.pdf', bytes);
console.log(cpdf.version(), bytes.length, 'bytes');
