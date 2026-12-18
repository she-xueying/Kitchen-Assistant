# 厨房助手 V2.0 架构说明

## 1. 架构总览

```
┌────────────────────────────────────────────────────────┐
│ 页面层 pages/     login / index / detail / edit / account │
│ 组件层 components/ RecipeCard / ListPanel / RecipeDetail… │
├────────────────────────────────────────────────────────┤
│ 状态层 store/ (Pinia)                                   │
│   user.js    会话与登录态（restore/login/register/logout）│
│   recipe.js  内置菜谱 + 自定义菜谱 + 设备级管理设置        │
├────────────────────────────────────────────────────────┤
│ 业务层 services/                                        │
│   auth.js    注册 / 登录 / 修改密码（盐 + SHA-256）      │
│   backup.js  菜谱导出 / 导入（校验、图片内联）            │
├────────────────────────────────────────────────────────┤
│ 基础层 utils/ + config/                                 │
│   storage.js  存储抽象（键命名 / JSON / 容错 / 平台驱动） │
│   crypto.js   SHA-256 纯 JS + CSPRNG 随机盐             │
│   validator.js 账户与表单规则                            │
│   image.js    图片选取 / 压缩 / 本地化                   │
│   config/     imageUrl（H5 相对基址 / 小程序 CDN）       │
└────────────────────────────────────────────────────────┘
```

依赖方向严格单向：页面 → store → services → utils。页面不直接读写存储，
所有持久化经 store 沿 services/utils 落盘，便于替换存储实现与全局拦截。

## 2. 数据模型与存储键

与 V1.5 完全兼容（同键名、同 JSON 格式），保证升级后数据无缝继承：

| 键 | 内容 | 作用域 |
| --- | --- | --- |
| `kitchen-assistant:users` | `[{username, salt, passHash, createdAt}]` | 设备 |
| `kitchen-assistant:session` | `{username, at}` | 设备 |
| `kitchen-assistant:custom-recipes:用户名` | 该账户自定义菜谱数组（含 `owner`） | 账户 |
| `kitchen-assistant:deleted-ids` | 已删除内置菜谱 id | 设备 |
| `kitchen-assistant:category-overrides` | 内置菜谱分类覆盖 | 设备 |

菜谱结构（内置与自定义同构）：`id / name / category / difficulty / cookTime /
servings / flavor / dishImage / ingredients[] / steps[] / tips`；
自定义菜另有 `owner / source / createdAt`。

## 3. 安全设计

- **密码**：注册与改密均生成 16 字节随机盐（CSPRNG，回退 Math.random），
  存储 `SHA-256(salt + password)`；登录与改密校验只在哈希上比对；
  导出备份不含账户表；控制台无敏感输出。
- **XSS**：Vue 模板默认 HTML 转义；全站不对用户内容使用 v-html；
  小程序端无 DOM 注入面。
- **导入边界**：`parseBackup` 白名单式重建字段（类型/长度/枚举/图片 data:image 前缀），
  非法结构整体拒绝；导入菜谱重生成 id 并归属当前账户。
- **本地边界**：账户与数据仅存本机，登录页与账户页如实提示
  “清除浏览器数据/卸载重装会删除且无法找回”。

## 4. 性能设计

- **图片**：构建期统一压缩（封面 880px q76 / 步骤 640px q74，255 张约 10MB），
  列表与详情 `lazy-load` 懒加载；小程序端不打包大图（CDN 按需加载）。
- **包体**：H5 产物内联为单 index.html（约 440KB JS+CSS），
  `inlineDynamicImports` 合并路由分包，file:// 直开无网络请求、无 CORS 依赖。
- **渲染**：列表按分类分组计算属性派生，无冗余请求；37 道规模无需虚拟滚动，
  预留了分组数据结构便于后续扩充。
- **启动**：首屏仅恢复会话 + 读取账户菜谱（同步本地读，毫秒级）。

## 5. 扩展点

| 未来需求 | 扩展方式 |
| --- | --- |
| FR-09 智能填充（联网） | services 新增 `smartFill.js`，edit 页注入候选选择 UI；失败回落现有手动路径 |
| 云同步 / 多端同步 | 实现 storage 驱动的远程适配器（同签名 get/set/remove），store 不改 |
| SQLite（App 端） | storage.js 增加 `#ifdef APP-PLUS` 原生驱动分支 |
| 新分类 / 新菜谱 | data/recipes.json 与 CATEGORIES 枚举数据驱动，界面不改 |
| 小程序发布 | 配置 AppID + 图片 CDN 基址，`scripts/build-mp-weixin.sh` 已内置瘦身流程 |

## 6. 三端差异处理

- 条件编译（`#ifdef H5 / MP-WEIXIN`）收敛在 utils 与 services 内部，
  页面与组件保持平台无关。
- 图片寻址：H5 以文档实际 URL 为基址拼接（file:// 与 http 部署均正确）；
  小程序未配置 CDN 时回退占位图。
- 文件导出：H5 走浏览器下载；小程序优先转发文件，降级复制到剪贴板。
- 用户图片：H5 压缩为 dataURL 内联存储；小程序存用户目录文件路径，导出时内联。
