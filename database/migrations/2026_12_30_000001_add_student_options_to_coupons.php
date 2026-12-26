<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            // One use per student (matched by the email they check out with)
            $table->boolean('once_per_customer')->default(false)->after('max_uses');
            // Show the offer to logged-in students on their dashboard
            $table->boolean('is_public')->default(false)->after('is_active');
            // What students read about the offer, e.g. "10% off your first package"
            $table->string('offer_text')->nullable()->after('is_public');
        });
    }

    public function down(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            $table->dropColumn(['once_per_customer', 'is_public', 'offer_text']);
        });
    }
};
