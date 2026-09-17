package com.dwd.balashops

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import com.dwd.balashops.core.security.AppSecurityManager

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        // Audit integritas runtime pada saat startup aplikasi
        val securityStatus = AppSecurityManager.performSecurityAudit(this)
        Log.i(
            "BalaShopsSecurity",
            "Status Integritas: Rooted=${securityStatus.isRooted}, " +
                "Debugger=${securityStatus.isDebuggerAttached}, " +
                "Signature=${securityStatus.activeSignatureSha256}"
        )

        setContent {
            App()
        }
    }
}

@Preview
@Composable
fun AppAndroidPreview() {
    App()
}