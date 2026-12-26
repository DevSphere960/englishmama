<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            // Group classes have a title (kept in student_name) and no single e-mail address
            $table->string('student_email')->nullable()->change();
            $table->unsignedSmallInteger('group_size')->nullable()->after('lesson_type');
            // Which enquiry this lesson was booked from (if any)
            $table->unsignedBigInteger('enquiry_id')->nullable()->after('group_size')->index();
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn(['group_size', 'enquiry_id']);
        });
    }
};
