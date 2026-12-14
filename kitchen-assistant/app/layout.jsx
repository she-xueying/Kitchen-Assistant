// app/layout.jsx — 厨房助手（PRD V1.1）：元数据与全局样式
import "./globals.css";

export const metadata = {
  title: "厨房助手 · 家常菜谱",
  description: "默认内置红烧肉、红烧猪蹄、麻辣香锅、麻辣烫 4 道菜谱，点击查看食材与详细步骤；支持录入自己的菜谱。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
