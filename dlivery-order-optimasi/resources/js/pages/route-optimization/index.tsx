import * as React from 'react';
import { Head } from '@inertiajs/react';
import { LoaderCircle, MapPin, Zap, Info, Navigation2, Check, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppSelect, type AppSelectOption } from '@/components/app-select';

type OrderItem = {
    id: number;
    number: number;
    order_number: string;
    customer_name: string;
    phone: string;
    pickup_address: string;
    pickup_city: string;
    delivery_address: string;
    delivery_city: string;
    delivery_latitude: number | null;
    delivery_longitude: number | null;
    priority: string;
    coly_quantity: number;
    coly_type: string;
    package_type: string;
    status: string;
    weight_label: string;
};

type VehicleOption = AppSelectOption & {
    driver_name: string;
    type: string;
};

type OptimizedRouteItem = {
    sequence: number;
    order_id: number;
    order_number: string;
    lat: number;
    lng: number;
    priority: string;
};

type OptimizationResult = {
    optimized_route: OptimizedRouteItem[];
    total_distance_km: number;
    best_fitness: number;
    generations_log: Array<{ generation: number; best_fitness: number; avg_fitness: number }>;
    execution_time_ms: number;
};

type Props = {
    orders: OrderItem[];
    vehicles: VehicleOption[];
    defaults: {
        population_size: number;
        max_generations: number;
        crossover_rate: number;
        mutation_rate: number;
    };
    summary: {
        pending_orders: number;
        available_vehicles: number;
    };
};

async function loadGoogleMaps(): Promise<void> {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    const w = window as any;
    if (w.google?.maps?.importLibrary) return;

    if (!w.__googleMapsPlacesPromise) {
        w.__googleMapsPlacesPromise = new Promise<void>((resolve, reject) => {
            ((config: { key: string; v: string }) => {
                const doc = document;
                const googleObject = (w['google'] ||= {});
                const mapsObject = (googleObject.maps ||= {});
                const requestedLibraries = new Set<string>();
                const params = new URLSearchParams();
                let loaderPromise: Promise<void> | null = null;

                const loadScript = () => {
                    if (!loaderPromise) {
                        loaderPromise = new Promise<void>((loaderResolve, loaderReject) => {
                            const script = doc.createElement('script');
                            params.set('key', config.key);
                            params.set('v', config.v);
                            params.set('loading', 'async');
                            params.set('callback', 'google.maps.__ib__');
                            params.set('libraries', [...requestedLibraries].join(','));
                            script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
                            script.async = true;
                            script.defer = true;
                            mapsObject['__ib__'] = () => loaderResolve();
                            script.onerror = () => loaderReject(new Error('Gagal memuat Google Maps.'));
                            doc.head.appendChild(script);
                        });
                    }
                    return loaderPromise;
                };

                if (!mapsObject['importLibrary']) {
                    mapsObject['importLibrary'] = (library: string, ...args: unknown[]) => {
                        requestedLibraries.add(library);
                        return loadScript().then(() => mapsObject['importLibrary'](library, ...args));
                    };
                }
            })({ key: apiKey, v: 'weekly' });

            w.google.maps
                .importLibrary('places')
                .then(() => resolve())
                .catch(() => reject(new Error('Gagal memuat Google Maps Places.')));
        });
    }

    await w.__googleMapsPlacesPromise;
}

const MARKER_COLORS = [
    '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6',
    '#EC4899', '#06B6D4', '#F97316', '#6366F1', '#14B8A6',
];

