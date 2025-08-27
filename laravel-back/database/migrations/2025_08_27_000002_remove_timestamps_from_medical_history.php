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
        Schema::table('hr_a_medical_history', function (Blueprint $table) {
            // Remove timestamps columns if they exist
            if (Schema::hasColumn('hr_a_medical_history', 'created_at')) {
                $table->dropColumn('created_at');
            }
            if (Schema::hasColumn('hr_a_medical_history', 'updated_at')) {
                $table->dropColumn('updated_at');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('hr_a_medical_history', function (Blueprint $table) {
            // Add back timestamps columns
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }
};
