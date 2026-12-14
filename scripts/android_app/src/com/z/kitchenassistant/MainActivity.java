package com.z.kitchenassistant;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * 厨房助手 V1.2（安卓离线版）
 * WebView 壳应用：加载内置 assets/index.html（单文件离线应用）。
 * 界面与功能对应《厨房助手软件产品需求文档（PRD）V1.2》：
 * FR-01~05（分类浏览 / 图文详情 / 切换 / 自定义上传 / 七大分类）。
 */
public class MainActivity extends Activity {

    private WebView web;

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

        web.setWebViewClient(new WebViewClient());
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
        }
        super.onDestroy();
    }
}
