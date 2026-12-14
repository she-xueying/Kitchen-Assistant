// generate_prd.js — 厨房助手软件 PRD 文档装配（封面 + 目录 + 正文三节结构）
const path = require("path");
const fs = require("fs");
const L = require("./prd_lib");
const {
  Document, Packer, Paragraph, TextRun,
  Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, SectionType, LevelFormat,
  TableOfContents, PageBreak,
  COVER, P, buildCoverR4,
} = L;
const { ch1, ch2, ch3 } = require("./prd_content_part1");
const { ch4, ch5, ch6 } = require("./prd_content_part2");
const { appA, appB } = require("./prd_content_part3");

const OUT = "/home/z/my-project/download/\u53a8\u623f\u52a9\u624b\u8f6f\u4ef6\u4ea7\u54c1\u9700\u6c42\u6587\u6863PRD_V1.0.docx";

// ── 页面与页码 ──
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

function makeHeader() {
  return new Header({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 0, line: 240 },
      border: { bottom: { style: "single", size: 2, color: "DDD0C8", space: 4 } },
      children: [new TextRun({
        text: "\u53a8\u623f\u52a9\u624b\u8f6f\u4ef6\u4ea7\u54c1\u9700\u6c42\u6587\u6863\uff08PRD\uff09",
        size: 18, color: "808080", font: { eastAsia: "SimSun", ascii: "Times New Roman" },
      })],
    })],
  });
}
function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: 240 },
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080",
        font: { ascii: "Times New Roman" } })],
    })],
  });
}

// ── 步骤列表编号（每个菜谱独立 reference，避免续号） ──
const stepLevel = {
  level: 0, format: LevelFormat.DECIMAL, text: "%1.",
  alignment: AlignmentType.LEFT,
  style: { paragraph: { indent: { left: 480, hanging: 360 } } },
};
const numberingConfig = ["steps-a1", "steps-a2", "steps-a3", "steps-a4"].map(ref => ({
  reference: ref, levels: [stepLevel],
}));

// ── 封面配置（R4 + GO-1） ──
const coverConfig = {
  title: "\u53a8\u623f\u52a9\u624b\u8f6f\u4ef6\u4ea7\u54c1\u9700\u6c42\u6587\u6863",
  subtitle: "\u684c\u9762\u98ce\u683c \u00b7 \u83dc\u8c31\u6d4f\u89c8\u4e0e\u70f9\u996a\u6307\u5bfc\u5e94\u7528",
  englishLabel: "PRODUCT REQUIREMENTS DOCUMENT",
  metaLines: [
    "\u6587\u6863\u7248\u672c\uff1aV1.0",
    "\u7f16\u5199\u65e5\u671f\uff1a2026 \u5e74 12 \u6708 14 \u65e5",
    "\u6587\u6863\u72b6\u6001\uff1a\u5f85\u8bc4\u5ba1\uff08\u6d3b\u6587\u6863\uff0c\u53ef\u5b9e\u65f6\u4fee\u6539\uff09",
  ],
  footerLeft: "\u53a8\u623f\u52a9\u624b\u9879\u76ee\u7ec4",
  footerRight: "Kitchen Assistant \u00b7 PRD V1.0",
  palette: COVER,
};

// ── 目录节 ──
const tocChildren = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 360, line: 480, lineRule: "atLeast" },
    children: [new TextRun({ text: "\u76ee\u3000\u5f55", bold: true, size: 32,
      font: { eastAsia: "SimHei", ascii: "Times New Roman" }, color: "000000" })],
  }),
  new TableOfContents("Table of Contents", {
    hyperlink: true,
    headingStyleRange: "1-2",
  }),
  new Paragraph({
    spacing: { before: 200, line: 312 },
    children: [new TextRun({
      text: "\u6ce8\uff1a\u672c\u76ee\u5f55\u7531\u57df\u4ee3\u7801\u751f\u6210\u3002\u4e3a\u4fdd\u8bc1\u9875\u7801\u51c6\u786e\uff0c\u8bf7\u5728\u7f16\u8f91\u4fee\u6539\u6587\u6863\u540e\u53f3\u952e\u70b9\u51fb\u76ee\u5f55\u5e76\u9009\u62e9\u201c\u66f4\u65b0\u57df\u201d\u3002",
      italics: true, size: 18, color: "888888",
      font: { eastAsia: "SimSun", ascii: "Times New Roman" },
    })],
  }),
];

// ── 正文 ──
const bodyChildren = [
  ...ch1(), ...ch2(), ...ch3(), ...ch4(), ...ch5(), ...ch6(), ...appA(), ...appB(),
];

// ── 文档 ──
const doc = new Document({
  creator: "\u53a8\u623f\u52a9\u624b\u9879\u76ee\u7ec4",
  title: "\u53a8\u623f\u52a9\u624b\u8f6f\u4ef6\u4ea7\u54c1\u9700\u6c42\u6587\u6863 V1.0",
  styles: {
    default: {
      document: {
        run: { font: { ascii: "Times New Roman", eastAsia: "SimSun" }, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: { ascii: "Times New Roman", eastAsia: "SimHei" }, size: 32, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 160, line: 312 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: { ascii: "Times New Roman", eastAsia: "SimHei" }, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 240, after: 120, line: 312 }, outlineLevel: 1 },
      },
    },
  },
  numbering: { config: numberingConfig },
  sections: [
    // 第 1 节：封面（页边距 0，无页眉页脚，无页码）
    {
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR4(coverConfig),
    },
    // 第 2 节：目录（罗马页码，起始 1）
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      headers: { default: makeHeader() },
      footers: { default: makeFooter() },
      children: tocChildren,
    },
    // 第 3 节：正文（阿拉伯页码，重新从 1 开始；附录续接页码）
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      headers: { default: makeHeader() },
      footers: { default: makeFooter() },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(OUT, buf);
  console.log("WROTE", OUT, buf.length, "bytes");
}).catch(e => { console.error("FAILED:", e); process.exit(1); });
