<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The PayPal payment that belongs to this order, so no other payment can settle it
        Schema::table('orders', fn (Blueprint $t) => $t->string('paypal_order_id', 64)->nullable()->index());
        // The account that booked, so a student sees their lesson without relying on the email alone
        Schema::table('bookings', fn (Blueprint $t) => $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete());
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $t) {
            $t->dropIndex(['paypal_order_id']);
            $t->dropColumn('paypal_order_id');
        });
        Schema::table('bookings', fn (Blueprint $t) => $t->dropConstrainedForeignId('user_id'));
    }
};
