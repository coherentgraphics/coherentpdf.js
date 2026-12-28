# Build coherentpdf.js
PDFMODS = pdfe pdfutil pdfio pdftransform pdfunits pdfpaper \
  pdfcryptprimitives pdf pdfflate pdfcodec pdfglyphlist pdfcrypt pdfgenlex pdfread \
  pdfwrite pdfjpeg pdfops pdfdest pdfmarks pdfpagelabels pdftree pdfst pdfpage \
  pdfannot pdffun pdfspace pdfimage pdfafm pdfafmdata pdfpredefinedcmaps \
  pdfcmap pdftext pdfstandard14 pdfdate pdfocg pdfmerge pdflinearize \
  cpdfyojson cpdfxmlm \
  cpdfutil cpdfunicodedata cpdferror cpdfsaslprep cpdfdebug cpdfjson cpdfstrftime \
  cpdfcoord cpdfattach cpdfpagespec cpdfposition cpdfpresent cpdfmetadata \
  cpdfbookmarks cpdfpage cpdftruetype cpdfremovetext \
  cpdfembed cpdffont cpdftype cpdfaddtext cpdfpad cpdfocg \
  cpdfdraft cpdfspot cpdfpagelabels cpdfcreate cpdfxobject \
  cpdfimpose cpdfchop cpdftweak cpdfprinttree cpdfua cpdftexttopdf cpdfannot \
  cpdftoc cpdfjpeg cpdfjpeg2000 cpdfpng cpdfimage cpdfdraw \
  cpdfcomposition cpdfcontent cpdfsqueeze cpdfshape cpdfcolours \
  cpdfdrawcontrol cpdfjs cpdfportfolio cpdfclip cpdfredact cpdfrasterize \
  cpdftransparency cpdfcommand \
  cpdf

SOURCES = gpc.c gpcml.c flatestubs.c rijndael-alg-fst.c stubs-aes.c sha2.c stubs-sha2.c stubs-random.c \
	  saslprep.c unicode_norm.c stubs-saslprep.c \
	  $(foreach x,$(PDFMODS),$(x).ml $(x).mli) exports.ml

PACKS = unix js_of_ocaml js_of_ocaml-ppx

OCAMLBCFLAGS = -g
OCAMLLDFLAGS = -g

# For PostgreSQL's SASLprep, from ../cpdf-source: see postgres_fe.h
CFLAGS = -DFRONTEND

RESULT = coherentpdf.byte

all : byte-code js

-include OCamlMakefile

# The JavaScript version of cpdf's SASLprep primitive, made from the C source
cpdfsaslprep.js : saslprep.c mksaslprep.js
	node mksaslprep.js saslprep.c ../cpdf-source/README.md > cpdfsaslprep.js

js : cpdfsaslprep.js
	js_of_ocaml -q nodestubs.js cpdfzlib.js cpdfcrypt.js cpdfunix.js cpdfsaslprep.js coherentpdf.byte

jsdebug : cpdfsaslprep.js
	js_of_ocaml -q --pretty --debuginfo \
	  --disable inline --source-map-inline \
	  nodestubs.js cpdfzlib.js cpdfcrypt.js cpdfunix.js cpdfsaslprep.js \
	  coherentpdf.byte

# Browserify does not understand the "node:" prefix which js_of_ocaml puts on the
# names of node's modules, so remove it.
NONODE = sed 's/require("node:/require("/g'

distrib : cpdfsaslprep.js
	cp coherentpdf.js sjcl.js dist/
	js_of_ocaml -o coherentpdf.min.js -q \
	  nodestubs.js cpdfzlib.js cpdfcrypt.js cpdfunix.js cpdfsaslprep.js coherentpdf.byte
	uglifyjs coherentpdf.min.js --compress --mangle --output dist/coherentpdf.min.js
	$(NONODE) coherentpdf.js | browserify - -s coherentpdf -o coherentpdf.browser.js
	$(NONODE) coherentpdf.min.js | browserify - -s coherentpdf -o coherentpdf.browser.formin.js
	uglifyjs coherentpdf.browser.formin.js --compress --mangle \
	  --output coherentpdf.browser.min.js
	cp coherentpdf.browser.min.js coherentpdf.browser.js dist/

browser :
	$(NONODE) coherentpdf.js | browserify - -s coherentpdf -o coherentpdf.browser.js
	cp coherentpdf.browser.js dist/

clean ::
	rm -rf doc foo foo2 out.pdf out2.pdf foo.pdf decomp.pdf *.cmt *.cmti \
	test/*.pdf debug/*.pdf *.ps *.aux *.idx *.log *.out *.toc \
	*.cut cpdflib.js all.js coherentpdf-browser.js coherentpdf.*.js \
	cpdfsaslprep.js
