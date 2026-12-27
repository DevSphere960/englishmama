<?php

use App\Models\ChatMessage;
use App\Models\Enrollment;
use App\Models\Homework;
use App\Models\HomeworkStudent;
use App\Models\Package;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->coach = User::factory()->create(['role' => 'admin']);
    $this->anna = User::factory()->create(['role' => 'student', 'name' => 'Anna']);
    $this->ben = User::factory()->create(['role' => 'student', 'name' => 'Ben']);
});

test('student and coach can chat in private, with unread counts on both sides', function () {
    $this->actingAs($this->anna)->post('/student/chat', ['body' => 'Hello coach'])->assertSessionHasNoErrors();
    $this->actingAs($this->coach)->get('/coach/chat')->assertInertia(fn ($p) => $p->component('admin/Chat')
        ->where('adminCounts.unreadChats', 1)->has('threads', 1)->where('threads.0.unread', 1)->has('messages', 0));
    $this->actingAs($this->coach)->get('/coach')->assertInertia(fn ($p) => $p->where('attention.chats', 1));

    $this->actingAs($this->coach)->post("/coach/chat/{$this->anna->id}/read");
    $this->actingAs($this->coach)->post("/coach/chat/{$this->anna->id}", ['body' => 'Hi Anna'])->assertSessionHasNoErrors();
    $this->actingAs($this->coach)->get("/coach/chat?student={$this->anna->id}")->assertInertia(fn ($p) => $p
        ->where('adminCounts.unreadChats', 0)->has('messages', 2)->where('messages.1.mine', true));

    $this->actingAs($this->anna)->get('/student/messages')->assertInertia(fn ($p) => $p
        ->where('studentUnread', 1)->has('chat', 2)->where('chat.0.mine', true)->where('chat.0.read', true)->where('chat.1.body', 'Hi Anna'));
    $this->actingAs($this->anna)->post('/student/chat/read');
    $this->actingAs($this->anna)->get('/student/messages')->assertInertia(fn ($p) => $p->where('studentUnread', 0));

    // Ben sees nothing of it, and students cannot use the coach side
    $this->actingAs($this->ben)->get('/student/messages')->assertInertia(fn ($p) => $p->has('chat', 0)->where('studentUnread', 0));
    $this->actingAs($this->ben)->get("/coach/chat?student={$this->anna->id}")->assertForbidden();
    $this->actingAs($this->ben)->post("/coach/chat/{$this->anna->id}", ['body' => 'x'])->assertForbidden();
    $this->actingAs($this->anna)->post('/student/chat', ['body' => ''])->assertSessionHasErrors('body');
    expect(ChatMessage::count())->toBe(2);
});

