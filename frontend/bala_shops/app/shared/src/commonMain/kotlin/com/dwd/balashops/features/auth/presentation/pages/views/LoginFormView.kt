package com.dwd.balashops.features.auth.presentation.pages.views

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dwd.balashops.core.components.AppIcons
import com.dwd.balashops.core.theme.AppColors

/**
 * Komponen Form Login dengan validasi dan tata letak terstruktur kelipatan 8dp.
 */
@Composable
fun LoginFormView(
    isLoading: Boolean,
    errorMessage: String,
    isPasswordVisible: Boolean,
    rememberMe: Boolean,
    onTogglePasswordVisibility: () -> Unit,
    onToggleRememberMe: (Boolean) -> Unit,
    onSubmit: (email: String, password: String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var emailTouched by remember { mutableStateOf(false) }
    var passwordTouched by remember { mutableStateOf(false) }

    val isEmailValid = email.isBlank() || (email.contains("@") && email.contains("."))
    val isPasswordValid = password.isBlank() || password.length >= 6

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 2.dp,
        shadowElevation = 1.dp,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
        ) {
            // Error Banner jika ada pesan dari server
            AnimatedVisibility(visible = errorMessage.isNotBlank()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 16.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFFEF2F2))
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                ) {
                    Text(
                        text = errorMessage,
                        color = Color(0xFFDC2626),
                        fontSize = 13.sp,
                        lineHeight = 18.sp,
                    )
                }
            }

            // Input Email
            Text(
                text = "Alamat Email",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(
                value = email,
                onValueChange = {
                    email = it
                    emailTouched = true
                },
                placeholder = { Text("nama@email.com", color = Color(0xFF94A3B8)) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Email,
                        contentDescription = null,
                        tint = if (!isEmailValid && emailTouched) Color(0xFFDC2626) else Color(0xFF64748B),
                        modifier = Modifier.size(20.dp),
                    )
                },
                singleLine = true,
                isError = !isEmailValid && emailTouched,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Email,
                    imeAction = ImeAction.Next,
                ),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = AppColors.Primary,
                    unfocusedBorderColor = AppColors.Border,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            if (!isEmailValid && emailTouched) {
                Text(
                    text = "Format email tidak valid",
                    color = AppColors.Error,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(start = 4.dp, top = 4.dp),
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Input Kata Sandi
            Text(
                text = "Kata Sandi",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(
                value = password,
                onValueChange = {
                    password = it
                    passwordTouched = true
                },
                placeholder = { Text("Masukkan minimal 6 karakter", color = AppColors.TextMuted) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Lock,
                        contentDescription = null,
                        tint = if (!isPasswordValid && passwordTouched) AppColors.Error else AppColors.TextSecondary,
                        modifier = Modifier.size(20.dp),
                    )
                },
                trailingIcon = {
                    IconButton(onClick = onTogglePasswordVisibility) {
                        Icon(
                            imageVector = if (isPasswordVisible) AppIcons.VisibilityOff else AppIcons.Visibility,
                            contentDescription = if (isPasswordVisible) "Sembunyikan sandi" else "Tampilkan sandi",
                            tint = AppColors.TextSecondary,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                },
                visualTransformation = if (isPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                singleLine = true,
                isError = !isPasswordValid && passwordTouched,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Password,
                    imeAction = ImeAction.Done,
                ),
                keyboardActions = KeyboardActions(
                    onDone = {
                        if (email.isNotBlank() && password.isNotBlank() && !isLoading) {
                            onSubmit(email, password)
                        }
                    },
                ),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = AppColors.Primary,
                    unfocusedBorderColor = AppColors.Border,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            if (!isPasswordValid && passwordTouched) {
                Text(
                    text = "Kata sandi minimal 6 karakter",
                    color = AppColors.Error,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(start = 4.dp, top = 4.dp),
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Baris Opsi: Ingat Saya & Lupa Kata Sandi
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.clickable { onToggleRememberMe(!rememberMe) },
                ) {
                    Checkbox(
                        checked = rememberMe,
                        onCheckedChange = onToggleRememberMe,
                        colors = CheckboxDefaults.colors(
                            checkedColor = AppColors.Primary,
                        ),
                    )
                    Text(
                        text = "Ingat saya",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }

                TextButton(
                    onClick = { /* Buka sheet / dialog pemulihan kata sandi */ },
                ) {
                    Text(
                        text = "Lupa sandi?",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AppColors.Primary,
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Tombol Submit Utama
            Button(
                onClick = { onSubmit(email, password) },
                enabled = !isLoading && email.isNotBlank() && password.isNotBlank(),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = AppColors.Primary,
                    contentColor = Color.White,
                    disabledContainerColor = AppColors.TextMuted,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
            ) {
                if (isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(20.dp),
                        color = Color.White,
                        strokeWidth = 2.5.dp,
                    )
                } else {
                    Text(
                        text = "Masuk Sekarang",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Akses Cepat Akun Demo (Bantuan Pengujian)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color(0xFFF8FAFC))
                    .clickable {
                        email = "customer@ecommerce.com"
                        password = "password123"
                        emailTouched = true
                        passwordTouched = true
                    }
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Gunakan Akun Demo: customer@ecommerce.com",
                    fontSize = 12.sp,
                    color = Color(0xFF64748B),
                    fontWeight = FontWeight.Medium,
                )
            }
        }
    }
}
