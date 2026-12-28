open Js_of_ocaml

exception CPDFError of string

(* Check and raise in case of an error. *)
let checkerror r =
  if Cpdf.getLastError () != 0 then
    begin
      let str = Cpdf.getLastErrorString () in
        Cpdf.clearError ();
        raise (CPDFError str)
    end
  else r

let checkerror_unit x =
  ignore (checkerror x);
  Js.undefined

let checkerror_bool x =
  ignore (checkerror x);
  Js.bool x

(* Pdfio.rawbytes to JavaScript typed array *)
let data_out x =
  Typed_array.from_genarray Typed_array.Int8_unsigned (Bigarray.genarray_of_array1 x)

(* Javascript typed array to Pdfio.rawbytes *)
let data_in x =
  Bigarray.array1_of_genarray (Typed_array.to_genarray x)

(* The same, but null or undefined gives empty data. *)
let opt_data_in x =
  match Js.Optdef.to_option x with
  | None -> Pdfio.raw_of_bytes (Pdfio.mkbytes 0)
  | Some x ->
      match Js.Opt.to_option x with
      | None -> Pdfio.raw_of_bytes (Pdfio.mkbytes 0)
      | Some x -> data_in x

(* JavaScript array of strings to OCaml array of strings *)
let strings_in a =
  Array.map Js.to_string (Js.to_array a)

(* JavaScript array of strings, possibly null or undefined, to an OCaml array
   of n strings. Null or undefined gives n empty strings. *)
let opt_strings_in n (a : Js.js_string Js.t Js.js_array Js.t Js.Opt.t Js.Optdef.t) =
  match Js.Optdef.to_option a with
  | None -> Array.make n ""
  | Some a ->
      match Js.Opt.to_option a with
      | None -> Array.make n ""
      | Some a -> strings_in a

(* Use a start / get / end protocol to build a JavaScript array. *)
let get_array start get finish =
  let n = start () in
  let a = Array.init (max 0 n) get in
    finish ();
    checkerror (Js.array a)

let justification_of_int = function
  | 1 -> Cpdfutil.CentreJustify
  | 2 -> Cpdfutil.RightJustify
  | _ -> Cpdfutil.LeftJustify

(* A bookmark, as given to setBookmarks *)
class type bookmark = object
  method level : int Js.readonly_prop
  method page : int Js.readonly_prop
  method text : Js.js_string Js.t Js.readonly_prop
  method open_ : bool Js.t Js.readonly_prop
end

