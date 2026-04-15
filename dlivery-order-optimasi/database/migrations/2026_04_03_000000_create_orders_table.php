<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_number')->unique();
            $table->dateTime('order_date');
            $table->string('customer_name');
            $table->string('phone');
            $table->text('pickup_address');
            $table->string('pickup_city')->nullable();
            $table->text('delivery_address');
            $table->string('delivery_city')->nullable();
            $table->string('status')->default('menunggu');
            $table->string('priority')->default('sedang');
            $table->string('coly_type')->default('dus');
            $table->unsignedInteger('coly_quantity')->default(1);
            $table->string('package_type')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('order_date');
            $table->index('status');
            $table->index('priority');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