function OrderMap({ orders, optimizedRoute }: { orders: OrderItem[]; optimizedRoute: OptimizedRouteItem[] | null }) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const mapDivRef = React.useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = React.useRef<any>(null);
    const markersRef = React.useRef<any[]>([]);
    const polylineRef = React.useRef<any>(null);
    const [mapReady, setMapReady] = React.useState(false);

    const w = window as any;

    React.useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                await loadGoogleMaps();
                if (cancelled || !containerRef.current) return;
                const mapDiv = document.createElement('div');
                mapDiv.style.width = '100%';
                mapDiv.style.height = '100%';
                mapDiv.style.minHeight = '280px';
                mapDiv.style.borderRadius = '12px';
                containerRef.current.appendChild(mapDiv);
                mapDivRef.current = mapDiv;

                const { Map } = await w.google.maps.importLibrary('maps');
                await w.google.maps.importLibrary('places');

                const map = new Map(mapDiv, {
                    center: { lat: -6.2, lng: 106.8 },
                    zoom: 12,
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: false,
                    styles: [
                        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
                    ],
                });

                mapInstanceRef.current = map;
                setMapReady(true);
            } catch {

            }
        })();

        return () => {
            cancelled = true;
            if (mapDivRef.current && containerRef.current?.contains(mapDivRef.current)) {
                containerRef.current.removeChild(mapDivRef.current);
                mapDivRef.current = null;
            }
        };
    }, []);

    // Place markers
    React.useEffect(() => {
        if (!mapReady || !mapInstanceRef.current) return;

        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        if (orders.length === 0) return;

        const bounds = new w.google.maps.LatLngBounds();

        const placeMarker = (position: any, order: OrderItem, idx: number) => {
            const color = MARKER_COLORS[idx % MARKER_COLORS.length];

            const marker = new w.google.maps.Marker({
                map: mapInstanceRef.current,
                position,
                title: `${order.order_number} - ${order.customer_name}`,
                label: {
                    text: String(idx + 1),
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 'bold',
                },
                icon: {
                    path: w.google.maps.SymbolPath.CIRCLE,
                    scale: 14,
                    fillColor: color,
                    fillOpacity: 1,
                    strokeColor: '#fff',
                    strokeWeight: 2,
                },
            });

            const infoWindow = new w.google.maps.InfoWindow({
                content: `
                    <div style="padding:4px 0;font-family:sans-serif">
                        <strong>${order.order_number}</strong><br/>
                        <span style="color:#555">${order.customer_name}</span><br/>
                        <small style="color:#888">${order.delivery_address}</small>
                    </div>
                `,
            });

            marker.addListener('click', () => {
                infoWindow.open(mapInstanceRef.current, marker);
            });

            markersRef.current.push(marker);
            bounds.extend(position);
        };

        (async () => {
            // Orders with stored coordinates – place immediately
            const ordersWithCoords = orders.filter((o) => o.delivery_latitude && o.delivery_longitude);
            const ordersWithoutCoords = orders.filter((o) => !o.delivery_latitude || !o.delivery_longitude);

            ordersWithCoords.forEach((order) => {
                const idx = orders.indexOf(order);
                const position = { lat: order.delivery_latitude!, lng: order.delivery_longitude! };
                placeMarker(position, order, idx);
            });

            // Fallback: geocode via Places for orders missing coordinates
            if (ordersWithoutCoords.length > 0) {
                try {
                    const { Place } = await w.google.maps.importLibrary('places');
                    for (const order of ordersWithoutCoords) {
                        const idx = orders.indexOf(order);
                        const textQuery = order.delivery_address + (order.delivery_city ? ', ' + order.delivery_city : ', Indonesia');
                        try {
                            const { places } = await Place.searchByText({ textQuery, fields: ['location'], maxResultCount: 1 });
                            if (places?.[0]?.location) {
                                placeMarker(places[0].location, order, idx);
                            }
                        } catch { /* geocode failed */ }
                    }
                } catch { /* Places library failed */ }
            }

            // Fit bounds after all markers placed
            if (markersRef.current.length > 0) {
                mapInstanceRef.current.fitBounds(bounds);
                if (markersRef.current.length === 1) {
                    mapInstanceRef.current.setZoom(15);
                }
            }
        })();
    }, [orders, mapReady]);

    // Draw polyline for optimized route
    React.useEffect(() => {
        if (!mapReady || !mapInstanceRef.current) return;

        // Clear previous polyline
        if (polylineRef.current) {
            polylineRef.current.setMap(null);
            polylineRef.current = null;
        }

        if (!optimizedRoute || optimizedRoute.length < 2) return;

        const path = optimizedRoute.map((r) => ({ lat: r.lat, lng: r.lng }));

        const polyline = new w.google.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: '#3B82F6',
            strokeOpacity: 0,
            strokeWeight: 3,
            icons: [
                {
                    icon: {
                        path: 'M 0,-1 0,1',
                        strokeOpacity: 1,
                        strokeWeight: 3,
                        strokeColor: '#3B82F6',
                        scale: 3,
                    },
                    offset: '0',
                    repeat: '16px',
                },
            ],
        });

        polyline.setMap(mapInstanceRef.current);
        polylineRef.current = polyline;

        // Re-fit bounds to include route
        const bounds = new w.google.maps.LatLngBounds();
        path.forEach((p: any) => bounds.extend(p));
        mapInstanceRef.current.fitBounds(bounds);
    }, [optimizedRoute, mapReady]);

    return (
        <div className="flex flex-col gap-3">
            <div
                ref={containerRef}
                className="relative overflow-hidden rounded-xl"
                style={{ minHeight: 280 }}
            >
                {!mapReady && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-slate-800 text-slate-400">
                        <MapPin className="mb-2 size-10 opacity-60" />
                        <p className="text-sm">Memuat peta...</p>
                    </div>
                )}
            </div>

            {orders.length > 0 && (
                <div className="mt-3 flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                    {orders.map((order, idx) => (
                        <div key={order.id} className="flex items-center gap-3 text-sm">
                            <span
                                className="flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-sm"
                                style={{ backgroundColor: MARKER_COLORS[idx % MARKER_COLORS.length] }}
                            >
                                {idx + 1}
                            </span>
                            <div className="flex flex-col">
                                <span className="font-semibold text-slate-700">{order.order_number}</span>
                                <span className="text-slate-500">{order.customer_name}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function RouteOptimizationIndex({ orders, vehicles, defaults, summary }: Props) {
    const [selectedIds, setSelectedIds] = React.useState<Set<number>>(new Set());
    const [selectedVehicle, setSelectedVehicle] = React.useState('');
    const [populationSize, setPopulationSize] = React.useState(defaults.population_size);
    const [maxGenerations, setMaxGenerations] = React.useState(defaults.max_generations);
    const [crossoverRate, setCrossoverRate] = React.useState(defaults.crossover_rate);
    const [mutationRate, setMutationRate] = React.useState(defaults.mutation_rate);
    const [isOptimizing, setIsOptimizing] = React.useState(false);
    const [optimizationResult, setOptimizationResult] = React.useState<OptimizationResult | null>(null);
    const [errorDialog, setErrorDialog] = React.useState({
        open: false,
        title: 'Terjadi Kesalahan',
        message: '',
    });

    const showErrorDialog = (message: string, title = 'Terjadi Kesalahan') => {
        setErrorDialog({
            open: true,
            title,
            message,
        });
    };

    const handleOptimize = async () => {
        if (selectedIds.size === 0) {
            showErrorDialog('Pilih minimal satu order untuk dioptimasi.', 'Order Belum Dipilih');
            return;
        }

        setIsOptimizing(true);
        setOptimizationResult(null);
        try {
            const csrfToken = document.head.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch('/route-optimization/optimize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    order_ids: Array.from(selectedIds),
                    vehicle_id: selectedVehicle || null,
                    params: {
                        population_size: populationSize,
                        max_generations: maxGenerations,
                        crossover_rate: crossoverRate,
                        mutation_rate: mutationRate,
                    }
                })
            });

            const data = await res.json();

            if (res.ok && data?.status === 'success') {
                console.log('Hasil Optimasi:', data.data);
                setOptimizationResult(data.data);
            } else {
                showErrorDialog(data?.message || 'Error tidak diketahui', 'Optimasi Gagal');
            }
        } catch (err: any) {
            console.error('Optimize error:', err);
            showErrorDialog(
                `Terjadi kesalahan saat memulai optimasi: ${err?.message || 'Error tidak diketahui'}`,
                'Optimasi Gagal',
            );
        } finally {
            setIsOptimizing(false);
        }
    };

    const toggleOrder = (id: number) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
        // Reset result when selection changes
        setOptimizationResult(null);
    };

    const selectAll = () => {
        if (selectedIds.size === orders.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(orders.map((o) => o.id)));
        }
        setOptimizationResult(null);
    };

    const selectedOrders = orders.filter((o) => selectedIds.has(o.id));

    // Estimate time: ~30km/h average speed for city delivery
    const estimatedMinutes = optimizationResult
        ? Math.round((optimizationResult.total_distance_km / 30) * 60)
        : 0;
    const estimatedHours = Math.floor(estimatedMinutes / 60);
    const estimatedMins = estimatedMinutes % 60;

    return (
        <>
            <Head title="Optimasi Rute Pengiriman" />

            <Dialog
                open={errorDialog.open}
                onOpenChange={(open) => setErrorDialog((prev) => ({ ...prev, open }))}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{errorDialog.title}</DialogTitle>
                        <DialogDescription className="text-slate-600">
                            {errorDialog.message}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" onClick={() => setErrorDialog((prev) => ({ ...prev, open: false }))}>
                            Tutup
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Optimasi Rute Pengiriman</h1>
                        <p className="text-sm text-slate-500">Optimalkan rute pengiriman menggunakan algoritma genetika</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="flex flex-col gap-6 lg:col-span-4">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                <h2 className="text-base font-bold text-slate-900">Pilih Orders</h2>
                            </div>
                            <div className="border-b border-slate-100 px-5 py-3 flex items-center justify-between">
                                <span className="text-sm text-slate-500">
                                    Orders yang belum diassign: <span className="font-semibold text-slate-700">{orders.length}</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={selectAll}
                                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                    {selectedIds.size === orders.length && orders.length > 0 ? 'Batal Semua' : 'Pilih Semua'}
                                </button>
                            </div>
                            <div className="flex max-h-[380px] flex-col gap-3 overflow-y-auto p-5 custom-scrollbar">
                                {orders.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center px-5 py-12 text-center text-slate-400">
                                        <Navigation2 className="mb-2 size-8 opacity-40" />
                                        <p className="text-sm">Tidak ada order yang menunggu</p>
                                    </div>
                                ) : (
                                    orders.map((order) => {
                                        const isSelected = selectedIds.has(order.id);
                                        return (
                                            <div
                                                key={order.id}
                                                onClick={() => toggleOrder(order.id)}
                                                className={`flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-4 transition-all ${
                                                    isSelected
                                                        ? 'border-blue-400 bg-blue-50/50'
                                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                                }`}
                                            >
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm font-semibold text-slate-800">{order.order_number}</span>
                                                    <span className="text-sm text-slate-600">{order.customer_name}</span>
                                                    <span className="text-sm text-slate-500">{order.delivery_address}</span>
                                                    <span className="text-sm text-slate-500">{order.weight_label}</span>
                                                    {order.priority && (
                                                        <div className="mt-1">
                                                            <span className="inline-flex rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-600">
                                                                {order.priority.toUpperCase()}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div
                                                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                                                        isSelected
                                                            ? 'border-blue-600 bg-blue-600'
                                                            : 'border-slate-300 bg-white'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <Check className="size-3.5 text-white" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                            {orders.length > 0 && (
                                <div className="border-t border-slate-100 p-4">
                                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                                        <div className="flex size-4 shrink-0 items-center justify-center rounded bg-slate-400/20">
                                            <Check className="size-3 text-slate-500" />
                                        </div>
                                        Pilih order untuk memilih/membatalkan pilihan
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-5 py-4">
                                <h2 className="text-base font-bold text-slate-900">Pilih Kendaraan</h2>
                            </div>
                            <div className="px-5 py-5">
                                <AppSelect
                                    type="search"
                                    value={selectedVehicle}
                                    onChange={(v: string) => setSelectedVehicle(v)}
                                    options={vehicles}
                                    placeholder="Pilih kendaraan..."
                                    searchPlaceholder="Cari kendaraan..."
                                    emptyText="Kendaraan tidak ditemukan."
                                    className="h-11 w-full rounded-xl border-slate-200"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-6 lg:col-span-8">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-5 py-4">
                                <h2 className="text-base font-bold text-slate-900">Peta Lokasi Orders</h2>
                            </div>
                            <div className="p-3">
                                <OrderMap orders={selectedOrders} optimizedRoute={optimizationResult?.optimized_route ?? null} />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-5 py-4">
                                <h2 className="text-base font-bold text-slate-900">Parameter Algoritma Genetika</h2>
                            </div>
                            <div className="px-5 py-5">
                                <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label className="text-sm font-medium text-slate-700">Population Size</Label>
                                        <Input
                                            type="number"
                                            min={10}
                                            max={1000}
                                            value={String(populationSize)}
                                            onChange={(e) => setPopulationSize(Number(e.target.value))}
                                            className="h-11 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                        />
                                        <p className="text-xs text-blue-500">Jumlah kromosom dalam populasi (10-1000)</p>
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label className="text-sm font-medium text-slate-700">Max Generations</Label>
                                        <Input
                                            type="number"
                                            min={10}
                                            max={5000}
                                            value={String(maxGenerations)}
                                            onChange={(e) => setMaxGenerations(Number(e.target.value))}
                                            className="h-11 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                        />
                                        <p className="text-xs text-blue-500">Maksimum generasi (10-5000)</p>
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label className="text-sm font-medium text-slate-700">Crossover Rate</Label>
                                        <Input
                                            type="number"
                                            min={0.1}
                                            max={1.0}
                                            step={0.1}
                                            value={String(crossoverRate)}
                                            onChange={(e) => setCrossoverRate(Number(e.target.value))}
                                            className="h-11 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                        />
                                        <p className="text-xs text-blue-500">Tingkat crossover (0.1-1.0)</p>
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label className="text-sm font-medium text-slate-700">Mutation Rate</Label>
                                        <Input
                                            type="number"
                                            min={0.01}
                                            max={0.5}
                                            step={0.01}
                                            value={String(mutationRate)}
                                            onChange={(e) => setMutationRate(Number(e.target.value))}
                                            className="h-11 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                        />
                                        <p className="text-xs text-blue-500">Tingkat mutasi (0.01-0.5)</p>
                                    </div>
                                </div>

                                <div className="mt-6 rounded-xl bg-pink-500 p-5 text-white">
                                    <div className="mb-3 flex items-center gap-2 font-semibold">
                                        <Info className="size-4" />
                                        Mengapa Nilai Default Sudah Optimal?
                                    </div>
                                    <ul className="space-y-1.5 text-sm leading-relaxed">
                                        <li>
                                            <strong>Population Size (30):</strong> Jumlah yang cukup untuk eksplorasi solusi tanpa membuat proses terlalu lambat.
                                        </li>
                                        <li>
                                            <strong>Max Generations (100):</strong> Memberikan waktu yang cukup untuk algoritma menemukan solusi optimal.
                                        </li>
                                        <li>
                                            <strong>Crossover Rate (0.8):</strong> Tingkat persilangan yang terbukti efektif untuk masalah routing.
                                        </li>
                                        <li>
                                            <strong>Mutation Rate (0.1):</strong> Cukup untuk menjaga keragaman tanpa merusak solusi yang baik.
                                        </li>
                                    </ul>
                                    <p className="mt-3 text-sm">
                                        <strong className="text-amber-200">Rekomendasi:</strong> Gunakan nilai default untuk hasil optimal. Ubah hanya jika Anda memahami dampak parameter terhadap performa algoritma.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Optimization Result Card */}
                        {optimizationResult && (
                            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 shadow-sm">
                                <div className="px-6 py-5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-slate-900">Optimasi Berhasil!</h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const el = document.getElementById('route-detail-table');
                                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                                            }}
                                            className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                                        >
                                            <Send className="size-3.5" />
                                            Lihat Detail Rute
                                        </button>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-4">
                                        <div>
                                            <p className="text-sm text-slate-500">Total Jarak:</p>
                                            <p className="text-lg font-bold text-slate-900">{optimizationResult.total_distance_km} km</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-500">Fitness Score:</p>
                                            <p className="text-lg font-bold text-slate-900">{optimizationResult.best_fitness.toFixed(6)}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-500">Estimasi Waktu:</p>
                                            <p className="text-lg font-bold text-slate-900">{estimatedHours} jam {estimatedMins} menit</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-500">Generasi:</p>
                                            <p className="text-lg font-bold text-slate-900">{optimizationResult.generations_log.length}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Optimized Route Detail Table */}
                        {optimizationResult && (
                            <div id="route-detail-table" className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="border-b border-slate-100 px-5 py-4">
                                    <h2 className="text-base font-bold text-slate-900">Detail Urutan Rute Optimal</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-100 bg-slate-50/80">
                                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Urutan</th>
                                                <th className="px-5 py-3 text-left font-semibold text-slate-600">No. Order</th>
                                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Prioritas</th>
                                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Koordinat</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {optimizationResult.optimized_route.map((item) => (
                                                <tr key={item.order_id} className="border-b border-slate-50 transition-colors hover:bg-slate-50/50">
                                                    <td className="px-5 py-3">
                                                        <span className="flex size-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                                                            {item.sequence}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 font-semibold text-slate-800">{item.order_number}</td>
                                                    <td className="px-5 py-3">
                                                        <span className="inline-flex rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-600">
                                                            {item.priority.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 text-slate-500">
                                                        {item.lat.toFixed(5)}, {item.lng.toFixed(5)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
                    <span className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{selectedIds.size}</span> orders dipilih
                    </span>
                    <Button
                        disabled={selectedIds.size === 0 || isOptimizing}
                        onClick={handleOptimize}
                        className="rounded-xl bg-blue-600 px-6 hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isOptimizing ? (
                            <LoaderCircle className="mr-2 size-4 animate-spin" />
                        ) : (
                            <Navigation2 className="mr-2 size-4" />
                        )}
                        {isOptimizing ? 'Memproses Optimasi...' : 'Optimasi Rute'}
                    </Button>
                </div>
            </div>
        </>
    );
}

RouteOptimizationIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Optimasi Rute', href: '/route-optimization' },
    ],
};
