<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('servers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('minecraft_version')->nullable();
            $table->string('software')->nullable(); // paper, purpur, vanilla, fabric, forge
            $table->unsignedBigInteger('pterodactyl_user_id')->nullable();
            $table->unsignedBigInteger('pterodactyl_server_id')->nullable()->unique();
            $table->string('identifier', 8)->nullable()->unique();
            $table->foreignId('node_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('allocation_id')->nullable();
            $table->string('ip', 45)->nullable();
            $table->unsignedSmallInteger('port')->nullable();
            $table->string('status')->default('PENDING');
            $table->string('provisioning_status')->default('WAITING');
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('suspended_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index('status');
            $table->index('expires_at');
        });

        Schema::create('provisioning_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('server_id')->constrained()->cascadeOnDelete();
            $table->string('step');
            $table->string('status'); // started, success, failed
            $table->text('message')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('created_at');

            $table->index(['server_id', 'step']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('provisioning_logs');
        Schema::dropIfExists('servers');
    }
};
