// Cpdf runs external programs (Ghostscript, ImageMagick etc.) with
// Unix.create_process and Unix.system, for which js_of_ocaml has no primitives.
// Cpdf always waits for a program straight after starting it, so we run it to
// completion in caml_unix_spawn, and just hand over the result in
// caml_unix_waitpid.

//Provides: cpdf_processes
//The results of programs which have been run but not yet waited for, by pid.
var cpdf_processes = new Map();

//Provides: caml_unix_spawn
//Requires: cpdf_processes
//Requires: caml_jsstring_of_string
//Requires: caml_failwith
//Requires: caml_raise_nodejs_error
//The path is always searched, whatever the value of usepath.
function caml_unix_spawn(prog, args, optenv, usepath, redirect)
{
  if (optenv !== 0 || redirect[1] !== 0 || redirect[2] !== 1 || redirect[3] !== 2)
    caml_failwith("caml_unix_spawn: environments and redirections are not supported");
  var pid = 1;
  while (cpdf_processes.has(pid)) pid++;
  if (!cpdf_child_process.spawnSync) {
    // In the browser. As when a shell can't find a program.
    cpdf_processes.set(pid, [0, 127]);
    return pid;
  }
  var r = cpdf_child_process.spawnSync(
    caml_jsstring_of_string(prog),
    args.slice(2).map(function (a) { return caml_jsstring_of_string(a); }),
    {stdio: 'inherit'});
  // A program which could not be started
  if (r.error) caml_raise_nodejs_error(r.error, 1);
  // Unix.WEXITED code or, if killed, Unix.WSIGNALED signal
  cpdf_processes.set(pid, r.signal ? [1, cpdf_os.constants.signals[r.signal]] : [0, r.status]);
  return pid;
}

//Provides: caml_unix_waitpid
//Requires: cpdf_processes
//Requires: caml_failwith
function caml_unix_waitpid(flags, pid)
{
  var status = cpdf_processes.get(pid);
  if (!status) caml_failwith("caml_unix_waitpid: no such process");
  cpdf_processes.delete(pid);
  return [0, pid, status];
}
