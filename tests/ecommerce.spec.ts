import { test, expect } from '@playwright/test';

test.describe('E-Commerce End-to-End System Tests', () => {

  test('Katalog API live mengembalikan daftar produk', async ({ request }) => {
    const response = await request.get('http://localhost:8000/api/v1/products');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.data.length).toBeGreaterThan(0);
    
    // Memastikan salah satu produk adalah Mechanical Keyboard
    const hasKeyboard = body.data.data.some((item: any) => 
      item.name.includes('Mechanical Keyboard')
    );
    expect(hasKeyboard).toBe(true);
  });

  test('Simulasi Alur Pembelian: Buka Web Demo, Login Customer, dan Checkout', async ({ page }) => {
    // 1. Kunjungi halaman Live Demo Console
    await page.goto('http://localhost:8000/demo.html');
    await expect(page).toHaveTitle(/E-Commerce Backend API Live Demo & Tester/);

    // 2. Klik Login sebagai Customer (Budi)
    const loginBtn = page.locator('button:has-text("Login sbg Customer")');
    await expect(loginBtn).toBeVisible();
    await loginBtn.click();

    // Verifikasi Token Bearer muncul
    const tokenInput = page.locator('#tokenInput');
    await expect(tokenInput).not.toHaveValue('', { timeout: 5000 });

    // Verifikasi badge status berubah menjadi Budi Santoso
    const badge = page.locator('#authStatusBadge');
    await expect(badge).toContainText('Budi Santoso');

    // 3. Verifikasi produk tampil di list
    await expect(page.locator('#productList')).toContainText('Mechanical Keyboard');

    // 4. Klik tombol Eksekusi Checkout
    const checkoutBtn = page.locator('button:has-text("Eksekusi Checkout")');
    await expect(checkoutBtn).toBeVisible();
    await checkoutBtn.click();

    // 5. Verifikasi Order Card muncul dengan status PENDING dan Nomor Order
    const orderCard = page.locator('#orderStatusCard');
    await expect(orderCard).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#cardOrderStatus')).toContainText('PENDING');
    await expect(page.locator('#cardOrderNumber')).toContainText('ORD-');
  });

});
