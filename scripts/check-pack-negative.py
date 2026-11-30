#!/usr/bin/env python3
"""P2-04 负向用例：交付包校验必须能抓出「等长改动」「等长替换」「归档损坏」。

做法是把真实交付包复制到 `.tmp/pack-negative/<case>/`（隔离副本，不动真包），
按用例改一处，再用 `PACK_ROOT` 指过去跑 `node scripts/check-pack.mjs`，
断言它以 1 退出、且错误行里出现预期的字样。

用法：python scripts/check-pack-negative.py
"""
import os
import shutil
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACK = os.path.join(ROOT, '西游记时序图-小米 vibeCoding 大赛')
DIST = os.path.join(PACK, 'dist')
ZIP = os.path.join(PACK, '西游时序-取经路线交互舆图.zip')
WORK = os.path.join(ROOT, '.tmp', 'pack-negative')

CASES = []


def run_check(root):
    env = dict(os.environ, PACK_ROOT=root)
    p = subprocess.run(['node', 'scripts/check-pack.mjs'], cwd=ROOT, env=env,
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    return p.returncode, (p.stdout or '') + (p.stderr or '')


def fresh_dir(name):
    d = os.path.join(WORK, name)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    shutil.copytree(DIST, os.path.join(d, 'dist'))
    shutil.copy2(ZIP, os.path.join(d, '西游时序-取经路线交互舆图.zip'))
    return d


def expect_fail(name, root, needle):
    code, out = run_check(root)
    ok = code == 1 and needle in out
    CASES.append((name, code, needle in out, out.strip().splitlines()[:3]))
    return ok


def case_equal_length_content():
    """等长内容变更：把 dist 里 index.html 的一个字符换掉，长度不变。"""
    d = fresh_dir('equal-length-content')
    p = os.path.join(d, 'dist', 'index.html')
    raw = bytearray(open(p, 'rb').read())
    i = raw.find(b'<title>')
    assert i > 0
    raw[i + 1] = ord('T')  # <title> -> <Title>，等长
    open(p, 'wb').write(bytes(raw))
    return expect_fail('等长内容变更（dist 改 1 字节）', d, '内容与仓库不一致')


def case_equal_length_zip_entry():
    """等长 ZIP 条目替换：把 zip 里 index.html 换成等长的另一份内容。"""
    d = fresh_dir('equal-length-zip-entry')
    zpath = os.path.join(d, '西游时序-取经路线交互舆图.zip')
    packed = {}
    with zipfile.ZipFile(zpath) as z:
        order = z.namelist()
        for n in order:
            packed[n] = z.read(n)
    raw = bytearray(packed['index.html'])
    i = raw.find(b'<title>')
    assert i > 0
    raw[i + 1] = ord('T')
    packed['index.html'] = bytes(raw)
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in order:
            z.writestr(n, packed[n])
    return expect_fail('等长 ZIP 条目替换', d, 'zip 内 index.html 内容与 dist 不一致')


def case_corrupt_archive():
    """归档损坏：把中央目录标记改坏。"""
    d = fresh_dir('corrupt-archive')
    zpath = os.path.join(d, '西游时序-取经路线交互舆图.zip')
    raw = bytearray(open(zpath, 'rb').read())
    i = raw.rfind(b'PK\x05\x06')
    assert i > 0
    raw[i + 2] = 0x00  # 破坏 EOCD
    open(zpath, 'wb').write(bytes(raw))
    return expect_fail('归档损坏（破坏 EOCD）', d, 'zip 无法解析')


def case_crc_flip():
    """CRC-32：改坏压缩数据里的一个字节但不更新中央目录里的 CRC。"""
    d = fresh_dir('crc-flip')
    zpath = os.path.join(d, '西游时序-取经路线交互舆图.zip')
    raw = bytearray(open(zpath, 'rb').read())
    # 找第一条条目的本地头，定位数据区，翻转一个字节
    i = raw.find(b'PK\x03\x04')
    assert i >= 0
    name_len = int.from_bytes(raw[i + 26:i + 28], 'little')
    extra_len = int.from_bytes(raw[i + 28:i + 30], 'little')
    start = i + 30 + name_len + extra_len
    raw[start + 12] ^= 0xFF
    open(zpath, 'wb').write(bytes(raw))
    code, out = run_check(d)
    hit = ('CRC-32 不符' in out) or ('解不开' in out)
    CASES.append(('CRC-32 篡改（压缩数据翻 1 字节）', code, hit, out.strip().splitlines()[:3]))
    return code == 1 and hit


def case_crc_mismatch():
    """CRC-32 单独不符：换掉条目内容后，把中央目录与本地头里的 CRC 改回旧值。"""
    d = fresh_dir('crc-mismatch')
    zpath = os.path.join(d, '西游时序-取经路线交互舆图.zip')
    with zipfile.ZipFile(zpath) as z:
        order = z.namelist()
        packed = {n: z.read(n) for n in order}
        old_crc = z.getinfo('index.html').CRC
    raw = bytearray(packed['index.html'])
    i = raw.find(b'<title>')
    raw[i + 1] = ord('T')          # 等长改一个字符
    packed['index.html'] = bytes(raw)
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in order:
            z.writestr(n, packed[n])
    blob = bytearray(open(zpath, 'rb').read())
    # 本地头 CRC 在 +14，中央目录 CRC 在 +16；都改回旧值，只让内容与 CRC 对不上
    li = blob.find(b'PK\x03\x04')
    assert li >= 0 and blob[li + 30:li + 30 + 10].decode('ascii', 'ignore') == 'index.html'
    blob[li + 14:li + 18] = old_crc.to_bytes(4, 'little')
    ci = blob.find(b'PK\x01\x02')
    while ci >= 0:
        nlen = int.from_bytes(blob[ci + 28:ci + 30], 'little')
        if blob[ci + 46:ci + 46 + nlen] == b'index.html':
            blob[ci + 16:ci + 20] = old_crc.to_bytes(4, 'little')
            break
        ci = blob.find(b'PK\x01\x02', ci + 4)
    open(zpath, 'wb').write(bytes(blob))
    code, out = run_check(d)
    hit = 'CRC-32 不符' in out
    CASES.append(('CRC-32 单独不符（内容换了、CRC 没换）', code, hit, out.strip().splitlines()[:3]))
    return code == 1 and hit


def case_missing_required_file():
    """必需文件被双侧同时删掉：dist 与 zip 里都没有 scenes/shared/quest.js。

    这是第 89 轮真发生过的漏件（包里黑风山 404）：只比「包与仓库一致」时，
    两边一起缺就永远对得上，必须按清单点名。
    """
    d = fresh_dir('missing-required')
    rel = 'scenes/shared/quest.js'
    os.remove(os.path.join(d, 'dist', 'scenes', 'shared', 'quest.js'))
    zpath = os.path.join(d, '西游时序-取经路线交互舆图.zip')
    with zipfile.ZipFile(zpath) as z:
        order = z.namelist()
        packed = {n: z.read(n) for n in order if n != rel}
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in order:
            if n == rel:
                continue
            z.writestr(n, packed[n])
    return expect_fail('必需文件双侧删除（dist 与 zip 都缺 quest.js）', d, '缺必需文件')


def main():
    if not os.path.isdir(DIST) or not os.path.isfile(ZIP):
        print('SKIP 交付包不存在（先跑 scripts/pack-delivery.py）')
        return 0
    os.makedirs(WORK, exist_ok=True)
    results = [case_equal_length_content(), case_equal_length_zip_entry(), case_corrupt_archive(),
               case_crc_flip(), case_crc_mismatch(), case_missing_required_file()]
    print('──────── 负向用例 ────────')
    for name, code, hit, lines in CASES:
        print(('✅ ' if code == 1 and hit else '❌ ') + name + f'　退出码 {code}，命中预期：{hit}')
        for ln in lines:
            print('    ' + ln)
    # 干净包必须通过
    code, out = run_check(PACK)
    clean_ok = code == 0
    print('──────── 对照 ────────')
    print(('✅ ' if clean_ok else '❌ ') + '干净包通过：' + out.strip().splitlines()[0])
    if all(results) and clean_ok:
        print('\nOK：6 个负向用例都能被识别，干净包通过')
        return 0
    print('\nFAIL：负向用例或干净包对照不成立')
    return 1


if __name__ == '__main__':
    sys.exit(main())