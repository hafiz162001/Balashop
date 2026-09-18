import { test, expect } from '@playwright/test';

test.describe('Seller Center & Multi-Vendor Engine E2E Tests', () => {

  test('Seller API: Login seller, cek profile toko, dashboard, dan daftar produk', async ({ request }) => {
    // 1. Login seller
    const loginRes = await request.post('http://localhost:8000/api/v1/auth/login', {
      data: { email: 'seller@ecommerce.com', password: 'password123' },
    });
    expect(loginRes.status()).toBe(200);
    const loginData = await loginRes.json();
    expect(loginData.success).toBe(true);
    const token = loginData.data.token;
    expect(token).toBeTruthy();

    // 2. Cek Profil Toko Seller
    const profileRes = await request.get('http://localhost:8000/api/v1/seller/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(profileRes.status()).toBe(200);
    const profileData = await profileRes.json();
    expect(profileData.success).toBe(true);
    expect(profileData.data.store.name).toContain('Tech Official Store');
    expect(profileData.data.store.status).toBe('active');

    // 3. Cek Statistik Dashboard Toko
    const dashRes = await request.get('http://localhost:8000/api/v1/seller/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(dashRes.status()).toBe(200);
    const dashData = await dashRes.json();
    expect(dashData.success).toBe(true);
    expect(dashData.data.total_products).toBeGreaterThanOrEqual(1);

    // 4. Cek Etalase Produk Toko
    const productsRes = await request.get('http://localhost:8000/api/v1/seller/products', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(productsRes.status()).toBe(200);
    const productsData = await productsRes.json();
    expect(productsData.success).toBe(true);
    expect(Array.isArray(productsData.data)).toBe(true);
  });

  test('Seller Web Portal: Interaksi UI Dashboard, Login Instan, dan Tambah Produk Baru', async ({ page }) => {
    // 1. Kunjungi Seller Center Portal
    await page.goto('http://localhost:8000/seller.html');
    await expect(page).toHaveTitle(/Seller Center/);

    // 2. Verifikasi Toko otomatis terhubung atau klik login demo
    await expect(page.locator('#topStoreName')).toContainText('Tech Official Store', { timeout: 15000 });
    await expect(page.locator('#statTotalProducts')).not.toHaveText('0', { timeout: 10000 });

    // 4. Buka Tab Katalog Produk
    const productsTab = page.locator('#tab-products');
    await productsTab.click();
    await expect(page.locator('#section-products')).toBeVisible();

    // 5. Tambah Produk Baru melalui Modal
    const addBtn = page.locator('#section-products button:has-text("Tambah Produk")');
    await addBtn.click();

    await expect(page.locator('#addProductModal')).toBeVisible();
    const testProductName = `Headset Wireless RGB Test-${Date.now()}`;
    await page.fill('#newProdName', testProductName);
    await page.fill('#newProdPrice', '650000');
    await page.fill('#newProdStock', '30');
    await page.fill('#newProdDesc', 'Headset audio gaming latensi rendah dengan mic noise cancelling.');

    // Submit form
    await page.click('button:has-text("Tayangkan Produk")');

    // 6. Verifikasi produk baru muncul di tabel
    await expect(page.locator('#productsTableBody')).toContainText(testProductName, { timeout: 8000 });
  });

});
