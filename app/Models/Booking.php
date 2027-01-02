<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'user_id',
        'student_name',
        'student_email',
        'student_phone',
        'booking_date',
        'time_slot',
        'timezone',
        'lesson_type',
        'group_size',
        'package_id',
        'enquiry_id',
        'platform',
        'english_level',
        'notes',
        'status',
        'meeting_link',
    ];

    /**
     * The coach may paste "zoom.us/j/123": it is saved as a full web address, so it always opens.
     *
     * @return Attribute<string|null, string|null>
     */
    protected function meetingLink(): Attribute
    {
        return Attribute::make(get: fn (?string $link) => $link, set: function (?string $link) {
            $link = trim((string) $link);

            return $link === '' ? null : (preg_match('#^https?://#i', $link) ? $link : 'https://'.$link);
        });
    }

    /** @param Builder<Booking> $query  Online lessons still to come that have no meeting link yet. */
    public function scopeMissingLink(Builder $query): void
    {
        $query->whereIn('status', ['pending', 'confirmed'])->whereIn('platform', ['zoom', 'google_meet'])
            ->whereDate('booking_date', '>=', now()->toDateString())
            ->where(fn ($q) => $q->whereNull('meeting_link')->orWhere('meeting_link', ''));
    }

    /**
     * What one student may see: their own lessons, plus the group classes of the programs they are in.
     *
     * @param  Builder<Booking>  $query
     */
    public function scopeForStudent(Builder $query, User $user): void
    {
        $email = $user->confirmedEmail();
        $programs = Enrollment::whereIn('status', ['active', 'paused'])
            ->where(fn ($q) => $q->where('user_id', $user->id)->orWhereRaw('LOWER(student_email) = ?', [$email]))
            ->pluck('package_id');

        $query->where('status', '!=', 'cancelled')->where(fn ($q) => $q
            ->where('user_id', $user->id)
            ->orWhereRaw('LOWER(student_email) = ?', [$email])
            ->orWhere(fn ($g) => $g->where('lesson_type', 'group')->whereIn('package_id', $programs)));
    }

    /**
     * Only what a student needs: never the coach's private notes or contact details.
     *
     * @return array<string, mixed>
     */
    public function forStudentView(): array
    {
        $group = $this->lesson_type === 'group';

        return [
            'id' => $this->id,
            'title' => $group ? ($this->student_name ?: 'Group class') : null,
            'date' => $this->booking_date->toDateString(),
            'time_slot' => $this->time_slot,
            'lesson_type' => $this->lesson_type,
            'platform' => $this->platform,
            'meeting_link' => $this->meeting_link,
            'status' => $this->status,
            'group' => $group,
        ];
    }

    protected $casts = [
        'booking_date' => 'date',
    ];
}
