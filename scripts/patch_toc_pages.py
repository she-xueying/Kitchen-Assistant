#!/usr/bin/env python3
# patch_toc_pages.py — 用 PDF 实测页码回填 TOC 的 PAGEREF 缓存结果：
# 1) 从 docx 提取 TOC 条目（锚点 _TocN ↔ 标题文本）
# 2) 用 pdftotext 逐页扫描 PDF，定位每个标题实际所在页（正文节页码 = PDF 页 - 正文偏移）
# 3) 把页码作为缓存结果插入对应 PAGEREF 域的 separate 与 end 之间
# 用法: python3 patch_toc_pages.py <docx_path> <pdf_path> <body_offset>
import re
import sys
import shutil
import zipfile
import tempfile
import os
import subprocess
from pathlib import Path

def norm(s: str) -> str:
    return re.sub(r"\s+", "", s)

def pdf_pages(pdf: str):
    txt = subprocess.run(["pdftotext", "-layout", pdf, "-"],
                         capture_output=True, check=True).stdout.decode("utf-8")
    return txt.split("\f")

def main(docx_path: str, pdf_path: str, body_offset: int) -> None:
    docx = Path(docx_path)
    pages = pdf_pages(pdf_path)

    with zipfile.ZipFile(docx, "r") as zin:
        names = zin.namelist()
        contents = {n: zin.read(n) for n in names}
    xml = contents["word/document.xml"].decode("utf-8")

    # 1) TOC 条目：锚点 → 标题文本（sdtContent 内的 hyperlink 段落）
    s = xml.find("<w:sdt>")
    e = xml.find("</w:sdtContent>") + len("</w:sdtContent>")
    toc_seg = xml[s:e]
    entries = []
    for m in re.finditer(r'<w:hyperlink[^>]*w:anchor="(_Toc\d+)"[^>]*>(?:(?!</w:hyperlink>).)*</w:hyperlink>', toc_seg, re.S):
        anchor = m.group(1)
        texts = re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", m.group(0))
        title = norm("".join(texts))
        title = re.sub(r"\d+$", "", title)  # 去掉可能存在的旧缓存页码数字
        entries.append((anchor, title))
    print(f"TOC 条目数: {len(entries)}")

    # 2) 定位每个标题的正文页码（从正文首页开始扫，跳过目录页）
    page_map = {}
    for anchor, title in entries:
        found = None
        for pi in range(body_offset, len(pages)):  # body_offset 为 0 基正文起始下标
            if title and title in norm(pages[pi]):
                found = pi + 1 - body_offset  # 正文节页码从 1 起
                break
        page_map[anchor] = found
    missing = [a for a, p in page_map.items() if p is None]
    print("页码定位:", {a: p for a, p in list(page_map.items())[:6]}, "...")
    if missing:
        print("WARN 未定位到页码的条目:", missing)

    # 3) 回填 PAGEREF 缓存结果
    patched = 0
    for anchor, pageno in page_map.items():
        if pageno is None:
            continue
        # 定位该锚点的 PAGEREF 域：separate 之后、end 之前若无文本 run 则插入
        pat = (r'(<w:instrText[^>]*>\s*PAGEREF\s+' + anchor + r'\s*\\h\s*</w:instrText></w:r>)'
               r'(<w:r>(?:(?!<w:fldChar)(?!<w:t[ >]).)*<w:fldChar w:fldCharType="separate"/></w:r>)'
               r'(<w:r>(?:(?!</w:r>).)*</w:r>)?'
               r'(?=<w:r>(?:(?!</w:r>).)*<w:fldChar w:fldCharType="end"/></w:r>)')
        m = re.search(pat, xml, re.S)
        if not m:
            # separate 与 end 相邻（无中间 run）
            pat2 = (r'(<w:instrText[^>]*>\s*PAGEREF\s+' + anchor + r'\s*\\h\s*</w:instrText></w:r>)'
                    r'(<w:r>(?:(?!<w:fldChar)(?!<w:t[ >]).)*<w:fldChar w:fldCharType="separate"/></w:r>)')
            m2 = re.search(pat2, xml, re.S)
            if m2:
                insert = f'<w:r><w:t>{pageno}</w:t></w:r>'
                xml = xml[:m2.end(2)] + insert + xml[m2.end(2):]
                patched += 1
            else:
                print(f"WARN 未找到 {anchor} 的 PAGEREF 域结构")
            continue
        # 已有中间 run（缓存文本或空 run）：替换其中的文本；无中间 run 则在 separate 后插入
        mid = m.group(3)
        if mid is None:
            insert = f'<w:r><w:t>{pageno}</w:t></w:r>'
            xml = xml[:m.end(2)] + insert + xml[m.end(2):]
        elif "<w:t" in mid:
            new_mid = re.sub(r"<w:t(?: [^>]*)?>[^<]*</w:t>",
                             f"<w:t>{pageno}</w:t>", mid, count=1)
            xml = xml[:m.start(3)] + new_mid + xml[m.end(3):]
        else:
            new_mid = f'<w:r><w:t>{pageno}</w:t></w:r>'
            xml = xml[:m.start(3)] + new_mid + xml[m.end(3):]
        patched += 1

    print(f"回填 PAGEREF 缓存页码: {patched} 个")
    contents["word/document.xml"] = xml.encode("utf-8")
    fd, tmp = tempfile.mkstemp(suffix=".docx")
    os.close(fd)
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for n in names:
            zout.writestr(n, contents[n])
    shutil.move(tmp, docx)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
