# 厨房助手 V2.2（Vue 3 + uni-app）

离线家常菜谱应用。V2.0 将原单文件 HTML 版重构为 **Vue 3 + uni-app** 架构，
V2.1 补齐上线前合规 P0 三项（隐私同意 / 账户注销 / 版本更新检测），
V2.2 新增差异化价值线 P0 四项（PRD 增补 V2.0 修订 1）：

| 功能 | 说明 |
| --- | --- |
| FR-14 我的冰箱 | 模糊清单（主名 + 可选保质期），三通道录入，临期分级与四维护闭环 |
| FR-15 今晚能做什么 | 本地实时匹配（同义词 40 组 / 常备白名单 / 存疑命中），两层置顶 |
| FR-16 烹饪模式 | 全屏单步大字、长按退出、屏幕常亮、计时器、顺手记一笔 |
| FR-17 本地数据加固 | IndexedDB 镜像互备与一键恢复、版本化迁移、备份提醒 |

一套代码产出三端：

| 端 | 形态 | 说明 |
| --- | --- | --- |
| 安卓 | APK（WebView 壳，versionCode 20） | 与 V1.5 同包名同签名，支持覆盖升级、数据保留 |
| H5 | 静态站点（可 file:// 直开） | 桌面浏览器双击即用，响应式两栏/单栏 |
| 微信小程序 | devtools 工程 | 需配置 AppID 与图片 CDN 后发布（见下文） |

内置功能与 FR-01~FR-07（V1.5）完全对齐，并含菜谱导出/导入（v3 含冰箱库存与做菜记录，兼容 v2）。

## 快速开始

```bash
npm install                # 依赖（Vue3 / uni-app / Pinia / Vite）
npm run build:h5           # 构建 H5 → dist/build/h5（自动内联为单文件 index.html）
npm run dev:h5             # H5 开发调试
```

安卓 APK（需 JDK11 + Android SDK build-tools 34 / platform-34 + ecj.jar）：

```bash
python3 scripts/make-android-assets.py   # H5 产物 → android_app/assets
bash scripts/build-apk.sh                # → android_app/厨房助手V2.2.apk
# SDK / ECJ 位置可用环境变量覆盖：SDK=/path/sdk ECJ=/path/ecj.jar bash scripts/build-apk.sh
# 沙箱回收后重建 SDK：bash /home/z/my-project/scripts/setup_android_sdk.sh
```

微信小程序：

```bash
bash scripts/build-mp-weixin.sh https://your-cdn/kitchen/images
# 构建前自动暂移 255 张菜品图（主包 2MB 限制），仅保留占位图与 logo；
# 菜品图由 VITE_MP_IMAGE_BASE 指向的 CDN 加载。产物 dist/build/mp-weixin。
```

## 目录结构

```
kitchen-uni/
├── src/
│   ├── pages/            login、index（列表+今晚卡片+详情）、detail、edit、account、
│   │                     fridge（我的冰箱）、cook（烹饪模式）、privacy
│   ├── components/      RecipeCard / ListPanel / RecipeDetail / IngredientTable / StepList /
│   │                     TonightCard（今晚能做什么）/ CookChecklist（划掉食材勾选单）/ 
│   │                     AccountChip / GuideModal / PrivacyGate
│   ├── store/            user.js（会话）、recipe.js（菜谱）、inventory.js（冰箱库存/做菜记录/采购）
│   ├── services/         auth.js、backup.js（v3 备份）、mirror.js（FR-17 镜像互备）
│   ├── utils/            storage.js（存储抽象+双写镜像）、match.js（匹配引擎）、
│   │                     ns.js、crypto.js、validator.js、image.js
│   ├── config/           平台配置与图片寻址（imageUrl）
│   ├── data/             recipes.json（37 道内置菜谱）、pantry.js（主名词库/同义词/常备白名单）
│   └── static/images/    255 张压缩菜品图 + 占位图 + logo
├── android_app/          WebView 壳工程（manifest / MainActivity / 图标 / 签名密钥）
├── scripts/              构建、内联、打包、验收脚本
└── vite.config.js        base './' + H5 内联动态导入（file:// 兼容）
```

## 架构与工程规范

详见 [ARCHITECTURE.md](./ARCHITECTURE.md)。要点：

- **分层**：页面 → store（Pinia）→ services → utils（存储/加密）。页面不直接触碰存储。
- **存储抽象**：`utils/storage.js` 统一 `kitchen-assistant:*` 键与 JSON 编解码；
  H5 直连 localStorage（与 V1.5 字节级兼容），小程序走 uni 原生存储。
  未来接 SQLite / 云同步仅需替换驱动，页面与 store 零改动。
- **安全**：密码随机盐 + SHA-256 哈希落盘（纯 JS 实现，三端一致），无明文；
  Vue 模板默认转义，用户内容不使用 v-html；导入备份严格校验字段与图片类型。
- **性能**：图片构建期压缩（封面 880px / 步骤图 640px，总计约 10MB）；
  列表图片懒加载；H5 构建将动态导入合并并内联为单文件（约 440KB），file:// 秒开。
- **扩展**：FR-09 智能填充只需在 services 层新增服务并注入表单页；
  分类为数据驱动枚举；小程序图片走 CDN 基址配置，不改业务代码。

## 验收

```bash
# H5（file:// 直开，与桌面/WebView 行为一致）
node scripts/verify_uni.mjs            # V2.0 主流程 19 项
node scripts/verify_uni_account.mjs    # 账户与数据安全 11 项
# V2.2（FR-14~FR-17 差异化四项）
node /home/z/my-project/scripts/verify_v22.mjs   # 86 项（含 http 环境镜像与备份用例）
```

## 数据与升级

- 存储键与 V2.0/V2.1 完全兼容（`kitchen-assistant:*`），V2.2 新增
  `inventory:<user>` / `cooked-log:<user>` / `shopping-last:<user>` / `schema-version` / `last-backup-at`（懒初始化，旧数据零迁移成本）。
- H5 端 FR-17：主存储（localStorage）之外双写 IndexedDB 镜像；主存储被浏览器
  清理时启动自检弹窗可一键恢复；存储结构版本化（当前 v3，幂等迁移）。
- 安卓版同包名（com.z.kitchenassistant）同签名覆盖安装，账户、菜谱与冰箱库存自动保留。
- 备份文件 v3 含冰箱库存与做菜记录（按名合并导入）；v2 备份文件仍可导入（仅菜谱）。
- 注销账户时同步清除该账户的库存、做菜记录与上次采购（镜像同步删除）。
