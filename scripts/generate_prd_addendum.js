// generate_prd_addendum.js — PRD 增补文档装配（FR-08 / FR-09 规划稿）
const fs = require("fs");
const L = require("./prd_lib");
const {
  Document, Packer, Paragraph, TextRun,
  Header, Footer, PageNumber, NumberFormat,
  AlignmentType, SectionType,
  COVER, P, buildCoverR4,
} = L;
const { sec1, sec2, sec3, sec4, sec5, sec6 } = require("./addendum_content");

const OUT = require("path").join(__dirname, "..", "download", "厨房助手软件产品需求文档PRD增补V1.6-V1.7.docx");

const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

function makeHeader() {
  return new Header({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 0, line: 240 },
      border: { bottom: { style: "single", size: 2, color: "DDD0C8", space: 4 } },
      children: [new TextRun({
        text: "厨房助手软件产品需求文档（PRD）增补",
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

const coverConfig = {
  title: "厨房助手软件产品需求文档增补",
  subtitle: "菜谱录入减负与智能填充 · FR-08 / FR-09 规划稿",
  englishLabel: "PRD ADDENDUM",
  metaLines: [
    "对应主文档：PRD V1.5（FR-07 已随 V1.5 软件交付）",
    "覆盖版本：V1.6（FR-08 纯离线）/ V1.7（FR-09 可选联网）",
    "编写日期：2026 年 12 月 15 日",
    "文档状态：待评审（确认后合入主 PRD）",
  ],
  footerLeft: "厨房助手项目组",
  footerRight: "Kitchen Assistant · PRD Addendum",
  palette: COVER,
};

const bodyChildren = [
  ...sec1(), ...sec2(), ...sec3(), ...sec4(), ...sec5(), ...sec6(),
];

const doc = new Document({
  creator: "厨房助手项目组",
  title: "厨房助手软件产品需求文档增补 V1.6-V1.7",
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
  sections: [
    // 第 1 节：封面（页边距 0，无页眉页脚）
    {
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR4(coverConfig),
    },
    // 第 2 节：正文（阿拉伯页码，从 1 起）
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
  fs.mkdirSync(require("path").dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log("WROTE", OUT, buf.length, "bytes");
}).catch(e => { console.error("FAILED:", e); process.exit(1); });
