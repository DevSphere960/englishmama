<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One private conversation per student account
        Schema::create('chat_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // the student
            $table->boolean('from_coach')->default(false);
            $table->text('body');
            $table->timestamp('read_at')->nullable(); // read by the other side
            $table->timestamps();
            $table->index(['user_id', 'id']);
            $table->index(['from_coach', 'read_at']);
        });

        Schema::create('homework', function (Blueprint $table) {
            $table->id();
            $table->string('title', 150);
            $table->text('instructions');
            $table->string('link', 500)->nullable();
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->date('due_on')->nullable();
            $table->foreignId('package_id')->nullable()->constrained()->nullOnDelete(); // given to a whole program
            $table->timestamps();
        });

        // One row per student the homework was given to
        Schema::create('homework_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('homework_id')->constrained('homework')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('status', 12)->default('todo'); // todo | submitted | redo | done
            $table->text('answer')->nullable();
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->text('feedback')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->unique(['homework_id', 'user_id']);
            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homework_students');
        Schema::dropIfExists('homework');
        Schema::dropIfExists('chat_messages');
    }
};
