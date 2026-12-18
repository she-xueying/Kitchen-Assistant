<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { useUserStore } from './store/user'
import { useRecipeStore } from './store/recipe'
import { getItem, setItem } from './utils/storage'
import { mirrorSelfCheck, migrateSchema } from './services/mirror'

onLaunch(() => {
  // FR-17：存储结构版本化迁移（幂等；v3 = V2.2 新增库存等键，懒初始化无需搬运）
  migrateSchema(
    (k, f) => getItem(k, f),
    (k, v) => setItem(k, v),
  )
  const user = useUserStore()
  user.restore()
  const recipes = useRecipeStore()
  recipes.loadFor(user.sessionUser)
  // FR-17：启动自检（主存储 vs IndexedDB 镜像）；非 H5 为 no-op
  // #ifdef H5
  mirrorSelfCheck().catch(() => {})
  // #endif
})
</script>

<style>
/* ═══ 厨房助手 V2.0 全局样式（自 V1.5 globals.css 1:1 迁移）═══
   暖橙美食风：#E8542F 主色 / 奶白背景 / 圆角卡片 / 左列表右详情 */
:root, page {
  --primary: #E8542F;
  --page-bg: #FFF9F2;
  --card-bg: #FFFFFF;
  --text-main: #3D2B1F;
  --text-sub: #9A8878;
  --line: #F0E2D6;
  --selected-bg: #FCEDE6;
  --err: #C0392B;
  --radius: 12px;
  --left-w: 320px;
}

page, body, uni-page-body {
  background: var(--page-bg);
  color: var(--text-main);
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif;
  font-size: 15px;
  line-height: 1.65;
}
view, text, image, input, textarea, scroll-view { box-sizing: border-box; }
image { display: block; }

/* ── 主界面分栏（浏览器：左菜品导航 + 右当前菜品详情） ── */
.app-shell { display: flex; height: 100vh; }
/* 手机版（安卓 WebView / 小程序）：单列列表，详情走独立页 */
.app-shell.solo { flex-direction: column; height: auto; min-height: 100vh; }
.app-shell.solo .left-panel { width: 100%; border-right: none; }
.app-shell.solo .recipe-list { flex: none; height: 56vh; }
.left-panel {
  width: var(--left-w);
  flex: none;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--line);
  background: var(--card-bg);
}
.brand { padding: 18px 20px 14px; border-bottom: 1px solid var(--line); }
.brand-title { font-size: 19px; font-weight: 700; letter-spacing: 1px; display: flex; align-items: center; }
.brand-flame { width: 20px; height: 20px; margin-right: 6px; }
.brand-sub { font-size: 12px; color: var(--text-sub); margin-top: 2px; }

/* ── 分类筛选条 ── */
.cat-bar { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px 16px 4px; }
.cat-btn {
  border: 1.5px solid var(--line);
  background: var(--card-bg);
  color: var(--text-sub);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 13px;
  line-height: 1.4;
}
.cat-btn.active { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 700; }
.cat-group { display: flex; flex-direction: column; gap: 10px; }
.cat-group-title {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: 13px; font-weight: 700; color: var(--text-sub);
  border-bottom: 1px dashed var(--line); padding: 2px 2px 6px;
}
.cat-group-title .cnt { font-weight: 400; font-size: 12px; }
.cat-empty {
  text-align: center; color: var(--text-sub); font-size: 14px; padding: 40px 0;
  background: #FFFDF9; border: 1.5px dashed var(--line); border-radius: var(--radius);
}

