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

    /** The coach's working day on the calendar: first and last time that can be scheduled (minutes from midnight). */
    public const DAY_START = 6 * 60;

    public const DAY_END = 23 * 60;

    /**
     * Every 30-minute block of the day, "09:00 - 09:30" style. The calendar rows and
     * the Weekly Hours picker are built from this, so any time can be offered.
     *
     * @return list<string>
     */
    public static function grid(): array
    {
        $out = [];
        for ($m = self::DAY_START; $m < self::DAY_END; $m += 30) {
            $out[] = self::label($m, $m + 30);
        }

        return $out;
    }

    public static function label(int $from, int $to): string
    {
        return sprintf('%02d:%02d - %02d:%02d', intdiv($from, 60), $from % 60, intdiv($to, 60), $to % 60);
    }

    /**
     * "14:30 - 15:30" => [870, 930], or null if it is not a sensible time range.
     *
     * @return array{0:int,1:int}|null
     */
    public static function range(?string $slot): ?array
    {
        if (! $slot || ! preg_match('/^(\d{2}):(\d{2}) - (\d{2}):(\d{2})$/', $slot, $m)) {
            return null;
        }
        [$h1, $m1, $h2, $m2] = [(int) $m[1], (int) $m[2], (int) $m[3], (int) $m[4]];
        if ($h1 > 23 || $h2 > 23 || $m1 > 59 || $m2 > 59) {
            return null;
        }
        $from = $h1 * 60 + $m1;
        $to = $h2 * 60 + $m2;

        return $to > $from && $from >= self::DAY_START && $to <= self::DAY_END ? [$from, $to] : null;
    }

    /** Do two time ranges share any minute? A missing/odd value never overlaps. */
    public static function overlaps(?string $a, ?string $b): bool
    {
        $x = self::range($a);
        $y = self::range($b);

        return $x && $y && $x[0] < $y[1] && $y[0] < $x[1];
    }

    /** Validation rule: a real time range such as "16:15 - 17:15". */
    public static function rule(): \Closure
    {
        return function (string $attribute, mixed $value, \Closure $fail) {
            if (! self::range(is_string($value) ? $value : null)) {
                $fail('Please choose a start time and a length that fit between 06:00 and 23:00.');
            }
        };
    }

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
            $weekly[$day] = array_values(array_intersect(self::grid(), (array) $slots));
        }

        return $weekly;
    }

    /** @param array<int|string, list<string>> $weekly */
    public static function saveWeekly(array $weekly): void
    {
        $clean = [];
        foreach (range(1, 7) as $day) {
            $clean[$day] = array_values(array_intersect(self::grid(), (array) ($weekly[$day] ?? $weekly[(string) $day] ?? [])));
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
            ->filter()
            ->all();

        // A longer lesson (e.g. 10:00 - 11:00) also closes the 10:30 slot, so compare time ranges
        return array_values(array_filter(
            self::weekly()[$date->isoWeekday()],
            fn (string $slot) => ! collect($taken)->contains(fn ($t) => $t === $slot || self::overlaps($t, $slot)),
        ));
    }
}
