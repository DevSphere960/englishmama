<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:60',
            'email' => 'nullable|email|max:120',
            'content' => 'required|string|max:1000',
            'rating' => 'nullable|integer|min:1|max:5',
            'commentable_type' => 'nullable|string|in:home,package,material,category,story',
            'commentable_id' => 'nullable|integer',
        ]);

        $comment = Comment::create([
            'user_id' => auth()->id(),
            'name' => $validated['name'],
            'email' => $validated['email'] ?? null,
            'content' => $validated['content'],
            'rating' => $validated['rating'] ?? 5,
            'commentable_type' => $validated['commentable_type'] ?? 'home',
            'commentable_id' => $validated['commentable_id'] ?? null,
            'likes' => 0,
            'is_approved' => false, // shown after the coach approves it under Reviews
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! Your review will appear after the coach reads it.',
            'comment' => $comment,
        ]);
    }

    public function like(Comment $comment): JsonResponse
    {
        abort_unless($comment->is_approved, 404);

        $comment->increment('likes');

        return response()->json([
            'success' => true,
            'likes' => $comment->likes,
        ]);
    }
}