let _ =
  Js.export_all
    (object%js
       (* ENUMERATIONS *)
       val noEdit = 0
       val noPrint = 1
       val noCopy = 2
       val noAnnot = 3
       val noForms = 4
       val noExtract = 5
       val noAssemble = 6
       val noHqPrint = 7
       val pdf40bit = 0
       val pdf128bit = 1
       val aes128bitfalse = 2
       val aes128bittrue = 3
       val aes256bitfalse = 4
       val aes256bittrue = 5
       val aes256bitisofalse = 6
       val aes256bitisotrue = 7
       val a0portrait = 0
       val a1portrait = 1
       val a2portrait = 2
       val a3portrait = 3
       val a4portrait = 4
       val a5portrait = 5
       val a0landscape = 6
       val a1landscape = 7
       val a2landscape = 8
       val a3landscape = 9
       val a4landscape = 10
       val a5landscape = 11
       val usletterportrait = 12
       val usletterlandscape = 13
       val uslegalportrait = 14
       val uslegallandscape = 15
       val posCentre = 0
       val posLeft = 1
       val posRight = 2
       val top = 3
       val topLeft = 4
       val topRight = 5
       val left = 6
       val bottomLeft = 7
       val bottom = 8
       val bottomRight = 9
       val right = 10
       val diagonal = 11
       val reversediagonal = 12
       val capButt = 0
       val capRound = 1
       val capSquare = 2
       val joinMiter = 0
       val joinRound = 1
       val joinBevel = 2
       val timesRoman = Js.string "Times-Roman"
       val timesBold = Js.string "Times-Bold"
       val timesItalic = Js.string "Times-Italic"
       val timesBoldItalic = Js.string "Times-BoldItalic"
       val helvetica = Js.string "Helvetica"
       val helveticaBold = Js.string "Helvetica-Bold"
       val helveticaOblique = Js.string "Helvetica-Oblique"
       val helveticaBoldOblique = Js.string "Helvetica-BoldOblique"
       val courier = Js.string "Courier"
       val courierBold = Js.string "Courier-Bold"
       val courierOblique = Js.string "Courier-Oblique"
       val courierBoldOblique = Js.string "Courier-BoldOblique"
       val leftJustify = 0
       val centreJustify = 1
       val rightJustify = 2
       val singlePage = 0
       val oneColumn = 1
       val twoColumnLeft = 2
       val twoColumnRight = 3
       val twoPageLeft = 4
       val twoPageRight = 5
       val useNone = 0
       val useOutlines = 1
       val useThumbs = 2
       val fullScreen = 3
       val useOC = 4
       val useAttachments = 5
       val decimalArabic = 0
       val uppercaseRoman = 1
       val lowercaseRoman = 2
       val uppercaseLetters = 3
       val lowercaseLetters = 4
       val noLabelPrefixOnly = 5
       val pdfua1 = 0
       val pdfua2 = 1

       (* CHAPTER 0. Preliminaries *)
       method version =
         checkerror ((fun () -> Js.string Cpdf.version) ())
       method setFast =
         checkerror_unit (Cpdf.setFast ())
       method setSlow =
         checkerror_unit (Cpdf.setSlow ())
       method embedStd14 b =
         checkerror_unit (Cpdf.embedStd14 b)
       method embedStd14Dir d =
         checkerror_unit (Cpdf.embedStd14Dir (Js.to_string d))
       method setKern b =
         checkerror_unit (Cpdf.setKern b)
       method setPrerotate b =
         checkerror_unit (Cpdf.setPrerotate b)
       method setCreateXMP b =
         checkerror_unit (Cpdf.setCreateXMP b)
       method setProcessStructTrees b =
         checkerror_unit (Cpdf.setProcessStructTrees b)
       method onexit =
         checkerror_unit (Cpdf.onexit ())

       (* CHAPTER 1. Basics *)
       method fromFile filename userpw =
         checkerror (Cpdf.fromFile (Js.to_string filename) (Js.to_string userpw))
       method fromFileLazy filename userpw =
         checkerror (Cpdf.fromFileLazy (Js.to_string filename) (Js.to_string userpw))
       method fromMemory data userpw =
         checkerror (Cpdf.fromMemory (data_in data) (Js.to_string userpw))
       method fromMemoryLazy data userpw =
         checkerror (Cpdf.fromMemoryLazy (data_in data) (Js.to_string userpw))
       method deletePdf pdf =
         checkerror_unit (Cpdf.deletePdf pdf)
       method enumeratePDFs =
         get_array Cpdf.startEnumeratePDFs Cpdf.enumeratePDFsKey Cpdf.endEnumeratePDFs
       method ptOfCm x =
         checkerror (Cpdf.ptOfCm x)
       method ptOfMm x =
         checkerror (Cpdf.ptOfMm x)
       method ptOfIn x =
         checkerror (Cpdf.ptOfIn x)
       method cmOfPt x =
         checkerror (Cpdf.cmOfPt x)
       method mmOfPt x =
         checkerror (Cpdf.mmOfPt x)
       method inOfPt x =
         checkerror (Cpdf.inOfPt x)
       method parsePagespec pdf range =
         checkerror (Js.array (Cpdf.parsePagespec pdf (Js.to_string range)))
       method validatePagespec range =
         checkerror_bool (Cpdf.validatePagespec (Js.to_string range))
       method pages pdf =
         checkerror (Cpdf.pages pdf)
       method pagesFast password filename =
         checkerror (Cpdf.pagesFast (Js.to_string password) (Js.to_string filename))
       method toFile pdf filename linearize make_id =
         checkerror_unit (Cpdf.toFile pdf (Js.to_string filename) linearize make_id)
       method toFileExt pdf filename linearize make_id preserve_objstm generate_objstm compress_objstm =
         checkerror_unit (Cpdf.toFileExt pdf (Js.to_string filename) linearize make_id preserve_objstm generate_objstm compress_objstm)
       method toMemory pdf linearize make_id =
         checkerror (data_out (Cpdf.toFileMemory pdf linearize make_id))
       method toMemoryExt pdf linearize make_id preserve_objstm generate_objstm compress_objstm =
         checkerror (data_out (Cpdf.toFileMemoryExt pdf linearize make_id preserve_objstm generate_objstm compress_objstm))
       method pagesFastMemory password data =
         checkerror (Cpdf.pagesFastMemory (Js.to_string password) (data_in data))
       method isEncrypted pdf =
         checkerror_bool (Cpdf.isEncrypted pdf)
       method decryptPdf pdf userpw =
         checkerror_unit (Cpdf.decryptPdf pdf (Js.to_string userpw))
       method decryptPdfOwner pdf ownerpw =
         checkerror_unit (Cpdf.decryptPdfOwner pdf (Js.to_string ownerpw))
       method toFileEncrypted pdf encryption_method permissions ownerpw userpw linearize makeid filename =
         checkerror_unit (Cpdf.toFileEncrypted
           pdf encryption_method (Js.to_array permissions) (Js.to_string ownerpw) (Js.to_string userpw)
           linearize makeid (Js.to_string filename))
       method toFileEncryptedExt
         pdf encryption_method permissions ownerpw userpw linearize makeid preserve_objstm generate_objstm
         compress_objstm filename
       =
         checkerror_unit (Cpdf.toFileEncryptedExt
           pdf encryption_method (Js.to_array permissions) (Js.to_string ownerpw) (Js.to_string userpw)
           linearize makeid preserve_objstm generate_objstm compress_objstm (Js.to_string filename))
       method toMemoryEncrypted pdf encryption_method permissions ownerpw userpw linearize makeid =
         checkerror (data_out (Cpdf.toFileMemoryEncrypted pdf encryption_method (Js.to_array permissions) (Js.to_string ownerpw) (Js.to_string userpw) linearize makeid))
       method toMemoryEncryptedExt pdf encryption_method permissions ownerpw userpw linearize makeid preserve_objstm generate_objstm compress_objstm =
         checkerror (data_out (Cpdf.toFileMemoryEncryptedExt pdf encryption_method (Js.to_array permissions) (Js.to_string ownerpw) (Js.to_string userpw) linearize makeid preserve_objstm generate_objstm compress_objstm))
       method hasPermission pdf permission =
         checkerror_bool (Cpdf.hasPermission pdf permission)
       method encryptionKind pdf =
         checkerror (Cpdf.encryptionKind pdf)
       method numberRevisions filename =
         checkerror (Cpdf.numberRevisions (Js.to_string filename))
       method fromFileRevision filename userpw revision =
         checkerror (Cpdf.fromFileRevision (Js.to_string filename) (Js.to_string userpw) revision)
       method setToolPath tool path =
         checkerror_unit (Cpdf.setToolPath (Js.to_string tool) (Js.to_string path))
       method loadFont a b =
         checkerror_unit (Cpdf.loadFont (Js.to_string a) (Js.to_string b))

       (* CHAPTER 2. Merging and Splitting *)
       method mergeSimple pdfs =
         checkerror (Cpdf.mergeSimple (Js.to_array pdfs))
       method merge pdfs retain_numbering remove_duplicate_fonts =
         checkerror (Cpdf.merge (Js.to_array pdfs) retain_numbering remove_duplicate_fonts)
       method mergeSame pdfs retain_numbering remove_duplicate_fonts ranges =
         checkerror (Cpdf.mergeSame (Js.to_array pdfs) retain_numbering remove_duplicate_fonts (strings_in ranges))
       method selectPages pdf range =
         checkerror (Cpdf.selectPages pdf (Js.to_string range))
       method splitOnBookmarks pdf level =
         checkerror (Js.array (Cpdf.splitOnBookmarks pdf level))
       method splitMax pdf size =
         checkerror (Js.array (Cpdf.splitMax pdf size))
       method spray pdf range outputs =
         checkerror (Js.array (Cpdf.spray pdf (Js.to_string range) outputs))

       (* CHAPTER 3. Pages *)
       method scalePages pdf range sx sy =
         checkerror_unit (Cpdf.scalePages pdf (Js.to_string range) sx sy)
       method scaleToFit pdf range w h scale rotate =
         checkerror_unit (Cpdf.scaleToFit pdf (Js.to_string range) w h scale rotate)
       method scaleToFitPaper pdf range papersize scale rotate =
         checkerror_unit (Cpdf.scaleToFitPaper pdf (Js.to_string range) papersize scale rotate)
       method scaleContents pdf range anchor p1 p2 scale =
         checkerror_unit (Cpdf.scaleContents pdf (Js.to_string range) anchor p1 p2 scale)
       method shiftContents pdf range dx dy =
         checkerror_unit (Cpdf.shiftContents pdf (Js.to_string range) dx dy)
       method shiftBoxes pdf range dx dy =
         checkerror_unit (Cpdf.shiftBoxes pdf (Js.to_string range) dx dy)
       method rotate pdf range rotation =
         checkerror_unit (Cpdf.rotate pdf (Js.to_string range) rotation)
       method rotateBy pdf range rotation =
         checkerror_unit (Cpdf.rotateBy pdf (Js.to_string range) rotation)
       method rotateContents pdf range angle =
         checkerror_unit (Cpdf.rotateContents pdf (Js.to_string range) angle)
       method upright pdf range =
         checkerror_unit (Cpdf.upright pdf (Js.to_string range))
       method hFlip pdf range =
         checkerror_unit (Cpdf.hFlip pdf (Js.to_string range))
       method vFlip pdf range =
         checkerror_unit (Cpdf.vFlip pdf (Js.to_string range))
       method crop pdf range x y w h =
         checkerror_unit (Cpdf.crop pdf (Js.to_string range) x y w h)
       method removeCrop pdf range =
         checkerror_unit (Cpdf.removeCrop pdf (Js.to_string range))
       method removeTrim pdf range =
         checkerror_unit (Cpdf.removeTrim pdf (Js.to_string range))
       method removeArt pdf range =
         checkerror_unit (Cpdf.removeArt pdf (Js.to_string range))
       method removeBleed pdf range =
         checkerror_unit (Cpdf.removeBleed pdf (Js.to_string range))
       method getUserUnits pdf pagenumber =
         checkerror (Cpdf.getUserUnits pdf pagenumber)
       method setUserUnits pdf range units =
         checkerror_unit (Cpdf.setUserUnits pdf (Js.to_string range) units)
       method trimMarks pdf range =
         checkerror_unit (Cpdf.trimMarks pdf (Js.to_string range))
       method showBoxes pdf range =
         checkerror_unit (Cpdf.showBoxes pdf (Js.to_string range))
       method hardBox pdf range boxname =
         checkerror_unit (Cpdf.hardBox pdf (Js.to_string range) (Js.to_string boxname))
       method copyBox pdf range from_box to_box mediabox_if_missing =
         checkerror_unit (Cpdf.copyBox pdf (Js.to_string range) (Js.to_string from_box) (Js.to_string to_box) mediabox_if_missing)
       method centerToFit pdf range w h =
         checkerror_unit (Cpdf.centerToFit pdf (Js.to_string range) w h)
       method centerToFitPaper pdf range papersize =
         checkerror_unit (Cpdf.centerToFitPaper pdf (Js.to_string range) papersize)
       method stretch pdf range w h =
         checkerror_unit (Cpdf.stretch pdf (Js.to_string range) w h)

       (* CHAPTER 4. Encryption and Decryption *)

       (* CHAPTER 5. Compression *)
       method compress pdf =
         checkerror_unit (Cpdf.compress pdf)
       method decompress pdf =
         checkerror_unit (Cpdf.decompress pdf)
       method squeezeInMemory pdf pagedata reprocess =
         checkerror_unit (Cpdf.squeezeInMemory pdf pagedata reprocess)

       (* CHAPTER 6. Bookmarks *)
       method getBookmarks pdf =
         get_array
           (fun () -> Cpdf.startGetBookmarkInfo pdf; Cpdf.numberBookmarks ())
           (fun i ->
              object%js
                val level = Cpdf.getBookmarkLevel i
                val page = Cpdf.getBookmarkPage pdf i
                val text = Js.string (Cpdf.getBookmarkText i)
                val open_ = Js.bool (Cpdf.getBookmarkOpenStatus i)
              end)
           Cpdf.endGetBookmarkInfo
       method setBookmarks pdf (bookmarks : bookmark Js.t Js.js_array Js.t) =
         let bookmarks = Js.to_array bookmarks in
           Cpdf.startSetBookmarkInfo (Array.length bookmarks);
           Array.iteri
             (fun i b ->
                Cpdf.setBookmarkLevel i b##.level;
                Cpdf.setBookmarkPage pdf i b##.page;
                Cpdf.setBookmarkOpenStatus i (Js.to_bool b##.open_);
                Cpdf.setBookmarkText i (Js.to_string b##.text))
             bookmarks;
           checkerror_unit (Cpdf.endSetBookmarkInfo pdf)
       method getBookmarksJSON pdf preserve_actions =
         checkerror (data_out (Cpdf.getBookmarksJSON pdf preserve_actions))
       method setBookmarksJSON pdf data =
         checkerror_unit (Cpdf.setBookmarksJSON pdf (data_in data))
       method bookmarksOpenToLevel pdf level =
         checkerror_unit (Cpdf.bookmarksOpenToLevel pdf level)
       method tableOfContents pdf font fontsize title bookmark dotleader =
         checkerror_unit (Cpdf.tableOfContents pdf (Js.to_string font) fontsize (Js.to_string title) bookmark dotleader)

       (* CHAPTER 7. Presentations *)
       method presentation pdf range transition duration horizontal inward direction effect_duration =
         checkerror_unit
           (Cpdf.presentation pdf (Js.to_string range) (Js.to_string transition) duration
              horizontal inward direction effect_duration)

       (* CHAPTER 8. Logos, Watermarks and Stamps *)
       method stampOn stamp_pdf pdf range =
         checkerror_unit (Cpdf.stampOn stamp_pdf pdf (Js.to_string range))
       method stampUnder stamp_pdf pdf range =
         checkerror_unit (Cpdf.stampUnder stamp_pdf pdf (Js.to_string range))
       method stampExtended pdf pdf2 range isover scale_stamp_to_fit anchor p1 p2 relative_to_box =
         checkerror_unit
           (Cpdf.stampExtended pdf pdf2 (Js.to_string range) isover scale_stamp_to_fit
              p1 p2 anchor (Js.to_string relative_to_box))
       method combinePages under over scale_to_fit underneath =
         checkerror (Cpdf.combinePages under over scale_to_fit underneath)
       method addText
         metrics pdf range text anchor p1 p2 linespacing bates bates_pad_to font
         fontsize r g b underneath relative_to_box outline opacity justification
         midline topline rotation url_border filename linewidth
       =
         checkerror_unit
           (Cpdf.addText metrics pdf (Js.to_string range) (Js.to_string text) anchor p1 p2
              linespacing bates bates_pad_to (Js.to_string font) fontsize r g b underneath
              (Js.to_string relative_to_box) outline opacity (justification_of_int justification)
              midline topline rotation url_border (Js.to_string filename) linewidth)
       method addTextSimple pdf range text anchor p1 p2 font fontsize =
         checkerror_unit
           (Cpdf.addText false pdf (Js.to_string range) (Js.to_string text) anchor p1 p2
              1.0 0 0 (Js.to_string font) fontsize 0. 0. 0. false "/MediaBox" false 1.0
              Cpdfutil.LeftJustify false false 0 false "" 0.0)
       method addRectangle pdf range w h anchor p1 p2 r g b outline linewidth opacity relative_to_box underneath =
         checkerror_unit
           (Cpdf.addRectangle pdf (Js.to_string range) w h anchor p1 p2 r g b outline
              linewidth opacity (Js.to_string relative_to_box) underneath)
       method removeText pdf range =
         checkerror_unit (Cpdf.removeText pdf (Js.to_string range))
       method textWidth font text =
         checkerror (Cpdf.textWidth (Js.to_string font) (Js.to_string text))
       method addContent content before pdf range =
         checkerror_unit (Cpdf.addContent (Js.to_string content) before pdf (Js.to_string range))
       method stampAsXObject pdf range stamp_pdf =
         checkerror (Js.string (Cpdf.stampAsXObject pdf (Js.to_string range) stamp_pdf))

       (* CHAPTER 9. Multipage facilities *)
       method padBefore pdf range =
         checkerror_unit (Cpdf.padBefore pdf (Js.to_string range))
       method padAfter pdf range =
         checkerror_unit (Cpdf.padAfter pdf (Js.to_string range))
       method padEvery pdf n =
         checkerror_unit (Cpdf.padEvery pdf n)
       method padMultiple pdf n =
         checkerror_unit (Cpdf.padMultiple pdf n)
       method padMultipleBefore pdf n =
         checkerror_unit (Cpdf.padMultipleBefore pdf n)
       method impose pdf range x y fit columns rtl btt center margin spacing linewidth =
         checkerror_unit (Cpdf.impose pdf (Js.to_string range) x y fit columns rtl btt center margin spacing linewidth)
       method chop pdf range x y columns rtl btt =
         checkerror_unit (Cpdf.chop pdf (Js.to_string range) x y columns rtl btt)
       method chopH pdf range columns y =
         checkerror_unit (Cpdf.chopH pdf (Js.to_string range) columns y)
       method chopV pdf range columns x =
         checkerror_unit (Cpdf.chopV pdf (Js.to_string range) columns x)
       method twoUp pdf range =
         checkerror_unit (Cpdf.twoUp pdf (Js.to_string range))
       method twoUpStack pdf range =
         checkerror_unit (Cpdf.twoUpStack pdf (Js.to_string range))

       (* CHAPTER 10. Annotations *)
       method annotationsJSON pdf range subtypes subtypes_no =
         checkerror (data_out (Cpdf.annotationsJSON pdf (Js.to_string range) (Js.to_string subtypes) (Js.to_string subtypes_no)))
       method removeAnnotations pdf range subtypes subtypes_no =
         checkerror_unit (Cpdf.removeAnnotations pdf (Js.to_string range) (Js.to_string subtypes) (Js.to_string subtypes_no))
       method setAnnotationsJSON pdf data =
         checkerror_unit (Cpdf.setAnnotationsJSON pdf (data_in data))
       method flattenAnnotations pdf range subtypes subtypes_no =
         checkerror_unit (Cpdf.flattenAnnotations pdf (Js.to_string range) (Js.to_string subtypes) (Js.to_string subtypes_no))
       method copyAnnotations pdf_from pdf_to range =
         checkerror_unit (Cpdf.copyAnnotations pdf_from pdf_to (Js.to_string range))
       method addRedactionAnnotation pdf range minx miny maxx maxy overlay_text font fontsize =
         checkerror_unit
           (Cpdf.addRedactionAnnotation pdf (Js.to_string range) minx miny maxx maxy
              (Js.to_string overlay_text) (Js.to_string font) fontsize)
       method addRedactionAnnotationExtended
         pdf range minx miny maxx maxy fill_r fill_g fill_b outline_r outline_g
         outline_b opacity overlay_text text_r text_g text_b justification
         repeat auto_size font fontsize
       =
         checkerror_unit
           (Cpdf.addRedactionAnnotationExtended pdf (Js.to_string range) minx miny maxx maxy
              fill_r fill_g fill_b outline_r outline_g outline_b opacity
              (Js.to_string overlay_text) text_r text_g text_b
              (justification_of_int justification) repeat auto_size
              (Js.to_string font) fontsize)

       (* CHAPTER 11. Document Information and Metadata *)
       method isLinearized filename =
         checkerror_bool (Cpdf.isLinearized (Js.to_string filename))
       method hasObjectStreams pdf =
         checkerror_bool (Cpdf.hasObjectStreams pdf)
       method id1 pdf =
         checkerror (Js.string (Cpdf.id1 pdf))
       method id2 pdf =
         checkerror (Js.string (Cpdf.id2 pdf))
       method hasAcroForm pdf =
         checkerror_bool (Cpdf.hasAcroForm pdf)
       method getSubformats pdf =
         get_array
           (fun () -> Cpdf.startGetSubformats pdf)
           (fun i -> Js.string (Cpdf.getSubformat i))
           Cpdf.endGetSubformats
       method getVersion pdf =
         checkerror (Cpdf.getVersion pdf)
       method getMajorVersion pdf =
         checkerror (Cpdf.getMajorVersion pdf)
       method getTitle pdf =
         checkerror (Js.string (Cpdf.getTitle pdf))
       method getAuthor pdf =
         checkerror (Js.string (Cpdf.getAuthor pdf))
       method getSubject pdf =
         checkerror (Js.string (Cpdf.getSubject pdf))
       method getKeywords pdf =
         checkerror (Js.string (Cpdf.getKeywords pdf))
       method getCreator pdf =
         checkerror (Js.string (Cpdf.getCreator pdf))
       method getProducer pdf =
         checkerror (Js.string (Cpdf.getProducer pdf))
       method getCreationDate pdf =
         checkerror (Js.string (Cpdf.getCreationDate pdf))
       method getModificationDate pdf =
         checkerror (Js.string (Cpdf.getModificationDate pdf))
       method getTitleXMP pdf =
         checkerror (Js.string (Cpdf.getTitleXMP pdf))
       method getAuthorXMP pdf =
         checkerror (Js.string (Cpdf.getAuthorXMP pdf))
       method getSubjectXMP pdf =
         checkerror (Js.string (Cpdf.getSubjectXMP pdf))
       method getKeywordsXMP pdf =
         checkerror (Js.string (Cpdf.getKeywordsXMP pdf))
       method getCreatorXMP pdf =
         checkerror (Js.string (Cpdf.getCreatorXMP pdf))
       method getProducerXMP pdf =
         checkerror (Js.string (Cpdf.getProducerXMP pdf))
       method getCreationDateXMP pdf =
         checkerror (Js.string (Cpdf.getCreationDateXMP pdf))
       method getModificationDateXMP pdf =
         checkerror (Js.string (Cpdf.getModificationDateXMP pdf))
       method setTitle pdf s =
         checkerror_unit (Cpdf.setTitle pdf (Js.to_string s))
       method setAuthor pdf s =
         checkerror_unit (Cpdf.setAuthor pdf (Js.to_string s))
       method setSubject pdf s =
         checkerror_unit (Cpdf.setSubject pdf (Js.to_string s))
       method setKeywords pdf s =
         checkerror_unit (Cpdf.setKeywords pdf (Js.to_string s))
       method setCreator pdf s =
         checkerror_unit (Cpdf.setCreator pdf (Js.to_string s))
       method setProducer pdf s =
         checkerror_unit (Cpdf.setProducer pdf (Js.to_string s))
       method setCreationDate pdf s =
         checkerror_unit (Cpdf.setCreationDate pdf (Js.to_string s))
       method setModificationDate pdf s =
         checkerror_unit (Cpdf.setModificationDate pdf (Js.to_string s))
       method setTitleXMP pdf s =
         checkerror_unit (Cpdf.setTitleXMP pdf (Js.to_string s))
       method setAuthorXMP pdf s =
         checkerror_unit (Cpdf.setAuthorXMP pdf (Js.to_string s))
       method setSubjectXMP pdf s =
         checkerror_unit (Cpdf.setSubjectXMP pdf (Js.to_string s))
       method setKeywordsXMP pdf s =
         checkerror_unit (Cpdf.setKeywordsXMP pdf (Js.to_string s))
       method setCreatorXMP pdf s =
         checkerror_unit (Cpdf.setCreatorXMP pdf (Js.to_string s))
       method setProducerXMP pdf s =
         checkerror_unit (Cpdf.setProducerXMP pdf (Js.to_string s))
       method setCreationDateXMP pdf s =
         checkerror_unit (Cpdf.setCreationDateXMP pdf (Js.to_string s))
       method setModificationDateXMP pdf s =
         checkerror_unit (Cpdf.setModificationDateXMP pdf (Js.to_string s))
       method getDateComponents s =
         let t = Cpdf.getDateComponents (Js.to_string s) in
           checkerror (Js.array [|t.year; t.month; t.day; t.hour; t.minute; t.second; t.hour_offset; t.minute_offset|])
       method dateStringOfComponents y m d h min sec hour_offset minute_offset =
         checkerror (Js.string (Cpdf.dateStringOfComponents y m d h min sec hour_offset minute_offset))
       method getPageRotation pdf page =
         checkerror (Cpdf.getPageRotation pdf page)
       method numAnnots pdf page =
         checkerror (Cpdf.numAnnots pdf page)
       method hasBox pdf page box =
         checkerror_bool (Cpdf.hasBox pdf page (Js.to_string box))
       method getMediaBox pdf pagenumber =
         checkerror (Js.array (let (a, b, c, d) = Cpdf.getMediaBox pdf pagenumber in [|a; b; c; d|]))
       method getCropBox pdf pagenumber =
         checkerror (Js.array (let (a, b, c, d) = Cpdf.getCropBox pdf pagenumber in [|a; b; c; d|]))
       method getTrimBox pdf pagenumber =
         checkerror (Js.array (let (a, b, c, d) = Cpdf.getTrimBox pdf pagenumber in [|a; b; c; d|]))
       method getArtBox pdf pagenumber =
         checkerror (Js.array (let (a, b, c, d) = Cpdf.getArtBox pdf pagenumber in [|a; b; c; d|]))
       method getBleedBox pdf pagenumber =
         checkerror (Js.array (let (a, b, c, d) = Cpdf.getBleedBox pdf pagenumber in [|a; b; c; d|]))
       method setMediabox pdf range minx maxx miny maxy =
         checkerror_unit (Cpdf.setMediabox pdf (Js.to_string range) minx maxx miny maxy)
       method setCropBox pdf range minx maxx miny maxy =
         checkerror_unit (Cpdf.setCropBox pdf (Js.to_string range) minx maxx miny maxy)
       method setTrimBox pdf range minx maxx miny maxy =
         checkerror_unit (Cpdf.setTrimBox pdf (Js.to_string range) minx maxx miny maxy)
       method setArtBox pdf range minx maxx miny maxy =
         checkerror_unit (Cpdf.setArtBox pdf (Js.to_string range) minx maxx miny maxy)
       method setBleedBox pdf range minx maxx miny maxy =
         checkerror_unit (Cpdf.setBleedBox pdf (Js.to_string range) minx maxx miny maxy)
       method pageInfoJSON pdf =
         checkerror (data_out (Cpdf.pageInfoJSON pdf))
       method markTrapped pdf =
         checkerror_unit (Cpdf.markTrapped pdf)
       method markUntrapped pdf =
         checkerror_unit (Cpdf.markUntrapped pdf)
       method markTrappedXMP pdf =
         checkerror_unit (Cpdf.markTrappedXMP pdf)
       method markUntrappedXMP pdf =
         checkerror_unit (Cpdf.markUntrappedXMP pdf)
       method setPageLayout pdf layout =
         checkerror_unit (Cpdf.setPageLayout pdf layout)
       method getPageLayout pdf =
         checkerror (Cpdf.getPageLayout pdf)
       method setPageMode pdf mode =
         checkerror_unit (Cpdf.setPageMode pdf mode)
       method getPageMode pdf =
         checkerror (Cpdf.getPageMode pdf)
       method hideToolbar pdf flag =
         checkerror_unit (Cpdf.hideToolbar pdf flag)
       method getHideToolbar pdf =
         checkerror_bool (Cpdf.getHideToolbar pdf)
       method hideMenubar pdf flag =
         checkerror_unit (Cpdf.hideMenubar pdf flag)
       method getHideMenubar pdf =
         checkerror_bool (Cpdf.getHideMenubar pdf)
       method hideWindowUi pdf flag =
         checkerror_unit (Cpdf.hideWindowUi pdf flag)
       method getHideWindowUi pdf =
         checkerror_bool (Cpdf.getHideWindowUi pdf)
       method fitWindow pdf flag =
         checkerror_unit (Cpdf.fitWindow pdf flag)
       method getFitWindow pdf =
         checkerror_bool (Cpdf.getFitWindow pdf)
       method centerWindow pdf flag =
         checkerror_unit (Cpdf.centerWindow pdf flag)
       method getCenterWindow pdf =
         checkerror_bool (Cpdf.getCenterWindow pdf)
       method displayDocTitle pdf flag =
         checkerror_unit (Cpdf.displayDocTitle pdf flag)
       method getDisplayDocTitle pdf =
         checkerror_bool (Cpdf.getDisplayDocTitle pdf)
       method nonFullScreenPageMode pdf mode =
         checkerror_unit (Cpdf.nonFullScreenPageMode pdf mode)
       method getNonFullScreenPageMode pdf =
         checkerror (Cpdf.getNonFullScreenPageMode pdf)
       method openAtPage pdf fit pagenumber =
         checkerror_unit (Cpdf.openAtPage pdf fit pagenumber)
       method openAtPageCustom pdf s =
         checkerror_unit (Cpdf.openAtPageCustom pdf (Js.to_string s))
       method setMetadataFromFile pdf filename =
         checkerror_unit (Cpdf.setMetadataFromFile pdf (Js.to_string filename))
       method setMetadataFromByteArray pdf data =
         checkerror_unit (Cpdf.setMetadataFromByteArray pdf (data_in data))
       method getMetadata pdf =
         checkerror (data_out (Cpdf.getMetadata pdf))
       method removeMetadata pdf =
         checkerror_unit (Cpdf.removeMetadata pdf)
       method createMetadata pdf =
         checkerror_unit (Cpdf.createMetadata pdf)
       method setMetadataDate pdf date =
         checkerror_unit (Cpdf.setMetadataDate pdf (Js.to_string date))
       method addPageLabels pdf style prefix offset range progress =
         checkerror_unit (Cpdf.addPageLabels pdf style (Js.to_string prefix) offset (Js.to_string range) progress)
       method removePageLabels pdf =
         checkerror_unit (Cpdf.removePageLabels pdf)
       method getPageLabelStringForPage pdf pagenumber =
         checkerror (Js.string (Cpdf.getPageLabelStringForPage pdf pagenumber))
       method getPageLabels pdf =
         (* NB getPageLabelOffset gives the start page, and getPageLabelRange
            the start value. *)
         get_array
           (fun () -> Cpdf.startGetPageLabels pdf)
           (fun i ->
              object%js
                val style = Cpdf.getPageLabelStyle i
                val prefix = Js.string (Cpdf.getPageLabelPrefix i)
                val startpage = Cpdf.getPageLabelOffset i
                val startvalue = Cpdf.getPageLabelRange i
              end)
           Cpdf.endGetPageLabels
       method compositionJSON filesize pdf =
         checkerror (data_out (Cpdf.compositionJSON filesize pdf))
       method setLanguage pdf language =
         checkerror_unit (Cpdf.setLanguage pdf (Js.to_string language))
       method getLanguage pdf =
         checkerror (Js.string (Cpdf.getLanguage pdf))
       method removeAllMetadata pdf =
         checkerror_unit (Cpdf.removeAllMetadata pdf)
       method extractAllMetadata pdf directory =
         checkerror_unit (Cpdf.extractAllMetadata pdf (Js.to_string directory))
       method getPageLabelsJSON pdf =
         checkerror (data_out (Cpdf.getPageLabelsJSON pdf))
       method addPageLabelsJSON pdf data =
         checkerror_unit (Cpdf.addPageLabelsJSON pdf (data_in data))
       method signatureInfoJSON pdf =
         checkerror (data_out (Cpdf.signatureInfoJSON pdf))

       (* CHAPTER 12. File Attachments *)
       method attachFile filename pdf =
         checkerror_unit (Cpdf.attachFile (Js.to_string filename) pdf)
       method attachFileToPage filename pdf pagenumber =
         checkerror_unit (Cpdf.attachFileToPage (Js.to_string filename) pdf pagenumber)
       method attachFileFromMemory data filename pdf =
         checkerror_unit (Cpdf.attachFileFromMemory (data_in data) (Js.to_string filename) pdf)
       method attachFileToPageFromMemory data filename pdf pagenumber =
         checkerror_unit (Cpdf.attachFileToPageFromMemory (data_in data) (Js.to_string filename) pdf pagenumber)
       method removeAttachedFiles pdf =
         checkerror_unit (Cpdf.removeAttachedFiles pdf)
       method getAttachments pdf =
         get_array
           (fun () -> Cpdf.startGetAttachments pdf; Cpdf.numberGetAttachments ())
           (fun i ->
              object%js
                val name = Js.string (Cpdf.getAttachmentName i)
                val page = Cpdf.getAttachmentPage i
                val description = Js.string (Cpdf.getAttachmentDescription i)
                val relationship = Js.string (Cpdf.getAttachmentRelationship i)
                val data = data_out (Cpdf.getAttachmentData i)
              end)
           Cpdf.endGetAttachments
       method attachFileExtended filename pdf pagenumber relationship description =
         checkerror_unit
           (Cpdf.attachFileExtended (Js.to_string filename) pdf pagenumber
              (Js.to_string relationship) (Js.to_string description))
       method attachmentsJSON pdf include_data =
         checkerror (data_out (Cpdf.attachmentsJSON pdf include_data))
       method addAttachmentsJSON pdf data =
         checkerror_unit (Cpdf.addAttachmentsJSON pdf (data_in data))

       (* CHAPTER 13. Images *)
       method getImages pdf inline =
         get_array
           (fun () -> Cpdf.startGetImages pdf inline)
           (fun i ->
              object%js
                val objnum = Cpdf.getImageObjNum i
                val pages = Js.string (Cpdf.getImagePages i)
                val name = Js.string (Cpdf.getImageName i)
                val width = Cpdf.getImageWidth i
                val height = Cpdf.getImageHeight i
                val size = Cpdf.getImageSize i
                val bpc = Cpdf.getImageBPC i
                val colspace = Js.string (Cpdf.getImageColSpace i)
                val filter = Js.string (Cpdf.getImageFilter i)
              end)
           Cpdf.endGetImages
       method getImageResolution pdf min_required_resolution inline =
         get_array
           (fun () -> Cpdf.startGetImageResolution pdf min_required_resolution inline)
           (fun i ->
              object%js
                val page = Cpdf.getImageResolutionPageNumber i
                val name = Js.string (Cpdf.getImageResolutionImageName i)
                val xpixels = Cpdf.getImageResolutionXPixels i
                val ypixels = Cpdf.getImageResolutionYPixels i
                val xres = Cpdf.getImageResolutionXRes i
                val yres = Cpdf.getImageResolutionYRes i
                val objnum = Cpdf.getImageResolutionObjNum i
              end)
           Cpdf.endGetImageResolution
       method imageResolutionJSON pdf min_required_resolution inline =
         checkerror (data_out (Cpdf.imageResolutionJSON pdf min_required_resolution inline))
       method imagesJSON pdf inline =
         checkerror (data_out (Cpdf.imagesJSON pdf inline))
       method extractImages pdf range output_spec merge_masks inline raw =
         checkerror_unit (Cpdf.extractImages pdf (Js.to_string range) (Js.to_string output_spec) merge_masks inline raw)
       method extractSingleImage pdf objnum filename merge_masks raw =
         checkerror_unit (Cpdf.extractSingleImage pdf objnum (Js.to_string filename) merge_masks raw)
       method processImages
         pdf range jpeg_quality jpeg_quality_lossless jpeg2000_quality_lossless
         onebppmethod dpi_threshold resample_factor jpeg_to_jpeg_scale
         jpeg_to_jpeg_dpi force
       =
         checkerror_unit
           (Cpdf.processImages pdf (Js.to_string range) jpeg_quality jpeg_quality_lossless
              jpeg2000_quality_lossless (Js.to_string onebppmethod) dpi_threshold
              resample_factor jpeg_to_jpeg_scale jpeg_to_jpeg_dpi force)
       method rasterize pdf range device resolution annots antialias downsample jpeg_quality remake =
         checkerror_unit
           (Cpdf.rasterize pdf (Js.to_string range) (Js.to_string device) resolution
              annots antialias downsample jpeg_quality remake)
       method outputImages pdf range output_spec device resolution box annots antialias downsample jpeg_quality =
         checkerror_unit
           (Cpdf.outputImages pdf (Js.to_string range) (Js.to_string output_spec)
              (Js.to_string device) resolution (Js.to_string box) annots antialias
              downsample jpeg_quality)

       (* CHAPTER 14. Fonts *)
       method getFonts pdf =
         get_array
           (fun () -> Cpdf.startGetFontInfo pdf; Cpdf.numberFonts ())
           (fun i ->
              object%js
                val page = Cpdf.getFontPage i
                val name = Js.string (Cpdf.getFontName i)
                val type_ = Js.string (Cpdf.getFontType i)
                val encoding = Js.string (Cpdf.getFontEncoding i)
              end)
           Cpdf.endGetFontInfo
       method fontsJSON pdf =
         checkerror (data_out (Cpdf.fontsJSON pdf))
       method removeFonts pdf =
         checkerror_unit (Cpdf.removeFonts pdf)
       method copyFont docfrom docto range pagenumber fontname =
         checkerror_unit (Cpdf.copyFont docfrom docto (Js.to_string range) pagenumber (Js.to_string fontname))
       method getMissingFonts pdf range =
         get_array
           (fun () -> Cpdf.startGetMissingFonts pdf (Js.to_string range))
           (fun i ->
              object%js
                val page = Cpdf.getMissingFontPage i
                val name = Js.string (Cpdf.getMissingFontName i)
                val type_ = Js.string (Cpdf.getMissingFontType i)
                val basefont = Js.string (Cpdf.getMissingFontBaseFont i)
                val encoding = Js.string (Cpdf.getMissingFontEncoding i)
              end)
           Cpdf.endGetMissingFonts
       method embedMissingFonts infile outfile =
         checkerror_unit (Cpdf.embedMissingFonts (Js.to_string infile) (Js.to_string outfile))
       method extractFontFile pdf pagenumber fontname =
         checkerror (data_out (Cpdf.extractFontFile pdf pagenumber (Js.to_string fontname)))
       method getFontTable pdf pagenumber fontname =
         get_array
           (fun () -> Cpdf.startGetFontTable pdf pagenumber (Js.to_string fontname))
           (fun i ->
              object%js
                val code = Cpdf.getFontTableCode i
                val unicode = Js.string (Cpdf.getFontTableUnicode i)
                val utf8 = Js.string (Cpdf.getFontTableUTF8 i)
                val unicodename = Js.string (Cpdf.getFontTableUnicodeName i)
                val glyphname = Js.string (Cpdf.getFontTableGlyphName i)
              end)
           Cpdf.endGetFontTable

       (* CHAPTER 15. PDF and JSON *)
       method outputJSON filename parse_content no_stream_data decompress_streams pdf =
         checkerror_unit (Cpdf.outputJSON (Js.to_string filename) parse_content no_stream_data decompress_streams pdf)
       method outputJSONMemory parse_content no_stream_data decompress_streams pdf =
         checkerror (data_out (Cpdf.outputJSONMemory parse_content no_stream_data decompress_streams pdf))
       method fromJSON filename =
         checkerror (Cpdf.fromJSON (Js.to_string filename))
       method fromJSONMemory data =
         checkerror (Cpdf.fromJSONMemory (data_in data))
       method pageContentJSON pdf range graphics text images =
         checkerror (data_out (Cpdf.pageContentJSON pdf (Js.to_string range) graphics text images))

       (* CHAPTER 16. Optional Content Groups *)
       method getOCGList pdf =
         get_array
           (fun () -> Cpdf.startGetOCGList pdf)
           (fun i -> Js.string (Cpdf.ocgListEntry i))
           Cpdf.endGetOCGList
       method ocgRename pdf name_from name_to =
         checkerror_unit (Cpdf.ocgRename pdf (Js.to_string name_from) (Js.to_string name_to))
       method ocgOrderAll pdf =
         checkerror_unit (Cpdf.ocgOrderAll pdf)
       method ocgRemove pdf =
         checkerror_unit (Cpdf.ocgRemove pdf)
       method ocgReplace pdf filename =
         checkerror_unit (Cpdf.ocgReplace pdf (Js.to_string filename))
       method ocgCoalesce pdf =
         checkerror_unit (Cpdf.ocgCoalesce pdf)

       (* CHAPTER 17. Creating New PDFs *)
       method blankDocument w h pages =
         checkerror (Cpdf.blankDocument w h pages)
       method blankDocumentPaper papersize pages =
         checkerror (Cpdf.blankDocumentPaper papersize pages)
       method textToPDF w h font fontsize r g b margin filename =
         checkerror (Cpdf.textToPDF w h (Js.to_string font) fontsize r g b margin (Js.to_string filename))
       method textToPDFMemory w h font fontsize r g b margin data =
         checkerror (Cpdf.textToPDFMemory w h (Js.to_string font) fontsize r g b margin (data_in data))
       method textToPDFPaper papersize font fontsize r g b margin filename =
         checkerror (Cpdf.textToPDFPaper papersize (Js.to_string font) fontsize r g b margin (Js.to_string filename))
       method textToPDFPaperMemory papersize font fontsize r g b margin data =
         checkerror (Cpdf.textToPDFPaperMemory papersize (Js.to_string font) fontsize r g b margin (data_in data))
       method fromPNG filename =
         checkerror (Cpdf.fromPNG (Js.to_string filename))
       method fromPNGMemory d =
         checkerror (Cpdf.fromPNGMemory (data_in d))
       method fromJPEG filename =
         checkerror (Cpdf.fromJPEG (Js.to_string filename))
       method fromJPEGMemory d =
         checkerror (Cpdf.fromJPEGMemory (data_in d))
       method fromJPEG2000 filename =
         checkerror (Cpdf.fromJPEG2000 (Js.to_string filename))
       method fromJPEG2000Memory d =
         checkerror (Cpdf.fromJPEG2000Memory (data_in d))
       method fromJBIG2 filename globalfilename =
         checkerror (Cpdf.fromJBIG2 (Js.to_string filename) (Js.to_string globalfilename))
       method fromJBIG2Memory d globaldata =
         checkerror (Cpdf.fromJBIG2Memory (data_in d) (opt_data_in globaldata))
       method blankDocumentPDFUA subformat title papersize pages =
         checkerror (Cpdf.blankDocumentPDFUA subformat (Js.to_string title) papersize pages)
       method portfolio pdf filenames relationships descriptions =
         let filenames = strings_in filenames in
         let n = Array.length filenames in
           checkerror_unit
             (Cpdf.portfolio pdf filenames (opt_strings_in n relationships) (opt_strings_in n descriptions))

       (* CHAPTER 18. Drawing on PDFs *)
       method drawBegin =
         checkerror_unit (Cpdf.drawBegin ())
       method drawEnd pdf range =
         checkerror_unit (Cpdf.drawEnd pdf (Js.to_string range))
       method drawEndExtended pdf range struct_tree underneath bates bates_pad_to filename =
         checkerror_unit
           (Cpdf.drawEndExtended pdf (Js.to_string range) struct_tree underneath
              bates bates_pad_to (Js.to_string filename))
       method drawRect a b c d =
         checkerror_unit (Cpdf.drawRect a b c d)
       method drawTo a b =
         checkerror_unit (Cpdf.drawTo a b)
       method drawLine a b =
         checkerror_unit (Cpdf.drawLine a b)
       method drawBez a b c d e f =
         checkerror_unit (Cpdf.drawBez a b c d e f)
       method drawBez23 a b c d =
         checkerror_unit (Cpdf.drawBez23 a b c d)
       method drawBez13 a b c d =
         checkerror_unit (Cpdf.drawBez13 a b c d)
       method drawCircle a b c =
         checkerror_unit (Cpdf.drawCircle a b c)
       method drawStroke =
         checkerror_unit (Cpdf.drawStroke ())
       method drawFill =
         checkerror_unit (Cpdf.drawFill ())
       method drawFillEo =
         checkerror_unit (Cpdf.drawFillEo ())
       method drawStrokeFill =
         checkerror_unit (Cpdf.drawStrokeFill ())
       method drawStrokeFillEo =
         checkerror_unit (Cpdf.drawStrokeFillEo ())
       method drawClose =
         checkerror_unit (Cpdf.drawClose ())
       method drawClip =
         checkerror_unit (Cpdf.drawClip ())
       method drawClipEo =
         checkerror_unit (Cpdf.drawClipEo ())
       method drawStrokeColGrey a =
         checkerror_unit (Cpdf.drawStrokeColGrey a)
       method drawStrokeColRGB a b c =
         checkerror_unit (Cpdf.drawStrokeColRGB a b c)
       method drawStrokeColCYMK a b c d =
         checkerror_unit (Cpdf.drawStrokeColCYMK a b c d)
       method drawFillColGrey a =
         checkerror_unit (Cpdf.drawFillColGrey a)
       method drawFillColRGB a b c =
         checkerror_unit (Cpdf.drawFillColRGB a b c)
       method drawFillColCYMK a b c d =
         checkerror_unit (Cpdf.drawFillColCYMK a b c d)
       method drawThick a =
         checkerror_unit (Cpdf.drawThick a)
       method drawCap a =
         checkerror_unit (Cpdf.drawCap a)
       method drawJoin a =
         checkerror_unit (Cpdf.drawJoin a)
       method drawMiter a =
         checkerror_unit (Cpdf.drawMiter a)
       method drawDash a =
         checkerror_unit (Cpdf.drawDash (Js.to_string a))
       method drawPush =
         checkerror_unit (Cpdf.drawPush ())
       method drawPop =
         checkerror_unit (Cpdf.drawPop ())
       method drawMatrix a b c d e f =
         checkerror_unit (Cpdf.drawMatrix a b c d e f)
       method drawMTrans a b =
         checkerror_unit (Cpdf.drawMTrans a b)
       method drawMRot a b c =
         checkerror_unit (Cpdf.drawMRot a b c)
       method drawMScale a b c d =
         checkerror_unit (Cpdf.drawMScale a b c d)
       method drawMShearX a b c =
         checkerror_unit (Cpdf.drawMShearX a b c)
       method drawMShearY a b c =
         checkerror_unit (Cpdf.drawMShearY a b c)
       method drawXObjBBox a b c d =
         checkerror_unit (Cpdf.drawXObjBBox a b c d)
       method drawXObj a =
         checkerror_unit (Cpdf.drawXObj (Js.to_string a))
       method drawEndXObj =
         checkerror_unit (Cpdf.drawEndXObj ())
       method drawUse a =
         checkerror_unit (Cpdf.drawUse (Js.to_string a))
       method drawJPEG a b =
         checkerror_unit (Cpdf.drawJPEG (Js.to_string a) (Js.to_string b))
       method drawJPEGMemory a b =
         checkerror_unit (Cpdf.drawJPEGMemory (Js.to_string a) (data_in b))
       method drawJPEG2000 a b =
         checkerror_unit (Cpdf.drawJPEG2000 (Js.to_string a) (Js.to_string b))
       method drawJPEG2000Memory a b =
         checkerror_unit (Cpdf.drawJPEG2000Memory (Js.to_string a) (data_in b))
       method drawPNG a b =
         checkerror_unit (Cpdf.drawPNG (Js.to_string a) (Js.to_string b))
       method drawPNGMemory a b =
         checkerror_unit (Cpdf.drawPNGMemory (Js.to_string a) (data_in b))
       method drawImage a =
         checkerror_unit (Cpdf.drawImage (Js.to_string a))
       method drawFillOpacity a =
         checkerror_unit (Cpdf.drawFillOpacity a)
       method drawStrokeOpacity a =
         checkerror_unit (Cpdf.drawStrokeOpacity a)
       method drawBT =
         checkerror_unit (Cpdf.drawBT ())
       method drawET =
         checkerror_unit (Cpdf.drawET ())
       method drawFont a =
         checkerror_unit (Cpdf.drawFont (Js.to_string a))
       method drawFontSize a =
         checkerror_unit (Cpdf.drawFontSize a)
       method drawText a =
         checkerror_unit (Cpdf.drawText (Js.to_string a))
       method drawSText a =
         checkerror_unit (Cpdf.drawSText (Js.to_string a))
       method drawLeading a =
         checkerror_unit (Cpdf.drawLeading a)
       method drawCharSpace a =
         checkerror_unit (Cpdf.drawCharSpace a)
       method drawWordSpace a =
         checkerror_unit (Cpdf.drawWordSpace a)
       method drawTextScale a =
         checkerror_unit (Cpdf.drawTextScale a)
       method drawRenderMode a =
         checkerror_unit (Cpdf.drawRenderMode a)
       method drawRise a =
         checkerror_unit (Cpdf.drawRise a)
       method drawNL =
         checkerror_unit (Cpdf.drawNL ())
       method drawNewPage =
         checkerror_unit (Cpdf.drawNewPage ())
       method drawPara justification width text =
         checkerror_unit (Cpdf.drawPara (justification_of_int justification) width (Js.to_string text))
       method drawParas indent justification width text =
         checkerror_unit (Cpdf.drawParas indent (justification_of_int justification) width (Js.to_string text))
       method drawTag tag =
         checkerror_unit (Cpdf.drawTag (Js.to_string tag))
       method drawEndTag =
         checkerror_unit (Cpdf.drawEndTag ())
       method drawSTag tag =
         checkerror_unit (Cpdf.drawSTag (Js.to_string tag))
       method drawEndSTag =
         checkerror_unit (Cpdf.drawEndSTag ())
       method drawAutoTags b =
         checkerror_unit (Cpdf.drawAutoTags b)
       method drawArtifact =
         checkerror_unit (Cpdf.drawArtifact ())
       method drawEndArtifact =
         checkerror_unit (Cpdf.drawEndArtifact ())
       method drawAutoArtifacts b =
         checkerror_unit (Cpdf.drawAutoArtifacts b)
       method drawEltInfo key json =
         checkerror_unit (Cpdf.drawEltInfo (Js.to_string key) (Js.to_string json))
       method drawEndEltInfo key =
         checkerror_unit (Cpdf.drawEndEltInfo (Js.to_string key))
       method drawNamespace namespace =
         checkerror_unit (Cpdf.drawNamespace (Js.to_string namespace))
       method drawRoleMap rolemap =
         checkerror_unit (Cpdf.drawRoleMap (Js.to_string rolemap))

       (* CHAPTER 19. Miscellaneous *)
       method draft pdf range boxes =
         checkerror_unit (Cpdf.draft pdf (Js.to_string range) boxes)
       method removeAllText pdf range only_invisible =
         checkerror_unit (Cpdf.removeAllText pdf (Js.to_string range) only_invisible)
       method blackText pdf range =
         checkerror_unit (Cpdf.blackText pdf (Js.to_string range))
       method blackLines pdf range =
         checkerror_unit (Cpdf.blackLines pdf (Js.to_string range))
       method blackFills pdf range =
         checkerror_unit (Cpdf.blackFills pdf (Js.to_string range))
       method revealText pdf range =
         checkerror_unit (Cpdf.revealText pdf (Js.to_string range))
       method getSpotColours pdf =
         get_array
           (fun () -> Cpdf.startGetSpotColours pdf)
           (fun i -> Js.string (Cpdf.getSpotColour i))
           Cpdf.endGetSpotColours
       method thinLines pdf range min_thickness =
         checkerror_unit (Cpdf.thinLines pdf (Js.to_string range) min_thickness)
       method copyId pdf_from pdf_to =
         checkerror_unit (Cpdf.copyId pdf_from pdf_to)
       method removeId pdf =
         checkerror_unit (Cpdf.removeId pdf)
       method setVersion pdf version =
         checkerror_unit (Cpdf.setVersion pdf version)
       method setFullVersion pdf major minor =
         checkerror_unit (Cpdf.setFullVersion pdf major minor)
       method removeDictEntry pdf key =
         checkerror_unit (Cpdf.removeDictEntry pdf (Js.to_string key))
       method removeDictEntrySearch pdf key searchterm =
         checkerror_unit (Cpdf.removeDictEntrySearch pdf (Js.to_string key) (Js.to_string searchterm))
       method replaceDictEntry pdf key newval =
         checkerror_unit (Cpdf.replaceDictEntry pdf (Js.to_string key) (Js.to_string newval))
       method replaceDictEntrySearch pdf key newval searchterm =
         checkerror_unit (Cpdf.replaceDictEntrySearch pdf (Js.to_string key) (Js.to_string newval) (Js.to_string searchterm))
       method getDictEntries pdf key =
         checkerror (data_out (Cpdf.getDictEntries pdf (Js.to_string key)))
       method removeClipping pdf range =
         checkerror_unit (Cpdf.removeClipping pdf (Js.to_string range))
       method joinContentStreams pdf range =
         checkerror_unit (Cpdf.joinContentStreams pdf (Js.to_string range))
       method checkTransparency pdf range =
         checkerror (Js.array (Cpdf.checkTransparency pdf (Js.to_string range)))
       method removeJavaScript pdf =
         checkerror_unit (Cpdf.removeJavaScript pdf)
       method removeArticleThreads pdf =
         checkerror_unit (Cpdf.removeArticleThreads pdf)
       method removePagePiece pdf =
         checkerror_unit (Cpdf.removePagePiece pdf)
       method removeSearchIndex pdf =
         checkerror_unit (Cpdf.removeSearchIndex pdf)
       method removeOutputIntents pdf =
         checkerror_unit (Cpdf.removeOutputIntents pdf)
       method removeWebCapture pdf =
         checkerror_unit (Cpdf.removeWebCapture pdf)
       method removeProcsets pdf =
         checkerror_unit (Cpdf.removeProcsets pdf)
       method removeAcroForm pdf =
         checkerror_unit (Cpdf.removeAcroForm pdf)
       method removeThumbnails pdf =
         checkerror_unit (Cpdf.removeThumbnails pdf)
       method removePageComments pdf =
         checkerror_unit (Cpdf.removePageComments pdf)
       method containsJavaScript pdf =
         checkerror_bool (Cpdf.containsJavaScript pdf)
       method sanitize pdf =
         checkerror_unit (Cpdf.sanitize pdf)
       method removeMarkedContent pdf range =
         checkerror_unit (Cpdf.removeMarkedContent pdf (Js.to_string range))
       method getObjJSON pdf objspec =
         checkerror (data_out (Cpdf.getObjJSON pdf (Js.to_string objspec)))
       method replaceObj pdf chain json =
         checkerror_unit (Cpdf.replaceObj pdf (Js.to_string chain) (Js.to_string json))
       method removeObj pdf objnum =
         checkerror_unit (Cpdf.removeObj pdf (Js.to_string objnum))
       method extractStream pdf objspec decompress =
         checkerror (data_out (Cpdf.extractStream pdf (Js.to_string objspec) decompress))
       method replaceStream pdf objspec filename =
         checkerror_unit (Cpdf.replaceStream pdf (Js.to_string objspec) (Js.to_string filename))

       (* CHAPTER 20. Accessibility (PDF/UA) *)
       method verifyJSON pdf test =
         checkerror (data_out (Cpdf.verifyJSON pdf (Js.to_string test)))
       method markAs pdf subformat =
         checkerror_unit (Cpdf.markAs pdf subformat)
       method removeMark pdf =
         checkerror_unit (Cpdf.removeMark pdf)
       method extractStructTree pdf =
         checkerror (data_out (Cpdf.extractStructTree pdf))
       method replaceStructTree pdf data =
         checkerror_unit (Cpdf.replaceStructTree pdf (data_in data))
       method removeStructTree pdf =
         checkerror_unit (Cpdf.removeStructTree pdf)
       method markAsArtifact pdf =
         checkerror_unit (Cpdf.markAsArtifact pdf)

       (* CHAPTER 21. Redaction *)
       method redactReset =
         checkerror_unit (Cpdf.redactReset ())
       method redactSetSpecs text images inline_images vectors annotations =
         checkerror_unit
           (Cpdf.redactSetSpecs (Js.to_string text) (Js.to_string images)
              (Js.to_string inline_images) (Js.to_string vectors) (Js.to_string annotations))
       method redactSetLinkSpecs bookmarks links structure =
         checkerror_unit
           (Cpdf.redactSetLinkSpecs (Js.to_string bookmarks) (Js.to_string links) (Js.to_string structure))
       method redactPreset presets =
         checkerror_unit (Cpdf.redactPreset (Js.to_string presets))
       method redactSetAppearance show r g b outline opacity linewidth underneath =
         checkerror_unit (Cpdf.redactSetAppearance show r g b outline opacity linewidth underneath)
       method redactSetInvert b =
         checkerror_unit (Cpdf.redactSetInvert b)
       method redactSetApplyAppearance b =
         checkerror_unit (Cpdf.redactSetApplyAppearance b)
       method redactSetSanitize b =
         checkerror_unit (Cpdf.redactSetSanitize b)
       method redactPages pdf range =
         checkerror_unit (Cpdf.redactPages pdf (Js.to_string range))
       method redactShape pdf range rectangles =
         checkerror_unit (Cpdf.redactShape pdf (Js.to_string range) (Js.to_string rectangles))
       method redactApply pdf range =
         checkerror_unit (Cpdf.redactApply pdf (Js.to_string range))
       method redactApplyType pdf range subtype =
         checkerror_unit (Cpdf.redactApplyType pdf (Js.to_string range) (Js.to_string subtype))
       method showBoundingBoxes pdf range =
         checkerror_unit (Cpdf.showBoundingBoxes pdf (Js.to_string range))
    end)
