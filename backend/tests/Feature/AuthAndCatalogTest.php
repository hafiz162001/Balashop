<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Ahmad Dani',
            'email' => 'ahmad@example.com',
            'phone_number' => '081234567890',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => ['user', 'token', 'token_type'],
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'ahmad@example.com',
            'role' => 'customer',
        ]);
    }

    public function test_user_can_login_and_fetch_profile(): void
    {
        $user = User::factory()->create([
            'email' => 'siti@example.com',
            'password' => bcrypt('password123'),
        ]);

        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'siti@example.com',
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200);
        $token = $loginResponse->json('data.token');

        $profileResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $profileResponse->assertStatus(200)
            ->assertJsonPath('data.user.email', 'siti@example.com');
    }

    public function test_public_can_browse_products_with_category_and_search_filter(): void
    {
        $category = Category::create([
            'name' => 'Elektronik',
            'slug' => 'elektronik',
        ]);

        Product::create([
            'category_id' => $category->id,
            'name' => 'Mechanical Keyboard RGB',
            'slug' => 'mechanical-keyboard-rgb',
            'price' => 500000,
            'stock' => 10,
            'weight_grams' => 800,
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $category->id,
            'name' => 'Wireless Mouse Gaming',
            'slug' => 'wireless-mouse-gaming',
            'price' => 250000,
            'stock' => 5,
            'weight_grams' => 200,
            'is_active' => true,
        ]);

        // Search test
        $response = $this->getJson('/api/v1/products?search=Keyboard');
        $response->assertStatus(200)
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.data.0.name', 'Mechanical Keyboard RGB');

        // Category filter test
        $categoryResponse = $this->getJson('/api/v1/products?category=elektronik');
        $categoryResponse->assertStatus(200)
            ->assertJsonPath('data.total', 2);
    }
}
