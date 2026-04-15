<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderRequest;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));

        $orders = Order::query()
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('order_number', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('pickup_address', 'like', "%{$search}%")
                        ->orWhere('delivery_address', 'like', "%{$search}%")
                        ->orWhere('pickup_city', 'like', "%{$search}%")
                        ->orWhere('delivery_city', 'like', "%{$search}%");
                });
            })
            ->latest('order_date')
            ->latest('id')
            ->get()
            ->values();

        $statusCounts = collect(Order::STATUS_OPTIONS)
            ->mapWithKeys(fn (string $status): array => [
                $status => Order::query()->where('status', $status)->count(),
            ]);

        return Inertia::render('orders/index', [
            'filters' => [
                'search' => $search,
            ],
            'orders' => $orders->map(fn (Order $order, int $index): array => $this->transformOrder($order, $index + 1))->all(),
            'summary' => [
                'total' => Order::query()->count(),
                'menunggu' => $statusCounts['menunggu'],
                'ditugaskan' => $statusCounts['ditugaskan'],
                'dalam_perjalanan' => $statusCounts['dalam_perjalanan'],
                'terkirim' => $statusCounts['terkirim'],
                'dibatalkan' => $statusCounts['dibatalkan'],
            ],
            'options' => $this->getOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('orders/create', [
            'options' => $this->getOptions(),
            'addressOptions' => $this->getAddressOptions(),
            'defaults' => [
                'order_date' => now()->format(DATE_ATOM),
                'status' => 'menunggu',
                'priority' => 'sedang',
                'coly_type' => 'dus',
                'coly_quantity' => 1,
            ],
        ]);
    }

    public function store(OrderRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $orderDate = Carbon::parse($validated['order_date']);

        DB::transaction(function () use ($validated, $orderDate): void {
            Order::query()->create([
                ...$validated,
                'order_date' => $orderDate,
                'order_number' => Order::generateOrderNumber($orderDate),
            ]);
        });

        return to_route('orders.index')->with('success', 'Order berhasil ditambahkan.');
    }

    public function show(Order $order): Response
    {
        return Inertia::render('orders/show', [
            'order' => $this->transformOrder($order),
            'options' => $this->getOptions(),
        ]);
    }

    public function edit(Order $order): Response
    {
        return Inertia::render('orders/edit', [
            'order' => $this->transformOrder($order),
            'options' => $this->getOptions(),
            'addressOptions' => $this->getAddressOptions(),
        ]);
    }

    public function update(OrderRequest $request, Order $order): RedirectResponse
    {
        $validated = $request->validated();

        $order->update([
            ...$validated,
            'order_date' => Carbon::parse($validated['order_date']),
        ]);

        return to_route('orders.index')->with('success', 'Order berhasil diperbarui.');
    }

    public function destroy(Order $order): RedirectResponse
    {
        $order->delete();

        return to_route('orders.index')->with('success', 'Order berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function transformOrder(Order $order, ?int $number = null): array
    {
        return [
            'id' => $order->id,
            'number' => $number,
            'order_number' => $order->order_number,
            'order_date' => $order->order_date?->toIso8601String(),
            'customer_name' => $order->customer_name,
            'phone' => $order->phone,
            'pickup_address' => $order->pickup_address,
            'pickup_city' => $order->pickup_city,
            'pickup_latitude' => $order->pickup_latitude ? (float) $order->pickup_latitude : null,
            'pickup_longitude' => $order->pickup_longitude ? (float) $order->pickup_longitude : null,
            'delivery_address' => $order->delivery_address,
            'delivery_city' => $order->delivery_city,
            'delivery_latitude' => $order->delivery_latitude ? (float) $order->delivery_latitude : null,
            'delivery_longitude' => $order->delivery_longitude ? (float) $order->delivery_longitude : null,
            'status' => $order->status,
            'priority' => $order->priority,
            'coly_type' => $order->coly_type,
            'coly_quantity' => $order->coly_quantity,
            'package_type' => $order->package_type,
            'notes' => $order->notes,
            'created_at' => $order->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, array<int, array<string, string>>>
     */
    protected function getOptions(): array
    {
        return [
            'statuses' => [
                ['label' => 'Menunggu', 'value' => 'menunggu'],
                ['label' => 'Ditugaskan', 'value' => 'ditugaskan'],
                ['label' => 'Dalam Perjalanan', 'value' => 'dalam_perjalanan'],
                ['label' => 'Terkirim', 'value' => 'terkirim'],
                ['label' => 'Dibatalkan', 'value' => 'dibatalkan'],
            ],
            'priorities' => [
                ['label' => 'Rendah', 'value' => 'rendah'],
                ['label' => 'Sedang', 'value' => 'sedang'],
                ['label' => 'Tinggi', 'value' => 'tinggi'],
            ],
            'colyTypes' => [
                ['label' => 'Dus', 'value' => 'dus'],
                ['label' => 'Ikat', 'value' => 'ikat'],
                ['label' => 'Plastik', 'value' => 'plastik'],
                ['label' => 'Karung', 'value' => 'karung'],
            ],
        ];
    }

    /**
     * @return array<string, array<int, array<string, string>>>
     */
    protected function getAddressOptions(): array
    {
        $pickupAddresses = Order::query()
            ->whereNotNull('pickup_address')
            ->where('pickup_address', '!=', '')
            ->latest('id')
            ->get(['pickup_address', 'pickup_city', 'pickup_latitude', 'pickup_longitude'])
            ->unique(fn (Order $order): string => mb_strtolower($order->pickup_address.'|'.$order->pickup_city))
            ->take(10)
            ->map(fn (Order $order): array => [
                'label' => trim($order->pickup_address.' '.($order->pickup_city ? "({$order->pickup_city})" : '')),
                'address' => $order->pickup_address,
                'city' => $order->pickup_city ?? '',
                'latitude' => $order->pickup_latitude ? (float) $order->pickup_latitude : null,
                'longitude' => $order->pickup_longitude ? (float) $order->pickup_longitude : null,
            ])
            ->values()
            ->all();

        $deliveryAddresses = Order::query()
            ->whereNotNull('delivery_address')
            ->where('delivery_address', '!=', '')
            ->latest('id')
            ->get(['delivery_address', 'delivery_city', 'delivery_latitude', 'delivery_longitude'])
            ->unique(fn (Order $order): string => mb_strtolower($order->delivery_address.'|'.$order->delivery_city))
            ->take(10)
            ->map(fn (Order $order): array => [
                'label' => trim($order->delivery_address.' '.($order->delivery_city ? "({$order->delivery_city})" : '')),
                'address' => $order->delivery_address,
                'city' => $order->delivery_city ?? '',
                'latitude' => $order->delivery_latitude ? (float) $order->delivery_latitude : null,
                'longitude' => $order->delivery_longitude ? (float) $order->delivery_longitude : null,
            ])
            ->values()
            ->all();

        return [
            'pickup' => $pickupAddresses,
            'delivery' => $deliveryAddresses,
        ];
    }
}
