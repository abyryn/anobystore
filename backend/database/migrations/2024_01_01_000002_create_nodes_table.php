<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nodes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedBigInteger('pterodactyl_node_id')->unique();
            $table->string('location');
            $table->string('fqdn');
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('ram')->comment('MB');
            $table->unsignedInteger('disk')->comment('MB');
            $table->unsignedInteger('cpu')->comment('Percent');
            $table->integer('memory_overallocate')->default(0);
            $table->integer('disk_overallocate')->default(0);
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nodes');
    }
};
