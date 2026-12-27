<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /** Earlier versions put made-up links on lessons booked online. Real links typed by a coach stay. */
    public function up(): void
    {
        DB::table('bookings')
            ->where(fn ($q) => $q->where('meeting_link', 'like', 'https://zoom.us/j/demo-%')
                ->orWhere('meeting_link', 'like', 'https://meet.google.com/eng-mama-%'))
            ->update(['meeting_link' => null]);
    }

    public function down(): void
    {
        // The removed links never worked, so there is nothing to bring back.
    }
};
