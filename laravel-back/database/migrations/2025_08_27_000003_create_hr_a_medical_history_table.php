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
        Schema::dropIfExists('hr_a_medical_history');
        
        Schema::create('hr_a_medical_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hr_info_id')->constrained('hr_info')->onDelete('cascade');
            $table->string('present_health_condition')->nullable();
            $table->string('pediatric_history')->nullable();
            $table->string('major_adult_illnesses')->nullable();
            $table->string('major_surgeries')->nullable();
            $table->string('serious_physical_injuries')->nullable();
            $table->string('limit_in_range_of_motion')->nullable();
            $table->string('medications_history')->nullable();
            $table->string('history_of_transfusions')->nullable();
            $table->string('mental_emotional_problems')->nullable();
            $table->string('blood_type')->nullable();
            $table->string('allergies')->nullable();
            $table->tinyInteger('fm_hypertension')->nullable();
            $table->tinyInteger('fm_stroke')->nullable();
            $table->tinyInteger('fm_heartAttack')->nullable();
            $table->tinyInteger('fm_diabetes')->nullable();
            $table->tinyInteger('fm_asthma')->nullable();
            $table->tinyInteger('fm_kidneyDisease')->nullable();
            $table->tinyInteger('fm_cancer')->nullable();
            $table->string('fm_others')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hr_a_medical_history');
    }
};
