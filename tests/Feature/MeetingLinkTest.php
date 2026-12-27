<?php

use App\Mail\AutoMail;
use App\Models\Booking;
use App\Models\User;
use App\Support\Availability;
use Illuminate\Support\Facades\Mail;

function lessonWithoutLink(array $more = []): Booking
{
    return Booking::create([...['student_name' => 'Ola', 'student_email' => 'ola@example.com', 'booking_date' => now()->addDays(2), 'time_slot' => '10:00 - 10:30', 'lesson_type' => '1to1', 'platform' => 'zoom', 'status' => 'confirmed'], ...$more]);
}

test('a lesson booked online never gets a made-up link', function () {
    $day = collect(range(1, 14))->map(fn ($d) => now()->addDays($d)->toDateString())->first(fn ($d) => Availability::openSlots($d) !== []);
    $slots = Availability::openSlots($day);

    $this->postJson('/api/booking', ['student_name' => 'Ola', 'student_email' => 'ola@example.com', 'booking_date' => $day, 'time_slot' => $slots[0], 'lesson_type' => 'trial_lesson', 'platform' => 'zoom'])->assertOk();
    $this->actingAs(User::factory()->create(['role' => 'student']))
        ->post('/student/book', ['booking_date' => $day, 'time_slot' => $slots[1], 'lesson_type' => '1to1', 'platform' => 'google_meet'])->assertRedirect();

    expect(Booking::count())->toBe(2)->and(Booking::whereNotNull('meeting_link')->count())->toBe(0);
});

test('the coach adds a link and the student gets it once by email and in the dashboard', function () {
    $student = User::factory()->create(['role' => 'student', 'email' => 'ola@example.com']);
    $coach = User::factory()->create(['role' => 'admin']);
    $lesson = lessonWithoutLink();
    $this->actingAs($coach)->get('/coach')->assertInertia(fn ($p) => $p->where('attention.links', 1));

    Mail::fake();
    $save = fn () => $this->actingAs($coach)->put("/admin/bookings/{$lesson->id}", ['meeting_link' => 'zoom.us/j/12345'])->assertSessionHasNoErrors();
    $save();
    $save();

    expect($lesson->fresh()->meeting_link)->toBe('https://zoom.us/j/12345');
    expect(Mail::sent(AutoMail::class)->count() + Mail::queued(AutoMail::class)->count())->toBe(1);
    $this->get('/coach')->assertInertia(fn ($p) => $p->where('attention.links', 0));
    $this->actingAs($student)->get('/student')->assertInertia(fn ($p) => $p->where('upcoming.0.meeting_link', 'https://zoom.us/j/12345'));
});

test('no link email for past or cancelled lessons', function () {
    Mail::fake();
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    foreach ([lessonWithoutLink(['booking_date' => now()->subDay()]), lessonWithoutLink(['status' => 'cancelled'])] as $lesson) {
        $this->put("/admin/bookings/{$lesson->id}", ['meeting_link' => 'https://meet.google.com/abc-defg-hij'])->assertRedirect();
    }

    Mail::assertNothingOutgoing();
});
