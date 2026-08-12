<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->string('billing_period')->default('monthly');  // monthly, quarterly, yearly
            $table->unsignedSmallInteger('ram')->comment('GB');
            $table->unsignedSmallInteger('cpu')->comment('Percent');
            $table->unsignedInteger('disk')->comment('GB');
            $table->unsignedTinyInteger('backup_limit')->default(1);
            $table->unsignedTinyInteger('database_limit')->default(1);
            $table->unsignedTinyInteger('allocation_limit')->default(1);
            $table->foreignId('node_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('nest_id')->nullable();
            $table->unsignedBigInteger('egg_id')->nullable();
            $table->string('docker_image')->nullable();
            $table->text('startup_command')->nullable();
            $table->json('environment_variables')->nullable();
            $table->json('features')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
