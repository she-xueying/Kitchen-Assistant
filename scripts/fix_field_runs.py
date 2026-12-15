#!/usr/bin/env python3
# fix_field_runs.py — 修复新版 docx 库输出的“合并域 run”问题：
# 新版 docx 库把 <w:fldChar begin/> + <w:instrText/> + <w:fldChar separate/> 合并进同一个 <w:r>，
# LibreOffice 的 Writer 过滤器无法识别该结构，导致 TOC/PAGEREF 域不被更新（目录页码缺失）。
# 本脚本把这类合并 run 拆分为各自独立的 <w:r>（保留 rPr），恢复旧版库的可识别结构。
# 用法: python3 fix_field_runs.py <docx_path>
import re
import sys
import shutil
import zipfile
import tempfile
import os
from pathlib import Path

def split_merged_runs(xml: str):
    # 合并形态 A：<w:r>[rPr]<fldChar begin/><instrText …/><fldChar separate/></w:r>
    # 合并形态 B：<w:r>[rPr]<fldChar begin/><instrText …/><fldChar separate/><fldChar end/></w:r>
    # （新版 docx 库把整组域字符合进同一 run，LibreOffice 无法识别，导致 TOC/PAGEREF 不更新）
    pat = re.compile(
        r"<w:r>"
        r"(<w:rPr>(?:(?!</w:rPr>).)*</w:rPr>)?"
        r"(<w:fldChar[^>]*w:fldCharType=\"begin\"[^>]*/>)"
        r"(<w:instrText[^>]*>(?:(?!</w:instrText>).)*</w:instrText>)"
        r"(<w:fldChar[^>]*/>)"
        r"(<w:fldChar[^>]*/>)?"
        r"</w:r>", re.S)
    def repl(m):
        rpr = m.group(1) or ""
        parts = [g for g in m.groups()[1:] if g]
        return "".join(f"<w:r>{rpr}{p}</w:r>" for p in parts)
    return pat.subn(repl, xml)

def main(docx_path: str) -> None:
    docx = Path(docx_path)
    if not docx.exists():
        print(f"not found: {docx}")
        sys.exit(1)
    with zipfile.ZipFile(docx, "r") as zin:
        names = zin.namelist()
        contents = {n: zin.read(n) for n in names}

    total = 0
    for n in names:
        if n == "word/document.xml" or re.match(r"word/(footer|header)\d+\.xml$", n):
            xml = contents[n].decode("utf-8")
            xml, cnt = split_merged_runs(xml)
            if cnt:
                contents[n] = xml.encode("utf-8")
                print(f"{n}: split {cnt} merged field run(s)")
                total += cnt
    if total == 0:
        print("no merged field runs found (nothing to fix)")

    fd, tmp = tempfile.mkstemp(suffix=".docx")
    os.close(fd)
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for n in names:
            zout.writestr(n, contents[n])
    shutil.move(tmp, docx)
    print(f"done: {total} run(s) split in {docx}")

if __name__ == "__main__":
    main(sys.argv[1])
