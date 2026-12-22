#!/usr/bin/env python3
"""Execute explicit local JS files via Linux JavaScriptCore C API; not Loon."""
import ctypes as C
import ctypes.util
import sys
from pathlib import Path

library = ctypes.util.find_library("javascriptcoregtk-4.1")
if not library:
    raise SystemExit("JavaScriptCore library unavailable")
api = C.CDLL(library)
ptr = C.c_void_p

def bind(name, restype, *argtypes):
    f = getattr(api, name)
    f.restype, f.argtypes = restype, list(argtypes)
    return f

create = bind("JSGlobalContextCreate", ptr, ptr)
release = bind("JSGlobalContextRelease", None, ptr)
newstr = bind("JSStringCreateWithUTF8CString", ptr, C.c_char_p)
dropstr = bind("JSStringRelease", None, ptr)
evaljs = bind("JSEvaluateScript", ptr, ptr, ptr, ptr, ptr, C.c_int, C.POINTER(ptr))
to_str = bind("JSValueToStringCopy", ptr, ptr, ptr, C.POINTER(ptr))
size = bind("JSStringGetMaximumUTF8CStringSize", C.c_size_t, ptr)
copy = bind("JSStringGetUTF8CString", C.c_size_t, ptr, C.c_char_p, C.c_size_t)

def describe(ctx, value):
    exc = ptr()
    s = to_str(ctx, value, C.byref(exc))
    if not s or exc:
        raise RuntimeError("Cannot stringify JavaScript value")
    try:
        buf = C.create_string_buffer(size(s))
        copy(s, buf, len(buf))
        return buf.value.decode("utf-8")
    finally:
        dropstr(s)

def main(paths):
    if not paths:
        raise SystemExit("usage: jsc-run.py ADAPTER.js CASES.js")
    ctx = create(None)
    if not ctx:
        raise RuntimeError("Cannot create JavaScriptCore context")
    try:
        for path in paths:
            source = Path(path).read_bytes()
            if b"\0" in source:
                raise ValueError("NUL in JS source")
            s = newstr(source)
            if not s:
                raise RuntimeError("Cannot create JS string")
            try:
                exc = ptr()
                result = evaljs(ctx, s, None, None, 1, C.byref(exc))
                if exc:
                    raise RuntimeError(describe(ctx, exc))
                if not result:
                    raise RuntimeError("Missing evaluation result")
            finally:
                dropstr(s)
        print(describe(ctx, result))
    finally:
        release(ctx)

if __name__ == "__main__":
    main(sys.argv[1:])
