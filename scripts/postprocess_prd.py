#!/usr/bin/env python3
# postprocess_prd.py — 页脚 PAGE 域格式修补（Roman/arabic）+ 清除封面空 pgNumType
# 用法: python3 postprocess_prd.py <docx_path>
import re
import sys
import shutil
import zipfile
import tempfile
from pathlib import Path

def main(docx_path: str) -> None:
    docx = Path(docx_path)
    if not docx.exists():
        print(f"not found: {docx}")
        sys.exit(1)

    with zipfile.ZipFile(docx, "r") as zin:
        names = zin.namelist()
        contents = {n: zin.read(n) for n in names}

    doc_xml = contents["word/document.xml"].decode("utf-8")
    rels_xml = contents["word/_rels/document.xml.rels"].decode("utf-8")

    # 1) 清除封面节的空 pgNumType（docx-js 即使未设置页码也会输出，干扰 WPS）
    doc_xml, n_removed = re.subn(r"<w:pgNumType\s*/>", "", doc_xml)

    # 2) rId -> footer 文件映射
    rid_to_target = dict(re.findall(
        r'<Relationship Id="(rId\d+)"[^>]*Target="(footer\d+\.xml)"', rels_xml))

    # 3) 按文档顺序解析 sectPr：footerReference + pgNumType fmt
    sectprs = re.findall(r"<w:sectPr[ >].*?</w:sectPr>", doc_xml, re.S)
    plan = {}  # footer filename -> 'ROMAN' | 'arabic'
    for sp in sectprs:
        fmt = re.search(r'<w:pgNumType[^>]*w:fmt="([^"]+)"', sp)
        ref = re.search(r'<w:footerReference[^>]*r:id="(rId\d+)"', sp)
        if fmt and ref:
            rid = ref.group(1)
            target = rid_to_target.get(rid)
            if target:
                word_fmt = "ROMAN" if "oman" in fmt.group(1) else "arabic"
                plan[f"word/{target}"] = word_fmt

    # 4) 修补页脚 PAGE 域
    patched = []
    for footer_name, word_fmt in plan.items():
        xml = contents[footer_name].decode("utf-8")
        new_xml, n = re.subn(
            r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
            r"\1 PAGE \\* " + word_fmt + r" \\* MERGEFORMAT \2",
            xml)
        if n:
            contents[footer_name] = new_xml.encode("utf-8")
            patched.append(f"{footer_name} -> {word_fmt} ({n} field)")

    # 5) 重新打包
    fd, tmp = tempfile.mkstemp(suffix=".docx")
    import os
    os.close(fd)
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for n in names:
            if n == "word/document.xml":
                zout.writestr(n, doc_xml.encode("utf-8"))
            else:
                zout.writestr(n, contents[n])
    shutil.move(tmp, docx)

    print(f"removed empty pgNumType: {n_removed}")
    for p in patched:
        print("patched:", p)
    if not patched:
        print("WARN: no footer field patched — check section/footer mapping")

if __name__ == "__main__":
    main(sys.argv[1])
