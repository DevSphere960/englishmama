<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A free-text note the coach pins to a calendar day (time_slot null) or to one slot.
        Schema::create('calendar_notes', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('time_slot', 30)->nullable();
            $table->text('body');
            $table->timestamps();

            $table->index(['date', 'time_slot']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calendar_notes');
    }
};
