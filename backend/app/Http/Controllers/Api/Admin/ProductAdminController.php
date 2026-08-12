<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::with('node')
            ->orderBy('sort_order')
            ->paginate(20);

        return response()->json($products);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'                  => ['required', 'string', 'max:100'],
            'description'           => ['nullable', 'string'],
            'price'                 => ['required', 'numeric', 'min:0'],
            'billing_period'        => ['required', 'in:monthly,quarterly,yearly'],
            'ram'                   => ['required', 'integer', 'min:1'],
            'cpu'                   => ['required', 'integer', 'min:1'],
            'disk'                  => ['required', 'integer', 'min:1'],
            'backup_limit'          => ['required', 'integer', 'min:0'],
            'database_limit'        => ['required', 'integer', 'min:0'],
            'allocation_limit'      => ['required', 'integer', 'min:1'],
            'node_id'               => ['nullable', 'integer', 'exists:nodes,id'],
            'nest_id'               => ['nullable', 'integer'],
            'egg_id'                => ['nullable', 'integer'],
            'docker_image'          => ['nullable', 'string'],
            'startup_command'       => ['nullable', 'string'],
            'environment_variables' => ['nullable', 'array'],
            'features'              => ['nullable', 'array'],
            'is_active'             => ['boolean'],
            'is_featured'           => ['boolean'],
            'sort_order'            => ['integer', 'min:0'],
        ]);

        $validated['slug'] = Str::slug($validated['name']);

        // Ensure unique slug
        $baseSlug = $validated['slug'];
        $counter  = 1;
        while (Product::where('slug', $validated['slug'])->exists()) {
            $validated['slug'] = $baseSlug . '-' . $counter++;
        }

        $product = Product::create($validated);

        ActivityLog::record($request->user()->id, 'admin_product_created', 'product', $product->id, [
            'name' => $product->name,
        ]);

        return response()->json(['data' => $product], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name'                  => ['sometimes', 'string', 'max:100'],
            'description'           => ['nullable', 'string'],
            'price'                 => ['sometimes', 'numeric', 'min:0'],
            'billing_period'        => ['sometimes', 'in:monthly,quarterly,yearly'],
            'ram'                   => ['sometimes', 'integer', 'min:1'],
            'cpu'                   => ['sometimes', 'integer', 'min:1'],
            'disk'                  => ['sometimes', 'integer', 'min:1'],
            'backup_limit'          => ['sometimes', 'integer', 'min:0'],
            'database_limit'        => ['sometimes', 'integer', 'min:0'],
            'allocation_limit'      => ['sometimes', 'integer', 'min:1'],
            'node_id'               => ['nullable', 'integer', 'exists:nodes,id'],
            'nest_id'               => ['nullable', 'integer'],
            'egg_id'                => ['nullable', 'integer'],
            'docker_image'          => ['nullable', 'string'],
            'startup_command'       => ['nullable', 'string'],
            'environment_variables' => ['nullable', 'array'],
            'features'              => ['nullable', 'array'],
            'is_active'             => ['boolean'],
            'is_featured'           => ['boolean'],
            'sort_order'            => ['integer', 'min:0'],
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $product->update($validated);

        ActivityLog::record($request->user()->id, 'admin_product_updated', 'product', $product->id, [
            'changes' => $validated,
        ]);

        return response()->json(['data' => $product]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        // Soft-disable instead of hard delete to preserve order history
        $product->update(['is_active' => false]);

        ActivityLog::record($request->user()->id, 'admin_product_deleted', 'product', $product->id);

        return response()->json(['message' => 'Product deactivated.']);
    }

    public function toggle(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->update(['is_active' => !$product->is_active]);

        ActivityLog::record($request->user()->id, 'admin_product_toggled', 'product', $product->id, [
            'is_active' => $product->is_active,
        ]);

        return response()->json(['data' => ['is_active' => $product->is_active]]);
    }
}
