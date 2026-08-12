<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::active()
            ->with('node')
            ->orderBy('sort_order')
            ->orderBy('price')
            ->get()
            ->map(fn ($p) => $this->productResource($p));

        return response()->json(['data' => $products]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::active()->where('slug', $slug)->with('node')->firstOrFail();
        return response()->json(['data' => $this->productResource($product)]);
    }

    private function productResource(Product $product): array
    {
        return [
            'id'               => $product->id,
            'name'             => $product->name,
            'slug'             => $product->slug,
            'description'      => $product->description,
            'price'            => (float) $product->price,
            'price_formatted'  => $product->price_formatted,
            'billing_period'   => $product->billing_period,
            'ram'              => $product->ram,
            'cpu'              => $product->cpu,
            'disk'             => $product->disk,
            'backup_limit'     => $product->backup_limit,
            'database_limit'   => $product->database_limit,
            'allocation_limit' => $product->allocation_limit,
            'features'         => $product->features ?? [],
            'is_featured'      => $product->is_featured,
            'sort_order'       => $product->sort_order,
            'node'             => $product->node ? [
                'location' => $product->node->location,
                'fqdn'     => $product->node->fqdn,
            ] : null,
        ];
    }
}
