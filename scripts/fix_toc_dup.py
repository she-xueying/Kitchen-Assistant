#!/usr/bin/env python3
# fix_toc_dup.py — 修复 TOC 首条目重复：
# 1) 删除与 docx-js 缓存条目重复的第一个纯文本占位条目（“一、文档概述 … 1”）
# 2) 为 docx-js hyperlink 条目中的 PAGEREF 域补缓存结果 “1”（拆分合并的 fldChar run）
import re
import sys
import shutil
import zipfile
import tempfile
import os
from pathlib import Path

def main(docx_path: str) -> None:
    docx = Path(docx_path)
    with zipfile.ZipFile(docx, "r") as zin:
        names = zin.namelist()
        contents = {n: zin.read(n) for n in names}
    xml = contents["word/document.xml"].decode("utf-8")

    # 1) 删除第一个纯文本占位条目（TOC1 样式、文本“一、文档概述”、页码“1”）
    pat = re.compile(
        r"<w:p><w:pPr><w:pStyle w:val=\"TOC1\"/>(?:(?!</w:p>).)*?"
        r"<w:t>一、文档概述</w:t>(?:(?!</w:p>).)*?<w:t>1</w:t></w:r></w:p>",
        re.S)
    xml, n1 = pat.subn("", xml, count=1)

    # 2) PAGEREF 域补缓存页码：separate 与 end 之间插入结果文本 run
    xml, n2 = re.subn(
        r'(<w:fldChar w:fldCharType="separate"/>)(<w:fldChar w:fldCharType="end"/>)',
        r'\1</w:r><w:r><w:t>1</w:t></w:r><w:r>\2',
        xml, count=1)

    contents["word/document.xml"] = xml.encode("utf-8")
    fd, tmp = tempfile.mkstemp(suffix=".docx")
    os.close(fd)
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for n in names:
            zout.writestr(n, contents[n])
    shutil.move(tmp, docx)
    print(f"removed duplicate plain entry: {n1}")
    print(f"patched PAGEREF cached result: {n2}")
    if n1 != 1 or n2 != 1:
        print("WARN: unexpected match counts, check manually")

if __name__ == "__main__":
    main(sys.argv[1])