test('homework goes from the coach to the student and back with feedback', function () {
    Storage::fake('local');
    $this->actingAs($this->coach)->post('/coach/homework', [
        'title' => 'My weekend', 'instructions' => 'Write 8 sentences.', 'link' => '', 'due_on' => now()->addWeek()->toDateString(),
        'student_ids' => [$this->anna->id, $this->coach->id], 'file' => UploadedFile::fake()->create('task.pdf', 20),
    ])->assertSessionHasNoErrors()->assertSessionHas('success', 'Homework sent to 1 student.');

    $a = HomeworkStudent::sole();
    expect($a->user_id)->toBe($this->anna->id);
    $url = "/student/homework/{$a->id}";

    $res = $this->actingAs($this->anna)->get('/student/homework')->assertInertia(fn ($p) => $p->component('student/Homework')
        ->has('items', 1)->where('items.0.homework.title', 'My weekend')->where('studentHomework', 1));
    expect(json_encode($res->viewData('page')))->not->toContain('file_path');
    $this->actingAs($this->anna)->get('/student')->assertInertia(fn ($p) => $p->has('homework', 1));
    $this->actingAs($this->anna)->get("$url/file")->assertOk()->assertDownload('task.pdf');

    // An empty answer and a dangerous file are refused; the coach cannot review nothing
    $this->actingAs($this->anna)->post($url, [])->assertSessionHasErrors('answer');
    $this->actingAs($this->anna)->post($url, ['file' => UploadedFile::fake()->create('x.html', 1)])->assertSessionHasErrors('file');
    $this->actingAs($this->coach)->put("/coach/homework-answers/{$a->id}", ['status' => 'done'])->assertSessionHas('error');

    $this->actingAs($this->anna)->post($url, ['answer' => 'I went to London.', 'file' => UploadedFile::fake()->create('voice.m4a', 30)])->assertSessionHasNoErrors();
    $this->actingAs($this->coach)->get('/coach/homework')->assertInertia(fn ($p) => $p->where('adminCounts.homeworkToReview', 1)->where('homework.0.students.0.answer', 'I went to London.'));
    $this->actingAs($this->coach)->get("/coach/homework-answers/{$a->id}/file")->assertDownload('voice.m4a');

    // Try again needs a reason, then the student improves it and finishes
    $this->actingAs($this->coach)->put("/coach/homework-answers/{$a->id}", ['status' => 'redo', 'feedback' => ''])->assertSessionHasErrors('feedback');
    $this->actingAs($this->coach)->put("/coach/homework-answers/{$a->id}", ['status' => 'redo', 'feedback' => 'Add more detail'])->assertSessionHas('success');
    $this->actingAs($this->anna)->get('/student/homework')->assertInertia(fn ($p) => $p->where('items.0.status', 'redo')->where('items.0.feedback', 'Add more detail'));
    $this->actingAs($this->anna)->post($url, ['answer' => 'I went to London by train.'])->assertSessionHasNoErrors();
    $this->actingAs($this->coach)->put("/coach/homework-answers/{$a->id}", ['status' => 'done', 'feedback' => 'Great'])->assertSessionHas('success');
    $this->actingAs($this->anna)->post($url, ['answer' => 'changed'])->assertSessionHas('error');
    expect($a->refresh()->answer)->toBe('I went to London by train.')->and($a->status)->toBe('done');

    // Ben cannot open Anna's work
    foreach (["$url/file", "$url/my-file"] as $private) {
        $this->actingAs($this->ben)->get($private)->assertNotFound();
    }
    $this->actingAs($this->ben)->post($url, ['answer' => 'x'])->assertNotFound();
    $this->actingAs($this->ben)->get("/coach/homework-answers/{$a->id}/file")->assertForbidden();

    // Editing keeps the answers; deleting removes the files too
    $h = Homework::sole();
    $this->actingAs($this->coach)->post("/coach/homework/{$h->id}", ['title' => 'New title', 'instructions' => 'Same'])->assertSessionHasNoErrors();
    expect($h->refresh()->title)->toBe('New title')->and($h->students()->count())->toBe(1);
    $this->actingAs($this->coach)->delete("/coach/homework/{$h->id}")->assertSessionHas('success');
    expect(HomeworkStudent::count())->toBe(0)->and(Storage::disk('local')->allFiles('homework'))->toBe([]);
});

test('homework for a program reaches its active students only', function () {
    $p = Package::create(['slug' => 'plus', 'name' => 'Plus', 'description' => 'x', 'price' => 20, 'is_active' => true]);
    $give = fn () => $this->actingAs($this->coach)->post('/coach/homework', ['title' => 'T', 'instructions' => 'I', 'package_id' => $p->id]);
    $give()->assertSessionHasErrors('student_ids'); // nobody in it yet

    foreach ([[$this->anna, 'active'], [$this->ben, 'paused']] as [$u, $status]) {
        Enrollment::create(['user_id' => $u->id, 'student_name' => $u->name, 'student_email' => $u->email, 'package_id' => $p->id, 'status' => $status, 'source' => 'coach']);
    }
    $give()->assertSessionHasNoErrors();
    expect(HomeworkStudent::pluck('user_id')->all())->toBe([$this->anna->id]);
    $this->actingAs($this->coach)->post('/coach/homework', ['title' => 'T', 'instructions' => 'I', 'student_ids' => []])->assertSessionHasErrors('student_ids');
});
