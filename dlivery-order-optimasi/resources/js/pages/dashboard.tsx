import { Head } from '@inertiajs/react';
import { Package, Truck, CheckCircle, Clock, MapPin, Map, Navigation } from 'lucide-react';
import { dashboard } from '@/routes';

const activeRoutes = [
    { id: 'RTE-001', driver: 'Budi Santoso', status: 'Aktif', time: '08:00 - 17:00', progress: '3/8 berhenti', percent: '37%', distance: '45 km', locations: 8 },
    { id: 'RTE-002', driver: 'Ahmad Hidayat', status: 'Aktif', time: '07:30 - 16:30', progress: '5/6 berhenti', percent: '83%', distance: '38 km', locations: 6 },
    { id: 'RTE-003', driver: 'Rudi Hartono', status: 'Tertunda', time: '08:30 - 18:00', progress: '2/7 berhenti', percent: '28%', distance: '62 km', locations: 7 },
];

export default function Dashboard({ 
    drivers = [], 
    stats = { total_orders: 21, active_routes: 3, completed_orders: 10, pending_orders: 1 } 
}: { 
    drivers?: any[], 
    stats?: any 
}) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Dashboard Rute Pengiriman</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pantau dan kelola rute pengiriman secara real-time</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col rounded-xl border bg-white p-5 shadow-sm dark:bg-sidebar dark:border-sidebar-border">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Pengiriman</span>
                            <div className="flex size-8 items-center justify-center rounded-md bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                                <Package className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.total_orders}</div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Hari ini</p>
                    </div>

                    <div className="flex flex-col rounded-xl border bg-white p-5 shadow-sm dark:bg-sidebar dark:border-sidebar-border">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Rute Aktif</span>
                            <div className="flex size-8 items-center justify-center rounded-md bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400">
                                <Truck className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.active_routes}</div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Sedang berjalan</p>
                    </div>

                    <div className="flex flex-col rounded-xl border bg-white p-5 shadow-sm dark:bg-sidebar dark:border-sidebar-border">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Selesai</span>
                            <div className="flex size-8 items-center justify-center rounded-md bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400">
                                <CheckCircle className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.completed_orders}</div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {stats.total_orders > 0 ? ((stats.completed_orders / stats.total_orders) * 100).toFixed(1) : 0}% progress
                        </p>
                    </div>

                    <div className="flex flex-col rounded-xl border bg-white p-5 shadow-sm dark:bg-sidebar dark:border-sidebar-border">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Tertunda</span>
                            <div className="flex size-8 items-center justify-center rounded-md bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400">
                                <Clock className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.pending_orders}</div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Perlu perhatian</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="col-span-1 rounded-xl border bg-white shadow-sm lg:col-span-2 dark:bg-sidebar dark:border-sidebar-border flex flex-col max-h-[700px]">
                        <div className="flex items-center justify-between border-b px-6 py-4 dark:border-sidebar-border bg-white dark:bg-sidebar rounded-t-xl z-10 sticky top-0">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Rute Aktif</h2>
                            <span className="text-sm text-gray-500 dark:text-gray-400">{activeRoutes.length} rute</span>
                        </div>
                        <div className="flex flex-col p-6 gap-4 overflow-y-auto pr-4 custom-scrollbar">
                            {activeRoutes.map((route) => (
                                <div key={route.id} className="flex flex-col rounded-lg border p-4 cursor-pointer hover:bg-gray-50 transition-colors dark:border-sidebar-border dark:hover:bg-sidebar-accent shrink-0">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900 dark:text-white">{route.id}</span>
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium 
                                                ${route.status === 'Aktif' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                                : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                                                {route.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                            <Clock className="mr-1 size-3.5" />
                                            {route.time}
                                        </div>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-300">{route.driver}</div>
                                    
                                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                        <span>Progress</span>
                                        <span>{route.progress}</span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800">
                                        <div className="h-2 rounded-full bg-blue-600" style={{ width: route.percent }}></div>
                                    </div>
                                    
                                    <div className="mt-4 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="size-3.5" />
                                            {route.distance}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Map className="size-3.5" />
                                            {route.locations} lokasi
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="col-span-1 flex flex-col gap-6 max-h-[700px]">
                        <div className="rounded-xl border bg-white shadow-sm dark:bg-sidebar dark:border-sidebar-border flex flex-col h-full">
                            <div className="flex items-center justify-between border-b px-6 py-4 dark:border-sidebar-border bg-white dark:bg-sidebar rounded-t-xl z-10 sticky top-0">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Driver</h2>
                                <span className="text-sm text-gray-500 dark:text-gray-400">{drivers.length} driver</span>
                            </div>
                            <div className="flex flex-col p-6 gap-6 overflow-y-auto pr-4 custom-scrollbar">
                                {drivers.map((driver: any, index: number) => (
                                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shrink-0 flex flex-col gap-3">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col gap-0.5">
                                                <div className="flex items-center gap-1.5 font-semibold text-slate-900 leading-tight">
                                                    {driver.name}
                                                    <span className={`size-1.5 rounded-full ${
                                                        driver.status === 'Aktif' ? 'bg-green-500' : 
                                                        driver.status === 'Istirahat' ? 'bg-orange-500' : 'bg-slate-400'
                                                    }`}></span>
                                                </div>
                                                <div className={`text-xs font-medium ${
                                                    driver.status === 'Aktif' ? 'text-green-500' : 
                                                    driver.status === 'Istirahat' ? 'text-orange-500' : 'text-slate-400'
                                                }`}>
                                                    {driver.status}
                                                </div>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                                                {driver.id}
                                            </span>
                                        </div>

                                        <div className="border-t border-slate-100 flex flex-col gap-3 pt-3">
                                            {driver.car_name && (
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex items-center gap-2 text-slate-600 text-[13px] font-medium">
                                                        <Truck className="size-3.5 text-slate-400" />
                                                        {driver.car_name}
                                                    </div>
                                                    <div className="pl-5.5">
                                                        <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 uppercase tracking-tight">
                                                            {driver.car_plate}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}

                                            {driver.phone && (
                                                <div className="flex items-center gap-2 text-slate-500 text-[13px]">
                                                    <span className="size-3.5 flex items-center justify-center text-slate-400">
                                                        📞
                                                    </span>
                                                    {driver.phone}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col mt-4">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">Daftar Detail Rute</h2>
                    
                    <div className="flex flex-col gap-6 max-h-[800px] overflow-y-auto pr-2 pb-10 custom-scrollbar">
                        {activeRoutes.map((route, i) => (
                            <div key={`detail-${route.id}`} className="rounded-xl border bg-white shadow-sm dark:bg-sidebar dark:border-sidebar-border shrink-0">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b px-6 py-5 gap-4 dark:border-sidebar-border">
                                    <div className="flex flex-col gap-1">
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Detail Rute: {route.id}</h2>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                            Driver: {route.driver}
                                        </div>
                                    </div>
                                    <div className="flex flex-col text-left sm:text-right">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">Total Jarak</span>
                                        <span className="font-semibold text-gray-900 dark:text-white">{route.distance}</span>
                                    </div>
                                </div>

                                <div className="p-6 sm:p-10">
                                    <div className="relative pl-4 border-l-2 border-gray-200 dark:border-gray-800 space-y-10">
                                        
                                        <div className="relative">
                                            <span className="absolute -left-[27px] flex size-6 items-center justify-center rounded-full bg-white dark:bg-sidebar ring-4 ring-white dark:ring-sidebar">
                                                <CheckCircle className="size-5 text-green-500" />
                                            </span>
                                            <div className="flex flex-col rounded-lg border p-4 dark:border-sidebar-border relative -top-3 cursor-pointer hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Stop 1: Titik Awal Pickup</span>
                                                    <span className="rounded bg-green-500 px-2 py-0.5 text-xs font-medium text-white">Selesai</span>
                                                </div>
                                                <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
                                                    <MapPin className="mr-1.5 size-3.5" />
                                                    Pusat Logistik
                                                </div>
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <span className="absolute -left-[25px] flex size-[20px] items-center justify-center rounded-full bg-white dark:bg-sidebar border-2 border-blue-600 ring-4 ring-white dark:ring-sidebar">
                                                <Navigation className="size-2.5 text-blue-600" />
                                            </span>
                                            <div className="flex flex-col rounded-lg border p-4 dark:border-sidebar-border shadow-[0_0_15px_-3px_rgba(37,99,235,0.15)] relative -top-3 cursor-pointer hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Stop 2: Tujuan Pengiriman Utama</span>
                                                    <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">Dalam Perjalanan</span>
                                                </div>
                                                <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
                                                    <MapPin className="mr-1.5 size-3.5" />
                                                    Alamat Pelanggan {i + 1}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <span className="absolute -left-[25px] flex size-[20px] items-center justify-center rounded-full bg-white dark:bg-sidebar border-2 border-gray-300 dark:border-gray-700 ring-4 ring-white dark:ring-sidebar">
                                                <Clock className="size-2.5 text-gray-400" />
                                            </span>
                                            <div className="flex flex-col rounded-lg border p-4 dark:border-sidebar-border relative -top-3 cursor-pointer hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Stop 3: Destinasi Berikutnya</span>
                                                    <span className="rounded bg-gray-400 px-2 py-0.5 text-xs font-medium text-white dark:bg-gray-600">Menunggu</span>
                                                </div>
                                                <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
                                                    <MapPin className="mr-1.5 size-3.5" />
                                                    Alamat Tambahan
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
