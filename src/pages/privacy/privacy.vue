<template>
  <view class="privacy-page">
    <view class="acc-card">
      <view class="section-title">厨房助手隐私政策</view>
      <view class="pp-meta">版本 V1.0 · 生效日期 2026 年 12 月 18 日</view>
      <view class="acc-note pp-lead">
        本政策由厨房助手的开发者（个人开发者，主体信息以应用分发渠道公示为准）制定。
        厨房助手为离线菜谱工具：不联网、不上传，你的数据仅保存在本机。我们以「能不收集就不收集」为原则，全文如实披露每一条本地数据的去向。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">一、总则与适用范围</view>
      <view class="acc-note">
        本政策适用于厨房助手网页版、安卓版及后续小程序版收集、使用与保存个人信息的情况。按《中华人民共和国个人信息保护法》《网络安全法》等规定，你是个人信息的唯一决定者；我们的角色是为你提供本机功能并如实说明数据规则。开始使用应用（注册、登录或以游客身份浏览）前，请先阅读并同意本政策；你不同意时应用停止运行，不产生任何数据。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">二、我们保存的信息（全部在本机）</view>
      <view class="acc-note">
        应用仅在你主动使用对应功能时，在本机产生下列数据；除下表所列内容外，应用不产生、不保存任何其他数据：
      </view>
      <view class="pp-table">
        <view class="pp-tr pp-head">
          <view class="pp-td t1">数据</view>
          <view class="pp-td t2">产生时机与用途</view>
        </view>
        <view class="pp-tr"><view class="pp-td t1">用户名</view><view class="pp-td t2">你注册时填写；用于本机登录与多账户数据隔离</view></view>
        <view class="pp-tr"><view class="pp-td t1">密码（随机盐 + SHA-256 哈希）</view><view class="pp-td t2">注册 / 改密时生成；仅用于本机登录校验，任何环节不存明文、不输出</view></view>
        <view class="pp-tr"><view class="pp-td t1">自定义菜谱（含配图与视频链接）</view><view class="pp-td t2">你录入时产生；仅用于展示与备份导出，按账户隔离存储</view></view>
        <view class="pp-tr"><view class="pp-td t1">菜品管理设置（删除记录、分类调整、内置菜视频链接覆盖）</view><view class="pp-td t2">你操作时产生；用于恢复默认菜谱列表状态</view></view>
        <view class="pp-tr"><view class="pp-td t1">隐私同意状态</view><view class="pp-td t2">你首次同意本政策时记录；用于避免重复弹窗</view></view>
      </view>
      <view class="acc-note">
        存储位置：网页版为本机浏览器存储（localStorage），安卓版为本机应用数据目录。数据不经过、也不到达任何服务器。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">三、我们不做什么</view>
      <view class="acc-note">
        · 不联网：应用内无网络请求，不访问任何接口；<br />
        · 不上传：上述数据不离开设备，我们无法也从未收到你的任何数据；<br />
        · 不集成：应用不内嵌任何第三方统计、广告、推送或追踪组件（SDK）；<br />
        · 不索取：安卓版此前为零权限应用；为支持「版本更新检测」（应用启动时读取一次线上版本号），本版起仅申请网络访问权限，不申请通讯录、定位、存储等任何敏感权限。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">四、第三方跳转说明</view>
      <view class="acc-note">
        菜谱详情中的「视频教程」按钮会跳转小红书（第三方平台）。该跳转由你主动点击触发；到达小红书后，你的浏览、登录、互动等行为发生在站外，由小红书平台及其隐私政策管辖，与本应用无关。本应用传递的仅是「按菜名搜索」或你自行填写的笔记链接，不含你的任何账户信息。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">五、你的权利</view>
      <view class="acc-note">
        · 访问与更正：账户页与菜品管理功能内可直接查看、修改对应数据；<br />
        · 删除：账户页提供「注销并清除本机数据」入口，二次确认后删除账户、会话与本账户菜谱；清除浏览器数据或卸载应用亦可整体删除全部数据；<br />
        · 导出与迁移：账户页「导出菜谱」生成不含账户与密码的 JSON 备份，可在新设备导入；<br />
        · 撤回同意：清除浏览器数据（或卸载重装应用）后，首次启动将重新询问。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">六、数据安全措施</view>
      <view class="acc-note">
        密码以「16 字节随机盐 + SHA-256」哈希保存，修改密码时轮换新盐；应用无明文密码的存储或传输路径。因全部数据离线存放，不存在服务器侧泄漏面；换机、清除数据前请先用「导出菜谱」留底——本机数据一经清除不可找回。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">七、未成年人</view>
      <view class="acc-note">
        厨房助手为烹饪工具，面向普通使用者。未成年人使用请由监护人指导；因应用不收集个人信息，本政策不对未成年人设置额外的数据规则，监护人可按第五章方式管理设备上的数据。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">八、政策更新</view>
      <view class="acc-note">
        本政策如有实质变更，将随应用版本更新并在政策页展示新版本；不降低已同意标准的变更不再重复弹窗，涉及新增数据类型的重大变更将在应用内重新征求同意。
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">九、开发者与联系方式</view>
      <view class="acc-note">
        开发者：个人开发者（姓名与联系方式以应用商店「开发者信息」公示为准）。若你通过网页版使用，可通过应用分发页公示的渠道反馈问题。因应用离线运行，暂时没有在线客服通道，问题反馈依赖应用商店评论区或公示邮箱。
      </view>
    </view>
  </view>
</template>

<script setup>
// FR-11：隐私政策全文页（H5 / 安卓 / 小程序通用）
</script>

<style>
.privacy-page { padding: 16px; display: flex; flex-direction: column; gap: 14px; }
.pp-meta { font-size: 12px; color: var(--text-sub); margin-bottom: 10px; }
.pp-lead { font-size: 14px; }
.pp-table { border-radius: 10px; overflow: hidden; box-shadow: 0 0 0 1px var(--line); margin: 12px 0; font-size: 13.5px; }
.pp-tr { display: flex; border-top: 1px solid var(--line); }
.pp-tr:first-child { border-top: none; }
.pp-tr.pp-head { background: #FDEAE0; color: #A64A28; font-weight: 700; }
.pp-td { padding: 9px 13px; line-height: 1.65; }
.pp-td.t1 { flex: none; width: 132px; }
.pp-td.t2 { flex: 1; color: var(--text-sub); }
.pp-tr.pp-head .pp-td.t2 { color: #A64A28; }
</style>
