# 厨房助手 项目源码（V1.5）

离线菜谱应用：**桌面绿色版单文件 HTML + 安卓 WebView 壳 APK**，零服务器、零联网，
数据全部存于本机 localStorage。本包为 V1.5（versionCode 15，FR-01~FR-07）完整源码，
含应用逻辑、37 道菜谱数据、255 张菜品源图、安卓壳工程、构建/打包/验证/PRD 文档全套脚本。

## 一、目录结构

```
厨房助手项目源码V1.5/
├── README.md                 本文件
├── scripts/
│   ├── app_offline.js        ★ 全部应用逻辑（约 2000 行，V1.5 含 FR-07 登录账户体系）
│   ├── app_template.html     单文件 HTML 骨架（__CSS__ / __APP_JS__ 两个注入点）
│   ├── recipes.json          ★ 37 道菜谱数据（CATEGORIES + BUILTIN_RECIPES）
│   ├── build_offline.py      ① 构建：数据+图片压缩 base64 内联 → download/厨房助手.html
│   ├── make_android_assets.py② 安卓 assets（注入手机端上下分栏 CSS）+ 应用图标
│   ├── build_apk.sh          ③ 安卓 APK 构建链（aapt2→ecj→d8→zipalign→apksigner）
│   ├── setup_android_sdk.sh  安卓构建环境安装（SDK build-tools 34 + platform-34 + ecj）
│   ├── package_app.py        ④ 桌面安装包打包（HTML+使用说明+启动脚本 → zip）
│   ├── package_android.py    ④ 安卓安装包打包（APK+安装说明 → zip）
│   ├── android_app/          安卓壳工程（AndroidManifest.xml / MainActivity.java / res 图标 / kitchen.keystore 签名密钥）
│   ├── verify_v15.mjs        V1.5 全量验收（67 项：AC-19~26 登录 + AC-01~18 回归）
│   ├── verify_*.mjs / spot_*.mjs / sha_test.mjs / check_pages.py   各版本验收与抽查脚本
│   ├── recipes_src.mjs / recipes_new_part1~4.mjs / recipes_combined.mjs   菜谱数据源（合成 recipes.json）
│   ├── gen_images*.sh / gen_one.sh / run_gen_seq.sh / prompts_v13.txt    AI 生图管线（菜品图与步骤图）
│   └── generate_prd.js / prd_lib.js / prd_content_part1~3.js + 后处理脚本   PRD 文档生成管线
├── kitchen-assistant/
│   ├── app/globals.css       ★ 全部界面样式（构建时注入模板 __CSS__）
│   ├── app/ layout.jsx / page.jsx、components/、lib/、package.json   早期 Next.js 网页版遗留（非构建链必需，留作参考）
│   └── public/images/        ★ 255 张菜品源图（37 封面 + 218 步骤图）
└── download/                 构建产物输出目录（运行构建后生成）
```

## 二、核心源码导读（scripts/app_offline.js）

- **localStorage 封装**：`loadJson/writeJson`（损坏回退、隐私模式写入失败提示）
- **V1.5 账户体系（FR-07）**：纯 JS SHA-256；存储键 `kitchen-assistant:users`（用户名+随机盐+哈希，
  绝不明文）/ `:session`（登录态）/ `:custom-recipes:用户名`（按账户分键隔离）；
  注册（2-20 字符 / 6-20 位含字母数字）、登录分类提示、退出、修改密码、游客浏览、
  历史菜谱首次登录自动归属（migrateLegacyData）
- **菜谱渲染**：列表分组/筛选、详情（大图/食材表/图文步骤/小贴士）、菜品管理（删除/改分类/找回）
- **数据模型**：recipes.json 中每道菜含 id/name/category/difficulty/cookTime/servings/flavor/
  dishImage(图片文件名)/ingredients[]/steps[]/tips；自定义菜谱同构 + owner/source 字段

## 三、构建链（解压后按序执行，路径已改为包内相对）

```bash
# 环境要求：Python3 + Pillow（pip install pillow）
python3 scripts/build_offline.py          # ① → download/厨房助手.html（桌面绿色版即此单文件）

# 安卓版（另需 JDK11 + Android SDK；首次先用 setup_android_sdk.sh 装环境）
python3 scripts/make_android_assets.py   # ② 生成 android assets 与图标
bash scripts/build_apk.sh                 # ③ → scripts/android_app/厨房助手V1.5.apk
#   SDK / ECJ 位置可用环境变量覆盖：SDK=/path/sdk ECJ=/path/ecj.jar bash scripts/build_apk.sh

# 安装包（可选）
python3 scripts/package_app.py            # ④ → download/厨房助手安装包V1.5.zip
python3 scripts/package_android.py       # ④ → download/厨房助手安卓安装包V1.5.zip
```

## 四、验证（Playwright）

```bash
python3 -m http.server 8099 --directory download   # 先构建出 html 再起服务
# verify_*.mjs 的 playwright import 路径按你本机安装改写后运行：
node scripts/verify_v15.mjs                      # V1.5 全量验收（应 67 项全 PASS）
```

## 五、数据与图片再生成（可选）

- 菜谱数据：`recipes_src.mjs`（9 道原始）+ `recipes_new_part1~4.mjs`（28 道 V1.3 新增）
  → `recipes_combined.mjs` 汇总导出（recipes.json 即其产物）
- 图片：`gen_images*.sh`（附 `prompts_v13.txt` 提示词表）当时经 AI 生图 CLI 批量生成；
  沙箱外环境请把脚本里 `gen()` 内的生图命令替换为你可用的生图工具，文件名与尺寸规格不变即可
- `patch_part*.py`、`extract_*.mjs`、`debug_click.mjs` 等为历史过程脚本（含构建机绝对路径，仅存档）

## 六、签名密钥（重要）

- `scripts/android_app/kitchen.keystore`（PKCS12，alias `kitchenassistant`，口令 `kitchen123`）
- 各版本 APK 必须用同一密钥签名才能覆盖升级；请妥善保管，勿用于其他用途
- 丢失后可用 build_apk.sh 重新生成密钥，但已装用户需卸载重装才能升级

## 七、PRD 文档管线（可选）

```bash
npm install docx                     # Node 端 docx 库（generate_prd.js 依赖）
node scripts/generate_prd.js          # → download/…PRD_V1.5.docx
python3 scripts/postprocess_prd.py download/厨房助手软件产品需求文档PRD_V1.5.docx
python3 scripts/fix_field_runs.py <docx> && python3 scripts/fix_toc_dup.py <docx>
# soffice 转 PDF → python3 scripts/patch_toc_pages.py <docx> <pdf> 3   （详见各脚本头注释）
node scripts/generate_prd_addendum.js # V1.6/V1.7 增补文档（FR-08/FR-09 规划稿）
```

## 八、版本与需求对应

- V1.5 = FR-01~07（FR-07 本地离线账户体系）；V1.4 = FR-06 菜品管理；V1.3 = 37 道；V1.2/V1.1 = 基础浏览
- FR-08（录入减负）/ FR-09（智能填充）为规划稿，见《PRD 增补 V1.6-V1.7》文档（待评审）
- 需求文档：厨房助手软件产品需求文档 PRD_V1.5（随软件交付包分发）
