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
        Schema::create('routes', function (Blueprint $table): void {
            $table->id();
            $table->string('route_number')->unique();
            $table->foreignId('driver_id')->constrained('drivers')->onDelete('cascade');
            $table->time('start_time');
            $table->time('estimated_end_time');
            $table->string('status')->default('Aktif');
            $table->string('total_distance')->nullable();
            $table->timestamps();

            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('routes');
    }
};
