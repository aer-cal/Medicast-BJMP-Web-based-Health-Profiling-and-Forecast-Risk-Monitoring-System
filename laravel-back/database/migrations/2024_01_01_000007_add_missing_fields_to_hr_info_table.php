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
        Schema::table('hr_info', function (Blueprint $table) {
            $table->string('religion', 255)->nullable()->after('place_of_birth');
            $table->string('group_pg', 255)->nullable()->after('religion');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('hr_info', function (Blueprint $table) {
            $table->dropColumn(['religion', 'group_pg']);
        });
    }
};
