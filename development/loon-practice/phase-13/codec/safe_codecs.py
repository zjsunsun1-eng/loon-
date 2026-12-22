"""Experimental, offline-only codecs for our synthetic fixture. No I/O."""
import base64
import binascii
import zlib
from dataclasses import dataclass

MAX_INPUT = 64 * 1024
MAX_OUTPUT = 256 * 1024
MAX_TEXT = 4096

@dataclass(frozen=True)
class Outcome:
    status: str
    value: object
    reason: str = ""

def _bounded(data, limit=MAX_INPUT):
    if not isinstance(data, bytes) or len(data) > limit:
        raise ValueError("unexpected input type or size")
    return data

def _u32(value):
    if type(value) is not int or not 0 <= value <= 0xffffffff:
        raise ValueError("uint32 out of range")
    out = bytearray()
    while value >= 128:
        out.append((value & 127) | 128)
        value >>= 7
    out.append(value)
    return bytes(out)

def _read_u32(data, pos):
    start, result = pos, 0
    for i in range(5):
        if pos == len(data):
            raise ValueError("truncated varint")
        n = data[pos]
        pos += 1
        result |= (n & 127) << (7 * i)
        if n < 128:
            if _u32(result) != data[start:pos]:
                raise ValueError("noncanonical varint")
            return result, pos
    raise ValueError("varint too long")

def encode_toy(sample_id, label):
    """Synthetic message: field 1 uint32 id, field 2 UTF-8 text label."""
    blob = _bounded(label.encode("utf-8", errors="strict"), MAX_TEXT)
    return b"\x08" + _u32(sample_id) + b"\x12" + _u32(len(blob)) + blob

def _decode_toy(data):
    fields = {}
    pos = 0
    while pos < len(data):
        tag, pos = _read_u32(data, pos)
        if tag not in (8, 18) or tag in fields:
            raise ValueError("unknown, wrong wire type or duplicate field")
        field, pos = _read_u32(data, pos)
        if tag == 18:
            if field > MAX_TEXT or pos + field > len(data):
                raise ValueError("truncated or oversized text")
            field, pos = data[pos:pos + field].decode("utf-8"), pos + field
        fields[tag] = field
    if len(fields) != 2:
        raise ValueError("required toy field absent")
    return {"id": fields[8], "label": fields[18]}

def _base64(data):
    value = base64.b64decode(data, validate=True)
    if base64.b64encode(value) != data:
        raise ValueError("noncanonical base64")
    return value

def _gzip(data):
    d = zlib.decompressobj(wbits=31)
    value = d.decompress(data, MAX_OUTPUT + 1)
    if len(value) > MAX_OUTPUT or d.unconsumed_tail:
        raise ValueError("gzip output exceeds cap")
    if not d.eof or d.unused_data:
        raise ValueError("incomplete gzip or unexpected trailing data")
    return value

def decode(kind, data):
    """An unsupported, invalid or oversized byte input returns the same object."""
    handlers = {"toy-proto": _decode_toy, "gzip": _gzip, "base64": _base64,
                "utf8": lambda value: value.decode("utf-8", errors="strict")}
    if not isinstance(kind, str) or kind not in handlers:
        return Outcome("pass-through", data, "unsupported-format")
    try:
        return Outcome("decoded", handlers[kind](_bounded(data)))
    except (ValueError, binascii.Error, zlib.error):
        return Outcome("pass-through", data, "invalid-or-oversized")
