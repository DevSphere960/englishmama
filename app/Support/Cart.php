<?php

namespace App\Support;

use App\Models\LearningMaterial;
use App\Models\Package;
use Illuminate\Validation\ValidationException;

/**
 * Turns the cart sent by the browser into real order lines. Only the product and
 * the quantity are taken from the browser: names and prices come from the database,
 * so nobody can change what they pay.
 */
class Cart
{
    /**
     * @param  array<int, mixed>  $items
     * @return array<int, array<string, mixed>>
     */
    public static function lines(array $items): array
    {
        if ($items === [] || count($items) > 30) {
            throw ValidationException::withMessages(['items' => 'Your cart is empty or too big.']);
        }

        return array_values(array_map(self::line(...), $items));
    }

    /** @return array<string, mixed> */
    private static function line(mixed $item): array
    {
        $id = is_array($item) && is_scalar($item['id'] ?? null) ? (string) $item['id'] : '';
        $isPdf = preg_match('/^mat-\d{1,9}$/', $id) === 1;

        $product = match (true) {
            $isPdf => LearningMaterial::where('is_active', true)->find((int) substr($id, 4)),
            preg_match('/^\d{1,9}$/', $id) === 1 => Package::where('is_active', true)->find((int) $id),
            default => null,
        };

        if (! $product) {
            throw ValidationException::withMessages([
                'items' => 'Something in your cart is no longer available. Please remove it and add it again.',
            ]);
        }

        $quantity = filter_var($item['quantity'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 50]]);

        if ($quantity === false) {
            throw ValidationException::withMessages(['items' => 'Please check the quantity in your cart.']);
        }

        return [
            'id' => $isPdf ? $id : $product->id,
            'slug' => $product->slug,
            'name' => $isPdf ? $product->title : $product->name,
            'price' => (float) $product->price,
            'currency' => 'GBP',
            'category' => $product->category,
            'type' => $isPdf ? 'PDF' : 'package',
            'quantity' => $quantity,
        ];
    }
}
