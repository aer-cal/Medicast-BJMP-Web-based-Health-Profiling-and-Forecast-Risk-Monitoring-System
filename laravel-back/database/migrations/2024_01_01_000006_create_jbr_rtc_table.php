<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('jbr_rtc', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('jbr_info_id');
            $table->string('letter', 1);
            $table->string('sc', 150)->nullable();
            $table->string('br', 150)->nullable();
            
            $table->foreign('jbr_info_id')->references('id')->on('jbr_info')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('jbr_rtc');
    }
};
