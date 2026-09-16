<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@ecommerce.com'],
            [
                'name' => 'Store Administrator',
                'phone_number' => '081299998888',
                'role' => 'admin',
                'password' => Hash::make('password123'),
            ]
        );

        $customer = User::firstOrCreate(
            ['email' => 'customer@ecommerce.com'],
            [
                'name' => 'Budi Santoso',
                'phone_number' => '081234567890',
                'role' => 'customer',
                'password' => Hash::make('password123'),
            ]
        );

        // 2. Create Categories
        $catElectronics = Category::firstOrCreate(
            ['slug' => 'elektronik-gadget'],
            [
                'name' => 'Elektronik & Gadget',
                'description' => 'Perangkat komputer, gaming peripheral, dan gadget masa kini.',
                'icon_url' => 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=100',
            ]
        );

        $catFashion = Category::firstOrCreate(
            ['slug' => 'fashion-pria-wanita'],
            [
                'name' => 'Fashion Pria & Wanita',
                'description' => 'Koleksi pakaian kasual modern dan streetwear.',
                'icon_url' => 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=100',
            ]
        );

        $catAudio = Category::firstOrCreate(
            ['slug' => 'audio-accessories'],
            [
                'name' => 'Audio & Aksesoris',
                'description' => 'Headphone, TWS, dan pelengkap setup meja.',
                'icon_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100',
            ]
        );

        // 3. Create Sample Products
        $products = [
            [
                'category_id' => $catElectronics->id,
                'name' => 'Mechanical Keyboard Wireless RGB Tri-Mode',
                'slug' => 'mechanical-keyboard-wireless-rgb',
                'description' => 'Keyboard mekanikal 75% dengan konektivitas Bluetooth 5.0, 2.4GHz Dongle, dan Type-C. Switch Linear Red yang empuk dan hening.',
                'price' => 850000.00,
                'stock' => 20,
                'weight_grams' => 850,
                'images' => [
                    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800',
                ],
                'metadata' => ['switch' => 'Red Linear', 'layout' => '75%'],
                'is_active' => true,
            ],
            [
                'category_id' => $catElectronics->id,
                'name' => 'Mouse Gaming Ultralight Wireless 26K DPI',
                'slug' => 'mouse-gaming-ultralight-wireless',
                'description' => 'Bobot hanya 49 gram dengan sensor flagship PAW3395 dan polling rate hingga 4000Hz.',
                'price' => 450000.00,
                'stock' => 35,
                'weight_grams' => 300,
                'images' => [
                    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800',
                ],
                'metadata' => ['weight' => '49g', 'sensor' => 'PAW3395'],
                'is_active' => true,
            ],
            [
                'category_id' => $catAudio->id,
                'name' => 'Headphone Wireless Active Noise Cancelling',
                'slug' => 'headphone-wireless-anc',
                'description' => 'Peredam bising aktif hingga 42dB dengan daya tahan baterai 60 jam pemakaian non-stop.',
                'price' => 1250000.00,
                'stock' => 12,
                'weight_grams' => 600,
                'images' => [
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
                ],
                'metadata' => ['anc' => 'True ANC', 'battery' => '60h'],
                'is_active' => true,
            ],
            [
                'category_id' => $catFashion->id,
                'name' => 'T-Shirt Oversized Heavyweight Cotton 24s',
                'slug' => 't-shirt-oversized-heavyweight',
                'description' => 'Kaos polos model oversized streetwear dengan bahan katun combed 24s premium tebal dan adem.',
                'price' => 135000.00,
                'stock' => 50,
                'weight_grams' => 250,
                'images' => [
                    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800',
                ],
                'metadata' => ['material' => 'Cotton Combed 24s', 'fit' => 'Oversized'],
                'is_active' => true,
            ],
        ];

        foreach ($products as $prodData) {
            Product::firstOrCreate(['slug' => $prodData['slug']], $prodData);
        }

        // 4. Create Vouchers
        Voucher::firstOrCreate(
            ['code' => 'FLASHDEAL'],
            [
                'discount_type' => 'percentage',
                'value' => 20.00, // 20%
                'min_spend' => 100000.00,
                'max_discount' => 50000.00,
                'quota' => 100,
                'used_count' => 0,
                'valid_from' => now()->subDay(),
                'valid_until' => now()->addDays(30),
                'is_active' => true,
            ]
        );

        Voucher::firstOrCreate(
            ['code' => 'HEMAT50RB'],
            [
                'discount_type' => 'fixed',
                'value' => 50000.00,
                'min_spend' => 200000.00,
                'max_discount' => 50000.00,
                'quota' => 50,
                'used_count' => 0,
                'valid_from' => now()->subDay(),
                'valid_until' => now()->addDays(30),
                'is_active' => true,
            ]
        );
    }
}
