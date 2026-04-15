<?php

namespace Tests\Feature\Orders;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_view_order_index(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $response = $this
            ->actingAs($user)
            ->get('/orders');

        $response->assertOk();
    }

    public function test_order_number_is_generated_automatically_when_creating_order(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $response = $this
            ->actingAs($user)
            ->post('/orders', [
                'order_date' => '2026-04-03T09:08:00+07:00',
                'customer_name' => 'PT Maju Jaya',
                'phone' => '081234567890',
                'pickup_address' => 'Jl. Manyar Kertoarjo, Surabaya',
                'pickup_city' => 'Surabaya',
                'delivery_address' => 'Jl. Sudirman No. 1, Jakarta',
                'delivery_city' => 'Jakarta Pusat',
                'status' => 'menunggu',
                'priority' => 'sedang',
                'coly_type' => 'dus',
                'coly_quantity' => 1,
                'package_type' => 'Elektronik',
                'notes' => 'Handle with care',
            ]);

        $response->assertRedirect('/orders');

        $this->assertDatabaseHas('orders', [
            'customer_name' => 'PT Maju Jaya',
            'order_number' => 'ORD010304',
        ]);
    }

    public function test_order_quantity_must_be_at_least_one(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $response = $this
            ->actingAs($user)
            ->from('/orders/create')
            ->post('/orders', [
                'order_date' => now()->toIso8601String(),
                'customer_name' => 'PT Maju Jaya',
                'phone' => '081234567890',
                'pickup_address' => 'Jl. Pickup',
                'pickup_city' => 'Surabaya',
                'delivery_address' => 'Jl. Pengiriman',
                'delivery_city' => 'Jakarta',
                'status' => 'menunggu',
                'priority' => 'sedang',
                'coly_type' => 'dus',
                'coly_quantity' => 0,
            ]);

        $response->assertRedirect('/orders/create');
        $response->assertSessionHasErrors('coly_quantity');
    }

    public function test_authenticated_user_can_update_and_delete_order(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $order = Order::query()->create([
            'order_number' => 'ORD010304',
            'order_date' => now(),
            'customer_name' => 'PT Maju Jaya',
            'phone' => '081234567890',
            'pickup_address' => 'Jl. Pickup',
            'pickup_city' => 'Surabaya',
            'delivery_address' => 'Jl. Pengiriman',
            'delivery_city' => 'Jakarta',
            'status' => 'menunggu',
            'priority' => 'sedang',
            'coly_type' => 'dus',
            'coly_quantity' => 1,
        ]);

        $updateResponse = $this
            ->actingAs($user)
            ->put("/orders/{$order->id}", [
                'order_date' => now()->addHour()->toIso8601String(),
                'customer_name' => 'PT Sukses Bersama',
                'phone' => '081111111111',
                'pickup_address' => 'Jl. Pickup Baru',
                'pickup_city' => 'Surabaya',
                'delivery_address' => 'Jl. Pengiriman Baru',
                'delivery_city' => 'Bandung',
                'status' => 'ditugaskan',
                'priority' => 'tinggi',
                'coly_type' => 'ikat',
                'coly_quantity' => 5,
                'package_type' => 'Makanan',
                'notes' => 'Prioritas tinggi',
            ]);

        $updateResponse->assertRedirect('/orders');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'customer_name' => 'PT Sukses Bersama',
            'status' => 'ditugaskan',
            'priority' => 'tinggi',
        ]);

        $deleteResponse = $this
            ->actingAs($user)
            ->delete("/orders/{$order->id}");

        $deleteResponse->assertRedirect('/orders');
        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
    }
}
