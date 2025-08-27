<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Using DB facade for direct SQL as it's more reliable for this specific change
        DB::statement('ALTER TABLE hr_info MODIFY age varchar(255) NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('ALTER TABLE hr_info MODIFY age varchar(255) NOT NULL');
    }
};
