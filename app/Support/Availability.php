<?php

namespace App\Support;

use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\SiteSetting;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

/**
 * Which lesson slots the coach offers: a weekly template (stored in site_settings)
 * minus blocked time off, minus slots already booked.
 */
class Availability
{
    /** Every slot the booking page can offer, in order. */
    public const SLOTS = [
        '09:00 - 09:30',
        '10:00 - 10:30',
        '11:30 - 12:00',
        '13:00 - 13:30',
        '14:00 - 14:30',
        '15:30 - 16:00',
        '17:00 - 17:30',
        '18:30 - 19:00',
        '19:30 - 20:00',
    ];

    private const SETTING = 'weekly_slots';

    /**
     * Weekly template keyed by ISO weekday (1 = Monday … 7 = Sunday).
     * Until the coach saves one, every slot is open every day (the original behaviour).
     *
     * @return array<int, list<string>>
     */
    public static function weekly(): array
    {
        $saved = json_decode((string) SiteSetting::get(self::SETTING, ''), true);
        $weekly = [];

        foreach (range(1, 7) as $day) {
            $slots = is_array($saved) ? ($saved[$day] ?? $saved[(string) $day] ?? []) : self::SLOTS;
            $weekly[$day] = array_values(array_intersect(self::SLOTS, (array) $slots));
        }

        return $weekly;
    }

    /** @param array<int|string, list<string>> $weekly */
    public static function saveWeekly(array $weekly): void
    {
        $clean = [];
        foreach (range(1, 7) as $day) {
            $clean[$day] = array_values(array_intersect(self::SLOTS, (array) ($weekly[$day] ?? $weekly[(string) $day] ?? [])));
        }

        SiteSetting::set(self::SETTING, json_encode($clean), 'booking');
    }

    /**
     * Slots a student can still book on $date.
     *
     * @return list<string>
     */
    public static function openSlots(CarbonInterface|string $date): array
    {
        $date = Carbon::parse($date);
        $day = $date->toDateString();

        $blocked = BlockedSlot::whereDate('date', $day)->get();
        if ($blocked->contains(fn ($b) => $b->time_slot === null)) {
            return [];
        }

        $taken = Booking::whereDate('booking_date', $day)
            ->whereIn('status', ['confirmed', 'pending'])
            ->pluck('time_slot')
            ->merge($blocked->pluck('time_slot'))
            ->all();

        return array_values(array_diff(self::weekly()[$date->isoWeekday()], $taken));
    }
}
