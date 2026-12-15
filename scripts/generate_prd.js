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

const OUT = path.join(__dirname, "..", "download", "厨房助手软件产品需求文档PRD_V1.5.docx");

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
        text: "厨房助手软件产品需求文档（PRD）",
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
const numberingConfig = ["steps-a1", "steps-a2", "steps-a3", "steps-a4", "steps-a5", "steps-a6", "steps-a7", "steps-a8", "steps-a9"].map(ref => ({
  reference: ref, levels: [stepLevel],
}));

// ── 封面配置（R4 + GO-1） ──
const coverConfig = {
  title: "厨房助手软件产品需求文档",
  subtitle: "桌面绿色版 / 安卓版 · 离线菜谱应用 · 本地账户",
  englishLabel: "PRODUCT REQUIREMENTS DOCUMENT",
  metaLines: [
    "文档版本：V1.5（与软件版本号对齐）",
    "编写日期：2026 年 12 月 15 日",
    "文档状态：待评审（活文档，可实时修改）",
  ],
  footerLeft: "厨房助手项目组",
  footerRight: "Kitchen Assistant · PRD V1.5",
  palette: COVER,
};

// ── 目录节 ──
const tocChildren = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 360, line: 480, lineRule: "atLeast" },
    children: [new TextRun({ text: "目　录", bold: true, size: 32,
      font: { eastAsia: "SimHei", ascii: "Times New Roman" }, color: "000000" })],
  }),
  new TableOfContents("Table of Contents", {
    hyperlink: true,
    headingStyleRange: "1-2",
  }),
  new Paragraph({
    spacing: { before: 200, line: 312 },
    children: [new TextRun({
      text: "注：本目录由域代码生成。为保证页码准确，请在编辑修改文档后右键点击目录并选择“更新域”。",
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
  creator: "厨房助手项目组",
  title: "厨房助手软件产品需求文档 V1.5",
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
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log("WROTE", OUT, buf.length, "bytes");
}).catch(e => { console.error("FAILED:", e); process.exit(1); });
