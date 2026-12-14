// components/SmartImage.jsx — 图片组件：懒加载 + 缺失/加载失败统一占位图（PRD 表 3-4）
"use client";

import { useState } from "react";

export default function SmartImage({ src, alt = "", eager = false, className = "", placeholderClass = "" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <Placeholder className={placeholderClass || className} />;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}

export function Placeholder({ className = "" }) {
  return (
    <div className={`img-placeholder ${className}`} role="img" aria-label="暂无图片">
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="32" cy="26" r="16" stroke="#C9B7A6" strokeWidth="3" />
        <circle cx="32" cy="26" r="8" stroke="#C9B7A6" strokeWidth="2.5" />
        <path d="M8 52 L18 42 M56 52 L46 42" stroke="#C9B7A6" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