.recipe-list { flex: 1; min-height: 0; padding: 16px; }
.recipe-card {
  display: flex; align-items: center; gap: 12px; padding: 10px; margin-bottom: 12px;
  background: var(--card-bg); border: 1.5px solid var(--line); border-radius: var(--radius);
}
.recipe-card.selected { background: var(--selected-bg); border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
.recipe-thumb { width: 60px; height: 60px; border-radius: 8px; flex: none; background: var(--line); }
.recipe-card-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.recipe-card-name {
  font-size: 17px; font-weight: 700;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.badge-custom {
  display: inline-block; font-size: 11px; font-weight: 600; color: #B8472B;
  background: #FDEAE0; border: 1px solid #F3C9B8; border-radius: 999px;
  padding: 1px 8px; margin-left: 6px; vertical-align: 2px;
}
.recipe-card-meta { font-size: 12.5px; color: var(--text-sub); display: flex; gap: 10px; flex-wrap: wrap; }

.add-btn {
  margin: 0 16px 14px; padding: 11px 0; text-align: center;
  border: 1.5px dashed #E0A98F; border-radius: var(--radius);
  background: #FFFDF9; color: var(--primary); font-size: 15px; font-weight: 600;
}

/* ── 右侧详情区 ── */
.right-col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.detail-panel { flex: 1; min-height: 0; padding: 24px 28px 40px; }
.detail-hero {
  width: 100%; aspect-ratio: 3 / 2; max-height: 300px;
  border-radius: var(--radius); background: var(--line);
}
.detail-head { margin-top: 18px; }
.detail-title { font-size: 23px; font-weight: 800; }
.detail-flavor { color: var(--text-sub); font-size: 14.5px; margin-top: 3px; }
.tag-row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.tag { font-size: 12.5px; color: #A64A28; background: #FDEAE0; border-radius: 999px; padding: 3px 12px; }
.tag.cat-tag { background: var(--primary); color: #fff; font-weight: 600; }

.section-title { font-size: 17px; font-weight: 700; margin: 26px 0 12px; display: flex; align-items: center; gap: 8px; }
.section-title::before { content: ""; width: 5px; height: 18px; background: var(--primary); border-radius: 3px; }

/* 食材清单（view 表格：小程序兼容） */
.ing-table { background: var(--card-bg); border-radius: 10px; overflow: hidden; box-shadow: 0 0 0 1px var(--line); font-size: 14.5px; }
.ing-head { display: flex; background: #FDEAE0; color: #A64A28; font-weight: 700; }
.ing-head .c1, .ing-row .c1 { flex: 1.2; padding: 9px 14px; }
.ing-head .c2, .ing-row .c2 { flex: 1; padding: 9px 14px; }
.ing-head .c3, .ing-row .c3 { flex: 1.3; padding: 9px 14px; }
.ing-row { display: flex; border-top: 1px solid var(--line); }
.ing-row .c2 { font-variant-numeric: tabular-nums; white-space: nowrap; }
.ing-row .muted { color: var(--text-sub); }

/* 烹饪步骤：编号 + 左图右文 */
.step-item {
  display: flex; gap: 14px; align-items: flex-start;
  background: var(--card-bg); border: 1px solid var(--line);
  border-radius: var(--radius); padding: 14px 16px; margin-bottom: 12px;
}
.step-no {
  flex: none; width: 28px; height: 28px; border-radius: 50%;
  background: var(--primary); color: #fff; font-weight: 700; font-size: 14px;
  display: flex; align-items: center; justify-content: center; margin-top: 2px;
}
.step-img { flex: none; width: 160px; height: 120px; border-radius: 8px; background: var(--line); }
.step-text { flex: 1; min-width: 0; font-size: 15px; line-height: 1.7; padding-top: 2px; }

/* 小贴士 */
.tips-box {
  background: #FFF3E8; border: 1px solid #F3D8C2; border-left: 4px solid var(--primary);
  border-radius: 10px; padding: 13px 16px; font-size: 14.5px; color: #7A5638;
}
.tips-title { color: var(--primary); font-weight: 700; }

/* ── FR-10 视频教程按钮（食材清单与烹饪步骤之间） ── */
.video-box { margin: 14px 0 2px; }
.video-btn {
  display: flex; align-items: center; gap: 10px;
  background: linear-gradient(135deg, #FF6B47 0%, #E8542F 60%, #D9401F 100%);
  color: #fff; border-radius: var(--radius); padding: 12px 18px;
  box-shadow: 0 4px 14px rgba(232, 84, 47, 0.28);
}
.video-play {
  flex: none; width: 30px; height: 30px; border-radius: 50%;
  background: rgba(255, 255, 255, 0.22); display: flex; align-items: center; justify-content: center;
  font-size: 14px;
}
.video-btn-text { flex: 1; font-size: 15.5px; font-weight: 700; letter-spacing: 1px; }
.video-src {
  flex: none; font-size: 11.5px; color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.18); border-radius: 999px; padding: 2px 10px;
}
.video-note { font-size: 12px; color: var(--text-sub); line-height: 1.6; margin-top: 7px; padding-left: 2px; }
/* 链接管理输入行（菜品管理区内） */
.video-input { flex: 1; min-width: 200px; padding: 8px 10px; font-size: 13px; }
.video-save { padding: 8px 14px; font-size: 13px; flex: none; }
@media (max-width: 720px) {
  .video-btn { padding: 10px 14px; }
  .video-btn-text { font-size: 14.5px; }
  .video-play { width: 26px; height: 26px; font-size: 12.5px; }
  .video-note { font-size: 11px; }
}

/* ── 菜品管理区 ── */
.manage-box { border: 1.5px solid var(--line); border-radius: var(--radius); background: var(--card-bg); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.manage-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.manage-label { font-size: 13px; font-weight: 700; color: var(--text-sub); }
.manage-note { color: var(--text-sub); font-size: 12.5px; line-height: 1.6; }
.btn-mini, .btn-ghost-mini, .btn-danger {
  border-radius: 999px; padding: 8px 18px; font-size: 13.5px; font-weight: 700; text-align: center;
}
.btn-mini { background: var(--primary); color: #fff; }
.btn-ghost-mini { background: var(--card-bg); color: var(--text-sub); border: 1.5px solid var(--line); }
.btn-danger { background: #D94040; color: #fff; }
.manage-lock {
  background: #FFF3E0; border: 1px solid #F3D9A0; color: #8A5A00;
  font-size: 12.5px; line-height: 1.65; border-radius: 8px; padding: 9px 12px;
}

/* ── 通用按钮 ── */
.btn-primary, .btn-ghost {
  padding: 10px 26px; border-radius: 999px; font-size: 15px; font-weight: 700; text-align: center;
}
.btn-primary { background: var(--primary); color: #fff; }
.btn-ghost { background: var(--card-bg); color: var(--text-sub); border: 1.5px solid var(--line); }

/* ── 录入表单 ── */
.form-wrap { max-width: 720px; }
.form-title { font-size: 21px; font-weight: 800; margin: 4px 0; }
.form-sub { color: var(--text-sub); font-size: 13.5px; margin-bottom: 18px; }
.field { margin-bottom: 16px; }
.field-label { font-size: 14px; font-weight: 700; margin-bottom: 7px; display: flex; }
.field-label .req { color: var(--primary); margin-left: 2px; }
.input, .select-box, .textarea {
  width: 100%; border: 1.5px solid var(--line); border-radius: 8px;
  background: var(--card-bg); padding: 9px 12px; font-size: 14.5px; color: var(--text-main);
}
.input.err, .textarea.err { border-color: #D94040; background: #FFF6F4; }
.textarea { min-height: 70px; line-height: 1.6; width: 100%; }
.row-2 { display: flex; gap: 14px; }
.row-2 .field { flex: 1; }
.select-box { display: flex; align-items: center; justify-content: space-between; }
.select-box .ph { color: var(--text-sub); }

.ing-row-edit, .step-row-edit { display: flex; gap: 8px; margin-bottom: 10px; align-items: flex-start; }
.ing-row-edit .input { flex: 1.2; }
.ing-row-edit .amount-wrap { flex: 1; display: flex; gap: 6px; }
.ing-row-edit .amount-wrap .input { flex: 1; min-width: 0; }
.ing-row-edit .amount-wrap .select-box { width: 86px; flex: none; padding: 9px 8px; font-size: 13px; }
.ing-row-edit .input.note { flex: 1.3; }
.icon-btn {
  flex: none; width: 34px; height: 38px; border: 1.5px solid var(--line); border-radius: 8px;
  background: var(--card-bg); color: #A08060; font-size: 17px; line-height: 34px; text-align: center;
}
.mini-add { color: var(--primary); font-size: 13.5px; font-weight: 700; padding: 2px 0; }

/* 选项胶囊（分类 / 难度单选） */
.chip-group { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  border: 1.5px solid var(--line); border-radius: 999px; padding: 6px 16px;
  font-size: 13.5px; color: var(--text-sub); background: var(--card-bg); text-align: center;
}
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 700; }

.step-textarea { flex: 1; min-height: 60px; }
.step-img-thumb, .step-img-upload { flex: none; width: 96px; height: 72px; border-radius: 8px; }
.step-img-thumb { background: #F6ECE1; border: 1px solid var(--line); }
.step-img-upload {
  border: 1.5px dashed #E0A98F; background: #FFFDF9; color: var(--primary); font-size: 12px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
}
.hero-upload {
  width: 210px; height: 140px; border: 1.5px dashed #E0A98F; border-radius: var(--radius);
  background: #FFFDF9; color: var(--primary); font-size: 13px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
}
.hero-preview { width: 210px; height: 140px; border-radius: var(--radius); }
.form-actions { display: flex; gap: 12px; margin-top: 22px; }
.form-error { background: #FFF1EF; border: 1px solid #F3BDB4; color: #C22B1E; font-size: 13.5px; border-radius: 8px; padding: 8px 12px; margin-top: 14px; }
.storage-note { color: var(--text-sub); font-size: 12.5px; margin-top: 14px; }

/* ── 登录 / 注册 ── */
.auth-view {
  min-height: 100vh; background: var(--page-bg);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 16px; padding: 28px 16px;
}
.auth-card {
  width: 380px; max-width: 100%;
  background: var(--card-bg); border: 1px solid var(--line); border-radius: var(--radius);
  box-shadow: 0 6px 24px rgba(61, 43, 31, 0.07);
  padding: 30px 34px 26px;
}
.auth-logo { display: flex; justify-content: center; }
.auth-flame { width: 32px; height: 32px; }
.auth-name { text-align: center; font-size: 21px; font-weight: 800; letter-spacing: 2px; margin-top: 4px; }
.auth-tag { text-align: center; color: var(--text-sub); font-size: 12px; margin: 3px 0 22px; }
.auth-field { margin-bottom: 15px; }
.auth-label { font-size: 13px; font-weight: 700; margin-bottom: 6px; display: flex; }
.auth-input-wrap { position: relative; }
.auth-input {
  width: 100%; height: 40px; border: 1.5px solid var(--line); border-radius: 8px;
  background: var(--card-bg); padding: 0 42px 0 12px; font-size: 14.5px; color: var(--text-main);
}
.auth-input.err { border-color: var(--err); background: #FFF6F4; }
.auth-eye {
  position: absolute; right: 3px; top: 50%; transform: translateY(-50%);
  width: 34px; height: 30px; color: var(--text-sub); font-size: 12px;
  display: flex; align-items: center; justify-content: center;
}
.auth-hint { font-size: 12.5px; color: var(--text-sub); margin-top: 5px; line-height: 1.5; }
.auth-hint.err { color: var(--err); }
.auth-error { color: var(--err); font-size: 13px; line-height: 1.5; margin: 2px 0 8px; min-height: 20px; }
.btn-auth {
  width: 100%; height: 42px; border-radius: 999px; background: var(--primary); color: #fff;
  font-size: 15.5px; font-weight: 700; letter-spacing: 6px; text-indent: 6px;
  display: flex; align-items: center; justify-content: center; margin-top: 6px;
}
.auth-switch { text-align: center; margin-top: 14px; font-size: 13px; color: var(--text-sub); }
.auth-link { color: var(--primary); font-weight: 600; }
.guest-entry { text-align: center; margin-top: 10px; }
.guest-link { color: var(--text-sub); font-size: 14px; padding: 6px 10px; }
.auth-notice { width: 380px; max-width: 100%; color: var(--text-sub); font-size: 12px; line-height: 1.65; text-align: center; }

/* ── 顶栏账户区 ── */
.topbar {
  flex: none; display: flex; align-items: center; justify-content: flex-end;
  padding: 9px 24px; border-bottom: 1px solid var(--line); background: var(--card-bg);
}
.account-area { position: relative; }
.account-chip { display: flex; align-items: center; gap: 8px; padding: 4px 10px; border-radius: 999px; }
.avatar {
  width: 28px; height: 28px; border-radius: 50%; background: var(--primary); color: #fff;
  font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex: none;
}
.avatar.guest { background: #C9B7A6; }
.account-name { font-size: 13.5px; font-weight: 600; max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.account-caret { color: var(--text-sub); font-size: 11px; }
.account-menu {
  position: absolute; right: 0; top: calc(100% + 8px); z-index: 40;
  background: var(--card-bg); border: 1px solid var(--line); border-radius: 10px;
  box-shadow: 0 8px 24px rgba(61, 43, 31, 0.13); min-width: 148px; padding: 6px;
}
.account-menu .menu-item { font-size: 13.5px; color: var(--text-main); padding: 8px 12px; border-radius: 7px; }
.guest-actions { display: flex; gap: 8px; align-items: center; }
.guest-tag { font-size: 13px; color: var(--text-sub); margin-right: 2px; }
.link-btn {
  border: 1.5px solid var(--line); background: var(--card-bg); color: var(--text-sub);
  border-radius: 999px; padding: 4px 16px; font-size: 13px; text-align: center;
}
.link-btn.primary { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 600; }

/* ── 弹窗 ── */
.modal-overlay {
  position: fixed; left: 0; right: 0; top: 0; bottom: 0; z-index: 100;
  background: rgba(61, 43, 31, 0.38);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
/* 登录页底部告知区中的政策链接（FR-11） */
.pp-link-login { color: var(--primary); font-weight: 700; padding: 0 2px; }
.modal-card {
  width: 410px; max-width: 100%; background: var(--card-bg); border-radius: var(--radius);
  box-shadow: 0 12px 40px rgba(61, 43, 31, 0.2); padding: 24px 28px 22px;
}
.modal-title { font-size: 17px; font-weight: 800; margin-bottom: 8px; }
.modal-text { color: var(--text-sub); font-size: 13.5px; line-height: 1.7; margin-bottom: 14px; }
.modal-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 6px; }
.btn-modal { border-radius: 999px; padding: 9px 22px; font-size: 13.5px; font-weight: 700; text-align: center; }
.btn-modal.primary { background: var(--primary); color: #fff; }
.btn-modal.ghost { background: var(--card-bg); color: var(--text-sub); border: 1.5px solid var(--line); }

/* ── 账户页 ── */
.account-page { padding: 16px; display: flex; flex-direction: column; gap: 14px; }
.acc-card { background: var(--card-bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; }
.acc-card .section-title { margin-top: 0; }
.acc-head { display: flex; align-items: center; gap: 14px; }
.avatar.big { width: 52px; height: 52px; font-size: 22px; }
.acc-name { font-size: 18px; font-weight: 800; }
.acc-sub { font-size: 12.5px; color: var(--text-sub); margin-top: 2px; }
.acc-note { font-size: 13px; color: var(--text-sub); line-height: 1.7; }
.acc-actions { display: flex; gap: 10px; margin-top: 12px; }
.btn-logout {
  margin: 6px 0 24px; padding: 11px 0; text-align: center; border-radius: 999px;
  background: var(--card-bg); color: #C0392B; border: 1.5px solid #F3BDB4; font-size: 15px; font-weight: 700;
}
.acc-error { color: var(--err); font-size: 13px; margin-top: 8px; min-height: 18px; }

/* ── 编辑页容器 ── */
.edit-page { padding: 20px 20px 40px; }

/* ── 详情独立页（移动端） ── */
.detail-page { padding: 16px 16px 40px; }

/* ── 移动端顶栏（index 移动布局） ── */
.m-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: var(--card-bg); border-bottom: 1px solid var(--line);
}
.brand-mini { display: flex; align-items: center; font-size: 17px; font-weight: 700; letter-spacing: 1px; }
.brand-mini .brand-flame { width: 18px; height: 18px; }

/* ── 窄屏压缩（V1.5 规范：<1280px 左栏 240px） ── */
@media (max-width: 1279px) {
  :root, page { --left-w: 240px; }
  .detail-panel { padding: 18px 18px 32px; }
  .recipe-thumb { width: 48px; height: 48px; }
  .recipe-list { padding: 12px; }
  .step-img { width: 132px; height: 99px; }
  .cat-bar { padding: 10px 12px 2px; gap: 5px; }
  .cat-btn { padding: 3px 9px; font-size: 12px; }
  .topbar { padding: 8px 18px; }
  .account-name { max-width: 110px; }
}

/* ── 窄窗分栏（≤720px 浏览器）：左栏收窄至 208px，右栏详情紧凑化 ── */
@media (max-width: 720px) {
  :root, page { --left-w: 208px; }
  .cat-bar { padding: 8px 12px 2px; }
  .cat-btn { padding: 3px 10px; font-size: 12px; }
  .recipe-card { padding: 8px; gap: 9px; margin-bottom: 9px; }
  .recipe-thumb { width: 44px; height: 44px; }
  .recipe-card-name { font-size: 15px; }
  .recipe-card-meta { font-size: 11.5px; }
  .add-btn { margin: 0 12px 10px; padding: 9px 0; font-size: 14px; }
  .detail-panel { padding: 14px 14px 28px; }
  .detail-page { padding: 14px 14px 28px; }
  .detail-page .detail-hero { max-height: 200px; }
  .detail-title { font-size: 19px; }
  .tag { font-size: 11.5px; padding: 2px 9px; }
  .section-title { font-size: 15px; margin: 20px 0 10px; }
  .ing-table { font-size: 13.5px; }
  .ing-head .c1, .ing-row .c1 { padding: 7px 9px; }
  .ing-head .c2, .ing-row .c2 { padding: 7px 9px; }
  .ing-head .c3, .ing-row .c3 { padding: 7px 9px; }
  .step-item { padding: 10px 11px; gap: 10px; }
  .step-no { width: 24px; height: 24px; font-size: 12px; }
  .step-img { width: 104px; height: 78px; }
  .step-text { font-size: 13.5px; }
  .tips-box { font-size: 13.5px; }
  .form-wrap { max-width: 100%; }
  .row-2 { flex-direction: column; gap: 0; }
  .hero-upload, .hero-preview { width: 150px; height: 100px; }
  .ing-row-edit { flex-wrap: wrap; }
  .ing-row-edit .input.name { flex: 1 1 100%; }
  .ing-row-edit .amount-wrap { flex: 1 1 55%; }
  .ing-row-edit .input.note { flex: 1 1 55%; }
  .icon-btn { width: 30px; height: 34px; line-height: 30px; }
  .form-title { font-size: 18px; }
  .auth-view { padding: 16px 12px; gap: 12px; }
  .auth-card { width: 100%; padding: 22px 20px 18px; }
  .auth-notice { width: 100%; }
  .btn-auth { height: 44px; }
  .modal-card { width: 100%; padding: 18px 16px; }
  .account-page { padding: 12px; }
}

/* ── 超窄窗分栏（≤560px 浏览器）：左栏 172px 极简导航。
   注意：规则一律限定在 .app-shell.dual / .detail-panel（分栏容器）内，
   避免影响安卓壳与小程序的手机版式（solo 模板不套这些容器） ── */
@media (max-width: 560px) {
  :root, page { --left-w: 172px; }
  .app-shell.dual .brand { padding: 12px 12px 8px; }
  .app-shell.dual .brand-title { font-size: 16px; }
  .app-shell.dual .brand-sub { font-size: 10px; }
  .app-shell.dual .cat-bar { padding: 8px 10px 2px; gap: 4px; }
  .app-shell.dual .cat-btn { padding: 2px 8px; font-size: 11.5px; }
  .app-shell.dual .recipe-list { padding: 10px; }
  .app-shell.dual .recipe-card { padding: 6px; gap: 8px; margin-bottom: 8px; }
  .app-shell.dual .recipe-thumb { width: 34px; height: 34px; }
  .app-shell.dual .recipe-card-name { font-size: 14px; }
  .app-shell.dual .recipe-card-meta { font-size: 10.5px; gap: 6px; }
  .app-shell.dual .add-btn { margin: 0 10px 8px; padding: 8px 0; font-size: 13px; }
  .app-shell.dual .topbar { padding: 6px 12px; }
  .app-shell.dual .account-name { max-width: 90px; }
  .detail-panel { padding: 12px 12px 24px; }
  .detail-panel .detail-title { font-size: 17px; }
  .detail-panel .detail-flavor { font-size: 13px; }
  .detail-panel .tag { font-size: 11px; padding: 2px 8px; }
  .detail-panel .section-title { font-size: 14px; margin: 16px 0 8px; }
  .detail-panel .step-img { width: 96px; height: 72px; }
  .detail-panel .step-text { font-size: 12.5px; }
  /* 食材表：右栏过窄时备注列独占一行，避免竖排换行 */
  .detail-panel .ing-head, .detail-panel .ing-row { flex-wrap: wrap; }
  .detail-panel .ing-head .c3, .detail-panel .ing-row .c3 { flex: 1 1 100%; }
  .detail-panel .ing-row .c1 { flex: 1.6; }
  .detail-panel .ing-row .c2 { flex: 1; }
  .detail-panel .ing-row .c3 { padding-top: 0; color: var(--text-sub); font-size: 12px; }
  .detail-panel .ing-table { font-size: 12.5px; }
  .detail-panel .ing-head .c1, .detail-panel .ing-row .c1 { padding: 6px 8px; }
  .detail-panel .ing-head .c2, .detail-panel .ing-row .c2 { padding: 6px 8px; }
  .detail-panel .ing-head .c3, .detail-panel .ing-row .c3 { padding: 0 8px 6px; }
}

/* ═════════ V2.2 新增（FR-14 ~ FR-17）═════════ */

/* ── FR-17 备份提醒卡 ── */
.acc-card.backup-due { border-color: #E0B96A; background: #FFFBF0; }
.acc-card.backup-due .section-title::before { background: #D9A03C; }

/* ── FR-15 今晚能做什么卡片 ── */
.tonight-card {
  margin: 10px 14px 4px; padding: 11px 13px 12px;
  background: var(--card-bg); border: 1.5px solid var(--line); border-radius: var(--radius);
}
.tonight-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.tonight-title { font-size: 15px; font-weight: 800; color: var(--text-main); display: flex; flex-direction: column; }
.tonight-sub { font-size: 10.5px; color: var(--text-sub); font-weight: 400; margin-top: 1px; }
.tonight-link { font-size: 12.5px; color: var(--primary); font-weight: 700; flex: none; padding: 2px 0; }
.tonight-guide { margin-top: 8px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.guide-text { flex: 1; min-width: 140px; font-size: 12px; color: var(--text-sub); line-height: 1.6; }
.guide-btn {
  flex: none; background: var(--primary); color: #fff; font-size: 12px; font-weight: 700;
  border-radius: 999px; padding: 6px 14px;
}
.tonight-layer { margin-top: 8px; }
.layer-label { font-size: 12px; font-weight: 700; color: var(--text-sub); margin-bottom: 5px; }
.layer-label.ok { color: #1F8A4C; }
.tonight-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.t-chip {
  display: flex; align-items: center; gap: 4px; max-width: 100%;
  border: 1px solid var(--line); border-radius: 999px; padding: 4px 10px;
  background: #FFFDF9; font-size: 12.5px;
}
.t-chip.lv1 { border-color: #BFE0CD; background: #F0FAF4; }
.t-chip.lv2 { border-color: #F3D8C2; background: #FFF6EF; }
.t-name { font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
.t-miss { font-size: 11px; color: #A06A3A; white-space: nowrap; }
.t-flag { flex: none; font-size: 10px; border-radius: 999px; padding: 1px 6px; font-weight: 600; }
.t-flag.soon { background: #FDEAE0; color: #C0392B; }
.t-flag.unsure { background: #FFF3D6; color: #9C6B00; }
.tonight-unsure { margin-top: 8px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.unsure-text { flex: 1; font-size: 11.5px; color: #9C6B00; min-width: 120px; }
.unsure-btn { flex: none; background: #FFF3D6; color: #9C6B00; font-size: 11.5px; font-weight: 700; border-radius: 999px; padding: 3px 10px; }
.unsure-btn.look { background: var(--card-bg); border: 1px solid var(--line); color: var(--text-sub); }

/* ── FR-15 详情页库存匹配条 ── */
.match-bar {
  margin: 14px 0 0; padding: 10px 13px;
  background: #F0FAF4; border: 1px solid #BFE0CD; border-radius: 10px;
}
.match-line { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.match-text { font-size: 14px; font-weight: 700; color: #1F6A45; }
.match-flag { flex: none; font-size: 11.5px; color: #9C6B00; background: #FFF3D6; border-radius: 999px; padding: 3px 10px; font-weight: 700; }
.match-note { font-size: 11px; color: #6B8F7B; margin-top: 5px; line-height: 1.5; }
.ing-table .ing-row.row-have .c1 { color: #1F8A4C; }
.ing-table .ing-row.row-miss .c1 { color: var(--err); font-weight: 700; }
.ing-table .ing-row.row-unsure .c1 { color: #9C6B00; }
.ing-table .ing-row.row-miss, .ing-table .ing-row.row-have, .ing-table .ing-row.row-unsure { cursor: pointer; }
.ing-mark { font-weight: 800; margin-right: 4px; }
.ing-mark.mark-have { color: #1F8A4C; }
.ing-mark.mark-miss { color: var(--err); }
.ing-mark.mark-unsure { color: #9C6B00; }
.ing-tag { display: inline-block; font-size: 10.5px; border-radius: 999px; padding: 1px 7px; margin-left: 6px; vertical-align: 1px; }
.ing-tag.tag-pantry { background: #EEF0F2; color: #7A8894; }
.ing-tag.tag-unsure { background: #FFF3D6; color: #9C6B00; }
.ing-tag.tag-soon { background: #FDEAE0; color: #C0392B; }

/* ── FR-16 烹饪模式入口（详情页步骤区下方） ── */
.cook-entry { margin: 2px 0 8px; }
.cook-entry-btn {
  background: linear-gradient(135deg, #FF6B47 0%, #E8542F 60%, #D9401F 100%);
  color: #fff; border-radius: var(--radius); padding: 13px 18px;
  font-size: 16px; font-weight: 800; letter-spacing: 1px; text-align: center;
  box-shadow: 0 4px 14px rgba(232, 84, 47, 0.26);
}
.cook-entry-note { font-size: 11.5px; color: var(--text-sub); text-align: center; margin-top: 6px; }

/* ── FR-14 我的冰箱页 ── */
.fridge-page { padding: 14px 14px 40px; }
.guest-panel {
  margin-top: 8vh; display: flex; flex-direction: column; align-items: center; gap: 10px;
  background: var(--card-bg); border: 1.5px dashed #E0A98F; border-radius: var(--radius);
  padding: 34px 22px; text-align: center;
}
.guest-icon { font-size: 34px; }
.guest-title { font-size: 18px; font-weight: 800; }
.guest-text { font-size: 13px; color: var(--text-sub); line-height: 1.7; max-width: 420px; }
.guest-btn { background: var(--primary); color: #fff; font-size: 14px; font-weight: 700; border-radius: 999px; padding: 8px 30px; margin-top: 6px; }
.fridge-head { background: var(--card-bg); border: 1.5px solid var(--line); border-radius: var(--radius); padding: 14px 16px; }
.fridge-title-row { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.fridge-title { font-size: 20px; font-weight: 800; }
.fridge-sub { font-size: 12px; color: var(--text-sub); }
.fridge-stats { display: flex; gap: 8px; margin-top: 6px; flex-wrap: wrap; }
.stat { font-size: 11.5px; color: var(--text-sub); background: #FFFDF9; border: 1px solid var(--line); border-radius: 999px; padding: 2px 10px; }
.stat.soon { color: #C0392B; border-color: #F3C4BC; background: #FFF2EF; }
.stat.unsure { color: #9C6B00; border-color: #EBD9A8; background: #FFF9E8; }
.fridge-actions { display: flex; gap: 10px; margin-top: 10px; }
.btn-small { padding: 8px 16px; font-size: 13.5px; border-radius: 999px; }
.pantry-switch {
  display: flex; align-items: center; gap: 10px; margin: 10px 0 2px;
  background: var(--card-bg); border: 1.5px solid var(--line); border-radius: 10px; padding: 9px 12px;
}
.switch-dot { flex: none; width: 38px; height: 22px; border-radius: 999px; background: #D9CBBE; position: relative; transition: background 0.2s; }
.switch-dot::after {
  content: ""; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; transition: left 0.2s;
}
.switch-dot.on { background: var(--primary); }
.switch-dot.on::after { left: 19px; }
.switch-text { font-size: 12.5px; color: var(--text-sub); line-height: 1.5; }
.filter-bar { display: flex; gap: 8px; margin: 10px 0 8px; flex-wrap: wrap; }
.inv-list { display: flex; flex-direction: column; gap: 8px; }
.inv-item {
  display: flex; align-items: center; gap: 10px;
  background: var(--card-bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px;
}
.inv-item.stale { opacity: 0.62; background: #FAFAF8; }
.inv-main { flex: 1; min-width: 0; }
.inv-name { font-size: 15.5px; font-weight: 700; }
.inv-item.stale .inv-name::after { content: " · 待确认"; font-size: 11px; color: #9C6B00; font-weight: 600; }
.inv-expiry { font-size: 12px; margin-top: 2px; }
.inv-expiry.over { color: var(--err); font-weight: 700; }
.inv-expiry.soon { color: #C26A1B; font-weight: 700; }
.inv-expiry.ok { color: var(--text-sub); }
.inv-expiry.none { color: #C3B6A9; }
.inv-ops { display: flex; gap: 7px; flex: none; }
.op-btn {
  font-size: 12.5px; font-weight: 700; border-radius: 999px; padding: 5px 12px;
  border: 1.5px solid var(--line); color: var(--text-sub); background: var(--card-bg);
}
.op-btn.ok { color: #1F8A4C; border-color: #BFE0CD; background: #F0FAF4; }
.op-btn.no { color: var(--err); border-color: #F3BDB4; background: #FFF6F4; }
.inv-empty {
  text-align: center; color: var(--text-sub); font-size: 13.5px; padding: 34px 14px;
  background: #FFFDF9; border: 1.5px dashed var(--line); border-radius: var(--radius); line-height: 1.7;
}
.recent-box { margin-top: 18px; }
.recent-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.recent-chip { border: 1px solid var(--line); border-radius: 999px; padding: 4px 12px; background: var(--card-bg); display: flex; gap: 7px; }
.recent-name { font-size: 12.5px; font-weight: 700; }
.recent-date { font-size: 10.5px; color: var(--text-sub); }
.fridge-note { font-size: 12px; color: var(--text-sub); line-height: 1.7; margin-top: 18px; padding: 0 4px; }

/* 快录弹层 */
.capture-card {
  width: 620px; max-width: 96vw; max-height: 88vh; display: flex; flex-direction: column;
  background: var(--card-bg); border-radius: var(--radius); box-shadow: 0 12px 40px rgba(61, 43, 31, 0.22);
  overflow: hidden;
}
.capture-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 16px 9px; border-bottom: 1px solid var(--line); }
.capture-title { font-size: 16px; font-weight: 800; }
.capture-close { font-size: 22px; color: var(--text-sub); padding: 2px 8px; }
.capture-scroll { flex: 1; min-height: 0; max-height: 62vh; padding: 4px 16px 8px; }
.capture-sec { margin: 10px 0 4px; }
.sec-title { font-size: 13px; font-weight: 700; color: var(--text-sub); margin-bottom: 7px; }
.capture-search { margin-bottom: 8px; }
.word-group { margin-top: 8px; }
.group-name { font-size: 11.5px; color: #A08060; font-weight: 700; margin-bottom: 5px; }
.word-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.word-chip {
  border: 1px solid var(--line); border-radius: 999px; padding: 4px 11px;
  font-size: 12.5px; color: var(--text-main); background: var(--card-bg);
}
.word-chip.on { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 700; }
.word-chip.manual { border-style: dashed; border-color: #E0A98F; color: var(--primary); }
.bank-empty { font-size: 12.5px; color: var(--text-sub); padding: 10px 0; }
.picker-box {
  border: 1.5px solid var(--line); border-radius: 8px; background: var(--card-bg);
  padding: 9px 12px; font-size: 13.5px; color: var(--text-sub);
}
.picker-box.big { text-align: center; font-weight: 700; color: var(--text-main); margin: 10px 0 4px; }
.recipe-quick-list { max-height: 180px; border: 1px solid var(--line); border-radius: 8px; margin-bottom: 8px; background: #FFFDF9; }
.recipe-quick-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 9px 12px; border-bottom: 1px dashed var(--line); font-size: 13.5px;
}
.recipe-quick-row.on { background: #FCEDE6; font-weight: 700; }
.rq-name { font-weight: 700; }
.rq-count { font-size: 11px; color: var(--text-sub); }
.capture-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 10px 16px 14px; border-top: 1px solid var(--line); flex-wrap: wrap;
}
.sel-count { font-size: 12.5px; color: var(--text-sub); flex: 1; min-width: 160px; line-height: 1.5; }
.expiry-card .picker-box { margin-bottom: 6px; }

/* ── 勾选单（做完划掉 / 顺手记一笔） ── */
.checklist-card { width: 460px; max-width: 96vw; max-height: 86vh; display: flex; flex-direction: column; }
.checklist-scroll { max-height: 54vh; margin: 6px 0; }
.check-row { display: flex; gap: 11px; padding: 9px 6px; border-bottom: 1px dashed var(--line); }
.check-row.off .check-name { color: var(--text-sub); }
.check-box {
  flex: none; width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid #D9CBBE;
  background: var(--card-bg); color: #fff; font-size: 14px; font-weight: 800;
  display: flex; align-items: center; justify-content: center; margin-top: 2px;
}
.check-box.on { background: var(--primary); border-color: var(--primary); }
.check-info { flex: 1; min-width: 0; }
.check-name { font-size: 14.5px; font-weight: 700; }
.check-sub { display: flex; align-items: center; gap: 7px; margin-top: 2px; flex-wrap: wrap; }
.check-amount { font-size: 12px; color: var(--text-sub); }
.check-tag { font-size: 10.5px; border-radius: 999px; padding: 1px 7px; }
.check-tag.pantry { background: #EEF0F2; color: #7A8894; }
.check-tag.inv { background: #F0FAF4; color: #1F8A4C; border: 1px solid #BFE0CD; }
.check-tag.none { background: #FFF6F4; color: var(--err); border: 1px solid #F3BDB4; }
.check-empty { text-align: center; color: var(--text-sub); font-size: 13px; padding: 18px 0; }
.check-meta { font-size: 12px; color: var(--text-sub); margin-bottom: 6px; }

/* ── FR-16 烹饪模式全屏页 ── */
.cook-page {
  position: fixed; left: 0; right: 0; top: 0; bottom: 0; z-index: 90;
  display: flex; flex-direction: column;
  background: #FFF9F2;
}
.cook-top {
  flex: none; display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; background: var(--card-bg); border-bottom: 1px solid var(--line);
}
.cook-exit {
  flex: none; font-size: 12px; color: var(--text-sub); border: 1.5px solid var(--line);
  border-radius: 999px; padding: 5px 13px; user-select: none; -webkit-user-select: none;
}
.cook-dish { flex: 1; text-align: center; font-size: 15px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cook-progress { flex: none; font-size: 13px; font-weight: 800; color: var(--primary); }
.cook-body { flex: 1; min-height: 0; padding: 18px 18px 8px; }
.cook-stepno { font-size: 15px; font-weight: 800; color: var(--primary); margin-bottom: 10px; }
.cook-img { width: 100%; max-height: 42vh; border-radius: 10px; background: var(--line); margin-bottom: 12px; }
.cook-text { font-size: 21px; line-height: 1.75; font-weight: 600; color: var(--text-main); }
.cook-timer { margin-top: 18px; display: flex; flex-direction: column; gap: 8px; }
.timer-label { font-size: 12px; color: var(--text-sub); }
.timer-presets { display: flex; gap: 8px; flex-wrap: wrap; }
.timer-btn {
  font-size: 13.5px; font-weight: 700; border: 1.5px solid var(--line); border-radius: 999px;
  padding: 7px 16px; background: var(--card-bg); color: var(--text-sub);
}
.timer-btn.stop { color: var(--err); border-color: #F3BDB4; background: #FFF6F4; }
.timer-display {
  align-self: flex-start; font-size: 26px; font-weight: 800; font-variant-numeric: tabular-nums;
  color: var(--primary);
}
.timer-display.alerting { color: var(--err); }
.cook-bottom { flex: none; display: flex; gap: 12px; padding: 14px 16px 22px; background: var(--card-bg); border-top: 1px solid var(--line); }
.cook-nav {
  flex: 1; min-width: 20vw; text-align: center; padding: 16px 0;
  border-radius: var(--radius); font-size: 18px; font-weight: 800;
}
.cook-nav.prev { background: #F1E8E0; color: var(--text-sub); }
.cook-nav.prev.dim { opacity: 0.55; }
.cook-nav.next { background: var(--primary); color: #fff; box-shadow: 0 4px 14px rgba(232, 84, 47, 0.28); }
.cook-done { display: flex; flex-direction: column; align-items: center; gap: 12px; padding-top: 6vh; }
.done-check {
  width: 74px; height: 74px; border-radius: 50%; background: #1F8A4C; color: #fff;
  font-size: 34px; font-weight: 800; display: flex; align-items: center; justify-content: center;
}
.done-name { font-size: 24px; font-weight: 800; text-align: center; }
.done-time { font-size: 14px; color: var(--text-sub); }
.done-btns { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
.done-btn {
  padding: 12px 30px; border-radius: 999px; font-size: 15.5px; font-weight: 800;
  background: var(--card-bg); border: 1.5px solid var(--line); color: var(--text-sub);
}
.done-btn.primary { background: var(--primary); border-color: var(--primary); color: #fff; }
.done-btn.exit { color: var(--err); border-color: #F3BDB4; }
.done-hint { font-size: 11.5px; color: var(--text-sub); text-align: center; }
@media (max-width: 720px) {
  .cook-text { font-size: 18px; }
  .cook-nav { font-size: 16px; padding: 14px 0; }
  .capture-card { width: 100%; }
  .checklist-card { width: 100%; }
  .t-name { max-width: 110px; }
}
</style>
