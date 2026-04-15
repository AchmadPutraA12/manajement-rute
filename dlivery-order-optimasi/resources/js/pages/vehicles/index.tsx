import { Head, Link, router } from '@inertiajs/react';
import * as React from 'react';
import { AlertTriangle, Car, Pencil, Trash2, Fuel, ShieldCheck, User, Eye } from 'lucide-react';
import { AppDataTable, type ColumnDef } from '@/components/app-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type VehicleRow = {
    id: number;
    number?: number;
    name: string;
    license_plate: string;
    type: string;
    fuel_type: string;
    status: string;
    driver_name: string;
    last_maintenance_at?: string | null;
    next_maintenance_at?: string | null;
};

const statusStyles: Record<string, string> = {
    available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    in_use: 'bg-blue-100 text-blue-700 border-blue-200',
    maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
};

const labels: Record<string, string> = {
    available: 'Tersedia',
    in_use: 'Sedang Digunakan',
    maintenance: 'Maintenance',
};

export default function VehicleIndex({
    vehicles,
    summary,
}: {
    vehicles: VehicleRow[];
    summary: Record<string, number>;
}) {
    const [vehicleToDelete, setVehicleToDelete] = React.useState<VehicleRow | null>(null);

    const summaryCards = [
        { label: 'Total Kendaraan', value: summary.total ?? 0 },
        { label: 'Tersedia', value: summary.available ?? 0 },
        { label: 'Sedang Digunakan', value: summary.in_use ?? 0 },
        { label: 'Maintenance', value: summary.maintenance ?? 0 },
    ];

    const handleDelete = () => {
        if (!vehicleToDelete) {
            return;
        }

        router.delete(`/vehicles/${vehicleToDelete.id}`, {
            onFinish: () => setVehicleToDelete(null),
        });
    };

    const columns: ColumnDef<VehicleRow>[] = [
        {
            header: 'No',
            className: 'w-20 pl-6',
            cell: (v) => <span className="pl-2 font-medium text-slate-700">{v.number ?? '-'}</span>,
        },
        {
            header: 'Nama Kendaraan',
            cell: (v) => (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Car className="size-5" />
                    </div>
                    <div className="font-semibold text-slate-900">{v.name}</div>
                </div>
            ),
        },
        {
            header: 'Nomor Plat',
            cell: (v) => <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-700 border border-slate-200">{v.license_plate}</span>,
        },
        {
            header: 'Tipe',
            cell: (v) => <span className="text-sm text-slate-600">{v.type}</span>,
        },
        {
            header: 'Bahan Bakar',
            cell: (v) => (
                <div className="flex items-center gap-1.5 text-slate-600">
                    <Fuel className="size-3.5 text-slate-400" />
                    <span className="text-sm">{v.fuel_type}</span>
                </div>
            ),
        },
        {
            header: 'Status',
            cell: (v) => (
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[v.status]}`}>
                    {labels[v.status]}
                </span>
            ),
        },
        {
            header: 'Driver',
            cell: (v) => (
                <div className="flex items-center gap-1.5 text-slate-600">
                    <User className="size-3.5 text-slate-400" />
                    <span className="text-sm">{v.driver_name}</span>
                </div>
            ),
        },
        {
            header: 'Aksi',
            className: 'w-40',
            cell: (v) => (
                <div className="flex items-center gap-1">
                    <Button asChild size="icon" variant="ghost" className="text-blue-600 hover:text-blue-700">
                        <Link href={`/vehicles/${v.id}`}>
                            <Eye className="size-4" />
                        </Link>
                    </Button>
                    <Button asChild size="icon" variant="ghost" className="text-emerald-600 hover:text-emerald-700">
                        <Link href={`/vehicles/${v.id}/edit`}>
                            <Pencil className="size-4" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => setVehicleToDelete(v)}
                        className="text-rose-600 hover:text-rose-700"
                    >
                        <Trash2 className="size-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Kelola Kendaraan" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kelola Kendaraan</h1>
                        <p className="text-sm text-slate-500">Kelola dan pantau semua armada kendaraan pengiriman.</p>
                    </div>
                </div>

                <AppDataTable
                    data={vehicles}
                    columns={columns}
                    searchPlaceholder="Cari kendaraan berdasarkan nama, nomor plat, atau tipe..."
                    addLabel="Tambah Kendaraan"
                    defaultPerPage={10}
                    onAddClick={() => router.visit('/vehicles/create')}
                />

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {summaryCards.map((item) => (
                        <Card key={item.label} className="border-slate-200 bg-white py-0 shadow-sm">
                            <CardContent className="space-y-1 py-5">
                                <p className="text-sm text-slate-500">{item.label}</p>
                                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Dialog open={vehicleToDelete !== null} onOpenChange={(open) => !open && setVehicleToDelete(null)}>
                    <DialogContent className="rounded-2xl border-slate-200 p-0 sm:max-w-md">
                        <div className="p-6">
                            <DialogHeader className="items-center text-center">
                                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                    <AlertTriangle className="size-5" />
                                </div>
                                <DialogTitle>Hapus Kendaraan</DialogTitle>
                                <DialogDescription className="max-w-sm leading-6">
                                    {vehicleToDelete
                                        ? `Kendaraan ${vehicleToDelete.name} (${vehicleToDelete.license_plate}) akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
                                        : 'Tindakan ini tidak bisa dibatalkan.'}
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <DialogFooter className="border-t border-slate-100 bg-slate-50 px-6 py-4 sm:justify-end">
                            <Button variant="outline" className="rounded-xl" onClick={() => setVehicleToDelete(null)}>
                                Batal
                            </Button>
                            <Button variant="destructive" className="rounded-xl" onClick={handleDelete}>
                                Hapus Kendaraan
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

VehicleIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Kendaraan', href: '/vehicles' },
    ],
};
