//Provides: camlpdf_caml_zlib_decompress
//Requires: caml_uint8_array_of_string
//Requires: caml_string_of_uint8_array
function camlpdf_caml_zlib_decompress(s)
{
  var buf = Buffer.from(caml_uint8_array_of_string(s)); // browserify-zlib can't cope with just uint8array
  var output = cpdf_zlib.inflateSync(buf);
  return caml_string_of_uint8_array(new Uint8Array(output));
}

//Provides: camlpdf_caml_zlib_compress
//Requires: caml_uint8_array_of_string
//Requires: caml_string_of_uint8_array
function camlpdf_caml_zlib_compress(s)
{
  var buf = Buffer.from(caml_uint8_array_of_string(s)); // browserify-zlib can't cope with just uint8array
  var output = cpdf_zlib.deflateSync(buf);
  return caml_string_of_uint8_array(new Uint8Array(output));
}

// The streaming zlib interface (Pdfflate) is not used for ordinary flate
// encoding/decoding in JavaScript (see the two functions above), but camlpdf
// creates shared streams at start-up, so init, reset and end must be harmless.

//Provides: camlpdf_camlzip_deflateInit
function camlpdf_camlzip_deflateInit(level, header)
{
  return 0;
}

//Provides: camlpdf_camlzip_deflateReset
function camlpdf_camlzip_deflateReset(s)
{
  return 0;
}

//Provides: camlpdf_camlzip_deflateEnd
function camlpdf_camlzip_deflateEnd(s)
{
  return 0;
}

//Provides: camlpdf_camlzip_inflateInit
function camlpdf_camlzip_inflateInit(header)
{
  return 0;
}

//Provides: camlpdf_camlzip_inflateReset
function camlpdf_camlzip_inflateReset(s)
{
  return 0;
}

//Provides: camlpdf_camlzip_inflateEnd
function camlpdf_camlzip_inflateEnd(s)
{
  return 0;
}

//Provides: camlpdf_camlzip_deflate_bytecode
//Requires: caml_failwith
function camlpdf_camlzip_deflate_bytecode(a, b, c, d, e, f, g, h)
{
  caml_failwith("Cpdf.js does not currently support streaming zlib compression. Contact the author if this is a problem.");
}

//Provides: camlpdf_camlzip_inflate_bytecode
//Requires: caml_failwith
function camlpdf_camlzip_inflate_bytecode(a, b, c, d, e, f, g, h)
{
  caml_failwith("Cpdf.js does not currently support inline images compressed with zlib. Contact the author if this is a problem.");
}
