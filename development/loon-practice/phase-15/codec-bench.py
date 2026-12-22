#!/usr/bin/env python3
"""Synthetic offline benchmark of the Phase 13 bounded codec; not for production."""
import argparse, base64, gzip, json, math, platform, random, resource, sys, time, tracemalloc, zlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'phase-13' / 'codec'))
from safe_codecs import MAX_INPUT, MAX_OUTPUT, MAX_TEXT, decode, encode_toy

def fixtures():
    data = random.Random(15).randbytes(48 * 1024)
    dense = gzip.compress(data, mtime=0)
    cap = b'p' * MAX_OUTPUT
    zipped_cap = gzip.compress(cap, mtime=0)
    crc = bytearray(dense); crc[-8] ^= 1
    near = '文' * (MAX_TEXT // 3) + 'x' * (MAX_TEXT % 3)
    proto = encode_toy(0xffffffff, near)
    return [
        ('gzip-encode-48KiB', '@gzip', data, dense),
        ('gzip-encode-256KiB', '@gzip', cap, zipped_cap),
        ('proto-encode-4KiB', '@proto', near, proto),
        ('gzip-input-48KiB', 'gzip', dense, data),
        ('gzip-output-at-cap', 'gzip', zipped_cap, cap),
        ('gzip-empty-valid', 'gzip', gzip.compress(b'', mtime=0), b''),
        ('base64-48KiB', 'base64', base64.b64encode(data), data),
        ('utf8-at-cap', 'utf8', b'a' * MAX_INPUT, 'a' * MAX_INPUT),
        ('proto-tiny', 'toy-proto', encode_toy(150, 'a'), {'id': 150, 'label': 'a'}),
        ('proto-4KiB', 'toy-proto', proto, {'id': 0xffffffff, 'label': near}),
        ('gzip-output-over-cap', 'gzip', gzip.compress(cap + b'p', mtime=0), None),
        ('gzip-crc', 'gzip', bytes(crc), None),
        ('gzip-truncated', 'gzip', dense[:-1], None),
        ('gzip-extra-member', 'gzip', zipped_cap + zipped_cap, None),
        ('gzip-empty-invalid', 'gzip', b'', None),
        ('bytes-over-cap', 'gzip', b'a' * (MAX_INPUT + 1), None),
        ('base64-padding', 'base64', b'Zh==', None),
        ('utf8-invalid', 'utf8', bytes.fromhex('c0 af'), None),
        ('proto-truncated', 'toy-proto', proto[:-1], None),
        ('proto-missing-empty', 'toy-proto', b'', None),
        ('proto-unknown', 'toy-proto', proto + bytes.fromhex('18 00'), None),
    ]

def perform(kind, blob):
    if kind == '@gzip':
        return gzip.compress(blob, mtime=0)
    if kind == '@proto':
        return encode_toy(0xffffffff, blob)
    return decode(kind, blob)

def validate(kind, result, original, expected):
    if kind.startswith('@'):
        return result == expected
    if expected is None:
        return (result.status == 'pass-through' and result.value is original
                and result.reason == 'invalid-or-oversized')
    return result.status == 'decoded' and result.value == expected

def invoke(case):
    _, kind, blob, expected = case
    return validate(kind, perform(kind, blob), blob, expected)

def peak_rss():
    factor = {'Darwin': 1, 'Linux': 1024}.get(platform.system())
    return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss * factor if factor else None

def run(workload, n):
    for i in range(30):
        if not invoke(workload[i % len(workload)]):
            raise RuntimeError('warm-up output mismatch')
    samples, failures, passthrough = [], 0, 0
    started = time.perf_counter()
    for i in range(n):
        _, kind, blob, expected = workload[i % len(workload)]
        t = time.perf_counter_ns()
        result = perform(kind, blob)
        samples.append(time.perf_counter_ns() - t)
        failures += int(not validate(kind, result, blob, expected))
        passthrough += int(expected is None)
        del result
    elapsed = time.perf_counter() - started
    samples.sort()
    quantile = lambda q: samples[math.ceil(q * n) - 1] / 1e6
    tracemalloc.start()
    before, _ = tracemalloc.get_traced_memory()
    rss_before = peak_rss()
    try:
        for i in range(min(n, 100)):
            _, kind, blob, _ = workload[i % len(workload)]
            perform(kind, blob)
        _, traced = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()
    return dict(samples=n, p50_ms=quantile(.50), p95_ms=quantile(.95),
                p99_ms=quantile(.99), elapsed_s=elapsed,
                ops_per_s_including_validation=n / elapsed, expected_passthrough=passthrough,
                unexpected_failures=failures, failure_rate=failures/n,
                traced_peak_increment_bytes=traced-before, process_peak_rss_bytes=peak_rss(),
                process_peak_rss_before_trace_bytes=rss_before)

def main():
    suite = fixtures()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples', type=int, default=500)
    parser.add_argument('--stress', type=int, default=10000)
    parser.add_argument('--case', default='all', choices=['all', 'mixed', *(f[0] for f in suite)])
    opt = parser.parse_args()
    if not 100 <= opt.samples <= 100000 or not 100 <= opt.stress <= 200000:
        parser.error('bounded sample counts required')
    good = [f for f in suite if f[3] is not None and not f[1].startswith('@')]
    bad = [f for f in suite if f[3] is None]
    recovery = sum(invoke(f) and invoke(good[i % len(good)]) for i, f in enumerate(bad))
    report = dict(kind='offline synthetic; not Loon, real replay, network timeout or iPhone',
                  python=platform.python_version(), platform=platform.platform(),
                  zlib=zlib.ZLIB_RUNTIME_VERSION, rss_scope='OS process high-water incl. prior cases',
                  traced_scope='separate trace pass, Python-traced allocations only',
                  stress_scope='bounded synchronous mixed loop; not hours-long or concurrent',
                  recovery_checks_passed=recovery, recovery_checks_total=len(bad), cases={})
    for f in suite:
        if opt.case in ('all', f[0]):
            report['cases'][f[0]] = dict(input_bytes=len(f[2].encode() if isinstance(f[2], str) else f[2]),
                                         **run([f], opt.samples))
    if opt.case in ('all', 'mixed'):
        report['cases']['mixed'] = run(suite, opt.stress)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return int(recovery != len(bad) or any(r['unexpected_failures'] for r in report['cases'].values()))

if __name__ == '__main__':
    sys.exit(main())
