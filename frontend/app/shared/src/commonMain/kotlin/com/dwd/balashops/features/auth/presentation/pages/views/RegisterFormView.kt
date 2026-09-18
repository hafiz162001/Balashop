package com.dwd.balashops.features.auth.presentation.pages.views

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
 * Komponen Form Registrasi akun baru dengan validasi field & konfirmasi kata sandi.
 */
@Composable
fun RegisterFormView(
    isLoading: Boolean,
    errorMessage: String,
    isPasswordVisible: Boolean,
    isConfirmationVisible: Boolean,
    onTogglePasswordVisibility: () -> Unit,
    onToggleConfirmationVisibility: () -> Unit,
    onSubmit: (
        name: String,
        email: String,
        phoneNumber: String,
        password: String,
        passwordConfirmation: String,
    ) -> Unit,
    modifier: Modifier = Modifier,
) {
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var phoneNumber by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var passwordConfirmation by remember { mutableStateOf("") }

    var nameTouched by remember { mutableStateOf(false) }
    var emailTouched by remember { mutableStateOf(false) }
    var passwordTouched by remember { mutableStateOf(false) }
    var confirmationTouched by remember { mutableStateOf(false) }

    val isEmailValid = email.isBlank() || (email.contains("@") && email.contains("."))
    val isPasswordValid = password.isBlank() || password.length >= 6
    val isMatch = passwordConfirmation.isBlank() || password == passwordConfirmation

    val canSubmit = !isLoading &&
        name.isNotBlank() &&
        email.isNotBlank() &&
        isEmailValid &&
        password.length >= 6 &&
        password == passwordConfirmation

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
            // Error Banner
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

            // 1. Nama Lengkap
            Text(
                text = "Nama Lengkap",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(
                value = name,
                onValueChange = {
                    name = it
                    nameTouched = true
                },
                placeholder = { Text("Contoh: Budi Pratama", color = Color(0xFF94A3B8)) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Person,
                        contentDescription = null,
                        tint = Color(0xFF64748B),
                        modifier = Modifier.size(20.dp),
                    )
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Text,
                    imeAction = ImeAction.Next,
                ),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = AppColors.Primary,
                    unfocusedBorderColor = AppColors.Border,
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(14.dp))

            // 2. Alamat Email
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
                placeholder = { Text("budi@example.com", color = AppColors.TextMuted) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Email,
                        contentDescription = null,
                        tint = if (!isEmailValid && emailTouched) AppColors.Error else AppColors.TextSecondary,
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
                    text = "Alamat email tidak valid",
                    color = AppColors.Error,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(start = 4.dp, top = 4.dp),
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            // 3. Nomor Telepon / WA
            Text(
                text = "Nomor Telepon",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(
                value = phoneNumber,
                onValueChange = { phoneNumber = it },
                placeholder = { Text("081234567890", color = AppColors.TextMuted) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Phone,
                        contentDescription = null,
                        tint = AppColors.TextSecondary,
                        modifier = Modifier.size(20.dp),
                    )
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Phone,
                    imeAction = ImeAction.Next,
                ),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = AppColors.Primary,
                    unfocusedBorderColor = AppColors.Border,
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(14.dp))

            // 4. Kata Sandi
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
                placeholder = { Text("Minimal 6 karakter", color = AppColors.TextMuted) },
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
                    imeAction = ImeAction.Next,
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

            Spacer(modifier = Modifier.height(14.dp))

            // 5. Konfirmasi Kata Sandi
            Text(
                text = "Konfirmasi Kata Sandi",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(
                value = passwordConfirmation,
                onValueChange = {
                    passwordConfirmation = it
                    confirmationTouched = true
                },
                placeholder = { Text("Ulangi kata sandi Anda", color = AppColors.TextMuted) },
                leadingIcon = {
                    Icon(
                        imageVector = AppIcons.Lock,
                        contentDescription = null,
                        tint = if (!isMatch && confirmationTouched) AppColors.Error else AppColors.TextSecondary,
                        modifier = Modifier.size(20.dp),
                    )
                },
                trailingIcon = {
                    IconButton(onClick = onToggleConfirmationVisibility) {
                        Icon(
                            imageVector = if (isConfirmationVisible) AppIcons.VisibilityOff else AppIcons.Visibility,
                            contentDescription = if (isConfirmationVisible) "Sembunyikan sandi" else "Tampilkan sandi",
                            tint = AppColors.TextSecondary,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                },
                visualTransformation = if (isConfirmationVisible) VisualTransformation.None else PasswordVisualTransformation(),
                singleLine = true,
                isError = !isMatch && confirmationTouched,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Password,
                    imeAction = ImeAction.Done,
                ),
                keyboardActions = KeyboardActions(
                    onDone = {
                        if (canSubmit) {
                            onSubmit(name, email, phoneNumber, password, passwordConfirmation)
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
            if (!isMatch && confirmationTouched) {
                Text(
                    text = "Konfirmasi kata sandi tidak cocok",
                    color = AppColors.Error,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(start = 4.dp, top = 4.dp),
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Tombol Submit Registrasi
            Button(
                onClick = {
                    onSubmit(name, email, phoneNumber, password, passwordConfirmation)
                },
                enabled = canSubmit,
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
                        text = "Daftar Sekarang",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }
    }
}
