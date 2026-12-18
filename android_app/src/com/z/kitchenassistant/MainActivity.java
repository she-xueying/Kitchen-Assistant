package com.z.kitchenassistant;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/**
 * 厨房助手 V2.0（安卓离线版）
 * WebView 壳应用：加载内置 assets/index.html（单文件离线应用）。
 * 界面与功能对应《厨房助手软件产品需求文档（PRD）》：
 * FR-01~07 + FR-10 菜品视频教程链接（外链跳转，优先拉起小红书 App）。
 */
public class MainActivity extends Activity {

    private WebView web;

    // FR-10：从笔记页 URL 提取 noteId（/explore/{id} 与 /discovery/item/{id}），避免 regex 依赖（ecj 兼容）
    private static String extractNoteId(String url) {
        String[] marks = {"/explore/", "/discovery/item/"};
        for (String mark : marks) {
            int i = url.indexOf(mark);
            if (i < 0) continue;
            int start = i + mark.length();
            int end = start;
            while (end < url.length() && isHexChar(url.charAt(end)) && end - start < 32) {
                end++;
            }
            if (end - start >= 12) return url.substring(start, end);
        }
        return null;
    }

    private static boolean isHexChar(char c) {
        return (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);        // 菜谱应用逻辑
        s.setDomStorageEnabled(true);        // localStorage：自定义菜谱本地持久化
        s.setAllowFileAccess(true);          // file:///android_asset/index.html
        s.setAllowContentAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setTextZoom(100);                  // 不随系统字体缩放，避免表格错位
        s.setCacheMode(WebSettings.LOAD_NO_CACHE); // 全部资源内置，无需缓存
        // UA 追加标记：H5 端据此识别安卓壳，走手机单列布局（浏览器窗口则左右分栏）
        s.setUserAgentString(s.getUserAgentString() + " KitchenV2Android");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url == null) return false;
                // 本机离线资源（file:///android_asset/）由壳内 WebView 正常加载
                if (url.startsWith("file://")) return false;
                // FR-10 外链（小红书笔记/短链/搜索直达）：转交系统处理，壳内不加载
                if (isExternalLink(url)) {
                    openOutside(url);
                    return true;
                }
                // 其余一律拒绝（本应用为离线应用，不应出现其他外部导航）
                return true;
            }
        });
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");

        // FR-13（P0）：启动时读一次线上版本号，高于本机则弹窗引导下载
        checkUpdate();
    }

    private boolean isExternalLink(String url) {
        return url.startsWith("https://") &&
                (url.contains("xiaohongshu.com") || url.contains("xhslink.com"));
    }

    /**
     * FR-10 三端跳转之安卓：优先拉起小红书 App（deep link 直达笔记页），
     * 未安装或无法处理时回落系统浏览器打开原链接。
     */
    private void openOutside(String url) {
        // 1) 笔记页链接：提取 noteId 构造 deep link，尝试拉起小红书 App
        String noteId = extractNoteId(url);
        if (noteId != null) {
            try {
                Intent app = new Intent(Intent.ACTION_VIEW,
                        Uri.parse("xhsdiscover://video_feed/" + noteId));
                app.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(app);
                return; // 拉起成功
            } catch (Exception e) {
                // 未安装小红书 / deep link 无法处理 → 回落系统浏览器
            }
        }
        // 2) 系统浏览器打开（搜索直达 / 短链 / 未装小红书 App）
        try {
            Intent browser = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            browser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(browser);
        } catch (Exception e) {
            Toast.makeText(this, "无法打开链接：" + url, Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    // ═══ FR-13（P0）：版本更新检测 ═══
    // 应用启动时读取一次线上 version.json（应用唯一的主动网络请求，需 INTERNET 权限）；
    // 线上 versionCode 大于本机版本时弹窗提示，「立即下载」交由系统浏览器打开下载地址；
    // 任何失败（无网络 / 超时 / 解析异常）均静默容忍，不影响离线使用。
    private static final int LOCAL_VERSION_CODE = 20;
    private static final String VERSION_URL = "https://kitchen-assistant-jwlk.zai.site/version.json";

    private void checkUpdate() {
        new Thread(new Runnable() {
            public void run() {
                String body;
                try {
                    java.net.URL u = new java.net.URL(VERSION_URL);
                    java.net.HttpURLConnection conn = (java.net.HttpURLConnection) u.openConnection();
                    conn.setConnectTimeout(5000);
                    conn.setReadTimeout(5000);
                    conn.setRequestProperty("User-Agent", "KitchenAssistant/" + LOCAL_VERSION_CODE);
                    try {
                        if (conn.getResponseCode() != 200) return;
                        java.io.InputStream in = conn.getInputStream();
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                        byte[] buf = new byte[2048];
                        int n;
                        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                        in.close();
                        body = new String(bo.toByteArray(), "UTF-8");
                    } finally {
                        conn.disconnect();
                    }
                } catch (Exception e) {
                    return; // 无网络 / 超时：静默，离线可用优先
                }
                int remoteCode = extractIntField(body, "versionCode");
                String remoteName = extractStringField(body, "versionName");
                String note = extractStringField(body, "note");
                String dl = extractStringField(body, "downloadUrl");
                if (remoteCode <= LOCAL_VERSION_CODE || dl == null) return;
                final String url = dl;
                final String title = "发现新版本" + (remoteName == null ? "" : " v" + remoteName);
                final String message = (note == null || note.length() == 0)
                        ? "检测到新版本，是否前往下载？"
                        : note + "\n是否立即前往下载？";
                runOnUiThread(new Runnable() {
                    public void run() { showUpdateDialog(title, message, url); }
                });
            }
        }).start();
    }

    private void showUpdateDialog(String title, String message, final String url) {
        android.app.AlertDialog.Builder b = new android.app.AlertDialog.Builder(this);
        b.setTitle(title);
        b.setMessage(message);
        b.setPositiveButton("立即下载", new android.content.DialogInterface.OnClickListener() {
            public void onClick(android.content.DialogInterface d, int w) {
                try {
                    Intent browser = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    browser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(browser);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "无法打开下载链接", Toast.LENGTH_LONG).show();
                }
            }
        });
        b.setNegativeButton("稍后再说", null);
        b.show();
    }

    // 手写 JSON 字段提取（避免 regex / org.json 依赖，ecj -source 1.8 兼容）
    private static int extractIntField(String body, String key) {
        int i = body.indexOf("\"" + key + "\"");
        if (i < 0) return -1;
        int c = body.indexOf(':', i);
        if (c < 0) return -1;
        c++;
        while (c < body.length() && body.charAt(c) == ' ') c++;
        int end = c;
        while (end < body.length() && body.charAt(end) >= '0' && body.charAt(end) <= '9') end++;
        if (end == c) return -1;
        try { return Integer.parseInt(body.substring(c, end)); } catch (Exception e) { return -1; }
    }

    private static String extractStringField(String body, String key) {
        int i = body.indexOf("\"" + key + "\"");
        if (i < 0) return null;
        int c = body.indexOf(':', i);
        if (c < 0) return null;
        int q1 = body.indexOf('"', c);
        if (q1 < 0) return null;
        int q2 = body.indexOf('"', q1 + 1);
        if (q2 < 0) return null;
        return body.substring(q1 + 1, q2);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
        }
        super.onDestroy();
    }
}
