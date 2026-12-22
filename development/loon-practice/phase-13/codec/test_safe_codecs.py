import base64
import gzip
import unittest
from safe_codecs import MAX_INPUT, MAX_OUTPUT, decode, encode_toy


class CodecTests(unittest.TestCase):
    def unchanged(self, kind, data, reason="invalid-or-oversized"):
        result = decode(kind, data)
        self.assertEqual((result.status, result.reason), ("pass-through", reason))
        self.assertIs(result.value, data)

    def test_toy_known_layout(self):
        data = bytes.fromhex("08 96 01 12 03 61 62 63")
        self.assertEqual(encode_toy(150, "abc"), data)
        self.assertEqual(decode("toy-proto", data).value, {"id": 150, "label": "abc"})

    def test_toy_id_uint32_bounds_and_utf8(self):
        for n in (0, 127, 128, 0xffffffff):
            label = "你好"
            self.assertEqual(decode("toy-proto", encode_toy(n, label)).value, {"id": n, "label": label})
        for n in (-1, 0x100000000, True):
            with self.assertRaises(ValueError):
                encode_toy(n, "")

    def test_toy_valid_reverse_field_order(self):
        raw = bytes.fromhex("12 01 41 08 01")
        self.assertEqual(decode("toy-proto", raw).value, {"id": 1, "label": "A"})

    def test_toy_invalid_inputs(self):
        for tag, raw in {
            "missing": "08 01", "duplicate": "08 01 08 02 12 00",
            "unknown": "08 01 12 00 18 00", "wrong-wire": "09 00",
            "noncanonical": "08 81 00 12 00", "truncated-varint": "08 80",
            "overflow": "08 80 80 80 80 10 12 00",
            "truncated-text": "08 01 12 02 61", "invalid-utf8": "08 01 12 01 ff",
            "oversized-text": "08 01 12 81 20",
        }.items():
            with self.subTest(tag=tag):
                self.unchanged("toy-proto", bytes.fromhex(raw))

    def test_utf8_strict_and_capped(self):
        self.assertEqual(decode("utf8", b"a" * MAX_INPUT).status, "decoded")
        self.unchanged("utf8", b"a" * (MAX_INPUT + 1))
        self.unchanged("utf8", bytes.fromhex("c0 af"))

    def test_base64_canonical(self):
        self.assertEqual(decode("base64", base64.b64encode(b"f")).value, b"f")
        for bad in (b"Zh==", b"Zg", b"Zg==\n", b"!!!!"):
            self.unchanged("base64", bad)

    def test_gzip_exact_output_limit(self):
        raw = b"x" * MAX_OUTPUT
        self.assertEqual(decode("gzip", gzip.compress(raw, mtime=0)).value, raw)
        self.unchanged("gzip", gzip.compress(raw + b"x", mtime=0))

    def test_gzip_integrity_and_member_policy(self):
        value = gzip.compress(b"toy", mtime=0)
        crc_error = bytearray(value)
        crc_error[-8] ^= 1
        for bad in (value[:-1], value + b"x", value + value, bytes(crc_error)):
            self.unchanged("gzip", bad)

    def test_unknown_formats_do_not_sniff(self):
        self.unchanged("unknown", gzip.compress(b"toy"), "unsupported-format")
        self.unchanged(None, b"test", "unsupported-format")


if __name__ == "__main__":
    unittest.main()
