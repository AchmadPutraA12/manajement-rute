import { Head, Link, router } from '@inertiajs/react';
import * as React from 'react';
import { LayoutGrid, Map, Plus, Search, MapPin, Clock, MoreHorizontal, Pencil, Trash2, Eye, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type RouteRow = {
    id: number;
    route_number: string;
    driver_name: string;
    start_time: string;
    estimated_end_time: string;
    status: string;
    total_distance: string;
    total_stops: number;
    completed_stops: number;
    progress_percent: number;
};

export default function RouteIndex({
    routes,
    summary,
    filters,
}: {
    routes: RouteRow[];
    summary: Record<string, number>;
    filters: { search: string };
}) {
    const [search, setSearch] = React.useState(filters.search || '');
    const [routeToDelete, setRouteToDelete] = React.useState<RouteRow | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/routes', { search }, { preserveState: true });
    };

    const handleDelete = () => {
        if (!routeToDelete) return;
        router.delete(`/routes/${routeToDelete.id}`, {
            onFinish: () => setRouteToDelete(null),
        });
    };

    return (
        <>
            <Head title="Kelola Rute" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kelola Rute</h1>
                    <p className="text-sm text-slate-500">Kelola dan pantau semua rute pengiriman</p>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <form onSubmit={handleSearch} className="relative flex-1 max-w-2xl">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                        <Input
                            placeholder="Cari rute berdasarkan nomor rute atau nama driver..."
                            className="pl-10 h-11 rounded-xl border-slate-200"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </form>
                    <Button asChild className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700">
                        <Link href="/routes/create">
                            <Plus className="mr-2 size-4" />
                            Tambah Rute
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {routes.length === 0 ? (
                        <div className="col-span-full py-20 bg-white border border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center">
                            <div className="size-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                                <Navigation className="size-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Belum ada rute pengiriman</h3>
                            <p className="text-sm text-slate-500 max-w-xs mt-1">Silakan tambahkan rute pengiriman baru untuk mulai memantau pengiriman barang.</p>
                            <Button asChild className="mt-6 rounded-xl bg-blue-600 hover:bg-blue-700">
                                <Link href="/routes/create">
                                    <Plus className="mr-2 size-4" />
                                    Tambah Rute Baru
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        routes.map((route) => (
                            <Card key={route.id} className="overflow-hidden border-slate-200 shadow-sm rounded-2xl hover:shadow-md transition-shadow">
                            <CardContent className="p-0">
                                <div className="p-6 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                                <Navigation className="size-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900">{route.route_number}</h3>
                                                <p className="text-sm text-slate-500">{route.driver_name}</p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                            route.status === 'Aktif' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                            route.status === 'Selesai' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                            'bg-orange-50 text-orange-600 border-orange-100'
                                        }`}>
                                            {route.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Waktu Mulai</p>
                                            <p className="text-sm font-semibold text-slate-700">{route.start_time}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Estimasi Selesai</p>
                                            <p className="text-sm font-semibold text-slate-700">{route.estimated_end_time}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Jarak</p>
                                            <p className="text-sm font-semibold text-slate-700">{route.total_distance}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Stop</p>
                                            <p className="text-sm font-semibold text-slate-700">{route.total_stops} lokasi</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-xs font-medium">
                                            <span className="text-slate-500 uppercase tracking-wider">Progress</span>
                                            <span className="text-slate-900">{route.completed_stops}/{route.total_stops} selesai</span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                            <div 
                                                className="h-full bg-blue-600 transition-all duration-500 rounded-full" 
                                                style={{ width: `${route.progress_percent}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 border-t border-slate-100 bg-slate-50/50 p-2 gap-2">
                                    <Button asChild variant="ghost" className="rounded-xl h-10 text-slate-600 hover:bg-white hover:text-blue-600">
                                        <Link href={`/routes/${route.id}`}>
                                            <Eye className="mr-2 size-4" />
                                            Detail
                                        </Link>
                                    </Button>
                                    <Button asChild variant="ghost" className="rounded-xl h-10 text-emerald-600 hover:bg-white hover:text-emerald-700 border border-transparent hover:border-emerald-100">
                                        <Link href={`/routes/${route.id}/edit`}>
                                            <Pencil className="mr-2 size-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        onClick={() => setRouteToDelete(route)}
                                        className="rounded-xl h-10 text-rose-600 hover:bg-white hover:text-rose-700 border border-transparent hover:border-rose-100"
                                    >
                                        <Trash2 className="mr-2 size-4" />
                                        Hapus
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="text-sm font-medium text-slate-500">Total Rute</span>
                        <div className="mt-2 text-3xl font-bold text-slate-900">{summary.total_routes}</div>
                    </div>

                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="text-sm font-medium text-slate-500">Rute Aktif</span>
                        <div className="mt-2 text-3xl font-bold text-slate-900">{summary.active_routes}</div>
                    </div>

                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="text-sm font-medium text-slate-500">Rute Selesai</span>
                        <div className="mt-2 text-3xl font-bold text-slate-900">{summary.completed_routes}</div>
                    </div>
                </div>

                <Dialog open={routeToDelete !== null} onOpenChange={(o) => !o && setRouteToDelete(null)}>
                    <DialogContent className="rounded-2xl">
                        <DialogHeader>
                            <DialogTitle>Hapus Rute?</DialogTitle>
                            <DialogDescription>
                                Tindakan ini tidak bisa dibatalkan. Seluruh data rute ini akan terhapus permanen.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button variant="outline" onClick={() => setRouteToDelete(null)} className="rounded-xl">Batal</Button>
                            <Button variant="destructive" onClick={handleDelete} className="rounded-xl">Hapus Rute</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

RouteIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Rute', href: '/routes' },
    ],
};
