package com.pulse.mvp;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.IOException;
import java.io.InputStream;

/**
 * Plain-WebView wrapper for the PULSE·脉冲 web build.
 *
 * The React dist ships in assets/public/. We serve it under the virtual host
 * https://appassets.androidplatform.net by intercepting every request in
 * shouldInterceptRequest — this host does NOT exist in DNS, so without the
 * interceptor the WebView would fail with ERR_NAME_NOT_RESOLVED. Keeping an
 * https:// origin (instead of file://) preserves localStorage and lets React
 * Router match clean paths. Unknown paths fall back to index.html (SPA).
 */
public class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/";
    private static final int BG = Color.rgb(10, 14, 26); // #0A0E1A

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        android.view.Window window = getWindow();
        window.setStatusBarColor(BG);
        window.setNavigationBarColor(BG);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
        }

        WebView webView = new WebView(this);
        webView.setBackgroundColor(BG);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);

        webView.setWebViewClient(new AssetWebViewClient());
        webView.setWebChromeClient(new android.webkit.WebChromeClient());

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        applySystemBarPadding(root);

        webView.loadUrl(START_URL);
    }

    /** Serves https://appassets.androidplatform.net/* from assets/public/*. */
    private class AssetWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view,
                WebResourceRequest request) {
            return serveAsset(request.getUrl());
        }
    }

    private WebResourceResponse serveAsset(Uri uri) {
        if (!ASSET_HOST.equals(uri.getHost())) {
            return null; // external URLs (none expected) go through normally
        }
        String path = uri.getPath();
        if (path == null || path.isEmpty()) path = "/index.html";

        // 1) exact asset match: /assets/index-abc.js -> assets/public/assets/index-abc.js
        WebResourceResponse exact = openAsset("public" + path, mimeFor(path));
        if (exact != null) return exact;

        // 2) SPA fallback: React Router deep links -> index.html
        WebResourceResponse fallback = openAsset("public/index.html", "text/html");
        return fallback != null ? fallback : errorResponse();
    }

    private WebResourceResponse openAsset(String assetPath, String mime) {
        try {
            InputStream is = getAssets().open(assetPath);
            WebResourceResponse r = new WebResourceResponse(mime, "utf-8", is);
            r.setStatusCodeAndReasonPhrase(200, "OK");
            return r;
        } catch (IOException e) {
            return null;
        }
    }

    private WebResourceResponse errorResponse() {
        try {
            InputStream is = getAssets().open("public/index.html");
            return new WebResourceResponse("text/html", "utf-8", is);
        } catch (IOException e) {
            return null;
        }
    }

    private static String mimeFor(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js") || path.endsWith(".mjs")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
        if (path.endsWith(".ico")) return "image/x-icon";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".woff")) return "font/woff";
        if (path.endsWith(".wasm")) return "application/wasm";
        if (path.endsWith(".task")) return "application/octet-stream";
        return "application/octet-stream";
    }

    private void applySystemBarPadding(View view) {
        view.setOnApplyWindowInsetsListener((v, insets) -> {
            int top = insets.getSystemWindowInsetTop();
            int bottom = insets.getSystemWindowInsetBottom();
            v.setPadding(0, top, 0, bottom);
            return insets;
        });
        view.post(() -> view.requestApplyInsets());
    }
}
