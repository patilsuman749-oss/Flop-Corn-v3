package com.flopcorn.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;

import org.json.JSONObject;

public class MainActivity extends Activity {

    private static final String SITE_URL = "https://flopcorn.in";
    private static final int GOOGLE_SIGN_IN_REQUEST = 7101;

    // Web OAuth client ID from this project's google-services.json.
    private static final String WEB_CLIENT_ID =
            "950178590730-e57t1jbsov06845mi01gts17mjpcdddl.apps.googleusercontent.com";

    private WebView webView;
    private GoogleSignInClient googleSignInClient;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        GoogleSignInOptions options = new GoogleSignInOptions.Builder(
                GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestEmail()
                .requestIdToken(WEB_CLIENT_ID)
                .build();
        googleSignInClient = GoogleSignIn.getClient(this, options);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.addJavascriptInterface(new GoogleAuthBridge(), "AndroidGoogleAuth");
        webView.setWebViewClient(new WebViewClient());

        if (savedInstanceState != null) {
            if (webView.restoreState(savedInstanceState) == null) {
                webView.loadUrl(SITE_URL);
            }
        } else {
            webView.loadUrl(SITE_URL);
        }
    }

    private class GoogleAuthBridge {
        @JavascriptInterface
        public void signIn() {
            runOnUiThread(() -> {
                Intent signInIntent = googleSignInClient.getSignInIntent();
                startActivityForResult(signInIntent, GOOGLE_SIGN_IN_REQUEST);
            });
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != GOOGLE_SIGN_IN_REQUEST) return;

        try {
            GoogleSignInAccount account =
                    GoogleSignIn.getSignedInAccountFromIntent(data)
                            .getResult(ApiException.class);

            String idToken = account.getIdToken();
            if (idToken == null || idToken.isEmpty()) {
                showLoginError("Google did not return an ID token. Check the Web OAuth client ID and SHA-1 configuration.");
                return;
            }

            String safeToken = JSONObject.quote(idToken);
            webView.post(() -> webView.evaluateJavascript(
                    "window.__flopCornGoogleLogin && window.__flopCornGoogleLogin("
                            + safeToken + ");", null));

        } catch (ApiException e) {
            showLoginError("Google Sign-In failed (code " + e.getStatusCode()
                    + "). Check that this app's SHA-1 certificate is registered in Firebase.");
        }
    }

    private void showLoginError(String message) {
        String safeMessage = JSONObject.quote(message);
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(
                    "alert(" + safeMessage + ");", null));
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidGoogleAuth");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
