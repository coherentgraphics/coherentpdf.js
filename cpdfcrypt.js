//Provides: camlpdf_caml_aes_cook_encrypt_key
//Requires: camlpdf_caml_aes_cook_decrypt_key
function camlpdf_caml_aes_cook_encrypt_key(s)
{
  return camlpdf_caml_aes_cook_decrypt_key(s);
}

//The aes cipher. We set it up in camlpdf_caml_aes_cook_decrypt_key, but store
//it here. The "cooked key" handed back to OCaml is junk and will be ignored
//when sent to camlpdf_caml_aes_decrypt.
var cpdf_aes;

//Provides: camlpdf_caml_aes_cook_decrypt_key
//Requires: caml_uint8_array_of_string
//Requires: caml_string_of_uint8_array
function camlpdf_caml_aes_cook_decrypt_key(s)
{
  var s2 = caml_uint8_array_of_string(s);
  var key = cpdf_sjcl.codec.bytes.toBits(Array.from(s2));
  cpdf_aes = new cpdf_sjcl.cipher.aes(key);
  return caml_string_of_uint8_array(s2);
}

//Provides: camlpdf_caml_aes_block
//Requires: caml_bytes_unsafe_get
//Requires: caml_bytes_unsafe_set
//Process one 16-byte AES block from src at src_ofs into dst at dst_ofs.
function camlpdf_caml_aes_block(encrypt, src, src_ofs, dst, dst_ofs)
{
  var srcbytes = new Array(16);
  for (var i = 0; i < 16; i++) srcbytes[i] = caml_bytes_unsafe_get(src, src_ofs + i);
  var srcbits = cpdf_sjcl.codec.bytes.toBits(srcbytes);
  var out = cpdf_sjcl.codec.bytes.fromBits(encrypt ? cpdf_aes.encrypt(srcbits) : cpdf_aes.decrypt(srcbits));
  for (var i = 0; i < 16; i++) caml_bytes_unsafe_set(dst, dst_ofs + i, out[i]);
  return 0;
}

//Provides: camlpdf_caml_aes_encrypt
//Requires: camlpdf_caml_aes_block
//ckey is irrelevant here, since stored in global cpdf_aes above
function camlpdf_caml_aes_encrypt(ckey, src, src_ofs, dst, dst_ofs)
{
  return camlpdf_caml_aes_block(true, src, src_ofs, dst, dst_ofs);
}

//Provides: camlpdf_caml_aes_decrypt
//Requires: camlpdf_caml_aes_block
//ckey is irrelevant here, since stored in global cpdf_aes above
function camlpdf_caml_aes_decrypt(ckey, src, src_ofs, dst, dst_ofs)
{
  return camlpdf_caml_aes_block(false, src, src_ofs, dst, dst_ofs);
}

//Provides: camlpdf_caml_hash
//Requires: caml_uint8_array_of_string
//Requires: caml_string_of_uint8_array
function camlpdf_caml_hash(alg, src)
{
  var hash = cpdf_crypto.createHash(alg).update(caml_uint8_array_of_string(src));
  return caml_string_of_uint8_array(new Uint8Array(hash.digest()));
}

//Provides: camlpdf_caml_sha256
//Requires: camlpdf_caml_hash
function camlpdf_caml_sha256(src)
{
  return camlpdf_caml_hash('sha256', src);
}

//Provides: camlpdf_caml_sha384
//Requires: camlpdf_caml_hash
function camlpdf_caml_sha384(src)
{
  return camlpdf_caml_hash('sha384', src);
}

//Provides: camlpdf_caml_sha512
//Requires: camlpdf_caml_hash
function camlpdf_caml_sha512(src)
{
  return camlpdf_caml_hash('sha512', src);
}

//Cryptographically secure random bytes, for encryption keys, salts and
//initialisation vectors. In node, from its crypto module; in the browser, from
//crypto-browserify, which uses the browser's crypto.getRandomValues.
//Provides: camlpdf_caml_random_bytes
//Requires: caml_string_of_uint8_array
//Requires: caml_invalid_argument
function camlpdf_caml_random_bytes(n)
{
  if (n < 0) caml_invalid_argument("camlpdf_caml_random_bytes");
  return caml_string_of_uint8_array(new Uint8Array(cpdf_crypto.randomBytes(n)));
}
