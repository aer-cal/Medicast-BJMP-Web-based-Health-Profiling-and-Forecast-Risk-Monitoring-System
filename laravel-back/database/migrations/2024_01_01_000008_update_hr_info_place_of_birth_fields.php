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
            // Remove the incorrect fields if they exist
            $table->dropColumn(['religion', 'group_pg']);
            
            // Add correct place of birth breakdown fields
            $table->string('pob_municipality', 255)->nullable()->after('place_of_birth');
            $table->string('pob_province', 255)->nullable()->after('pob_municipality');
            $table->string('pob_region', 255)->nullable()->after('pob_province');
            $table->string('pob_country', 255)->nullable()->after('pob_region');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('hr_info', function (Blueprint $table) {
            $table->dropColumn(['pob_municipality', 'pob_province', 'pob_region', 'pob_country']);
            $table->string('religion', 255)->nullable()->after('place_of_birth');
            $table->string('group_pg', 255)->nullable()->after('religion');
        });
    }
};
