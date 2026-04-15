import { Head, Link, router } from '@inertiajs/react';
import * as React from 'react';
import { AlertTriangle, MapPin, Pencil, Phone, Trash2, User } from 'lucide-react';
import { AppDataTable, type ColumnDef } from '@/components/app-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type DriverRow = {
    id: number;
    number?: number;
    name: string;
    phone: string;
    license_number?: string | null;
    status: string;
    address?: string | null;
};

const statusStyles: Record<string, string> = {
    available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    on_duty: 'bg-blue-100 text-blue-700 border-blue-200',
    inactive: 'bg-rose-100 text-rose-700 border-rose-200',
};

const labels: Record<string, string> = {
    available: 'Tersedia',
    on_duty: 'Sedang Bertugas',
    inactive: 'Nonaktif',
};

export default function DriverIndex({
    drivers,
    summary,
}: {
    drivers: DriverRow[];
    summary: Record<string, number>;
}) {
    const [driverToDelete, setDriverToDelete] = React.useState<DriverRow | null>(null);

    const summaryCards = [
        { label: 'Total Driver', value: summary.total ?? 0 },
        { label: 'Tersedia', value: summary.available ?? 0 },
        { label: 'Sedang Bertugas', value: summary.on_duty ?? 0 },
        { label: 'Nonaktif', value: summary.inactive ?? 0 },
    ];

    const handleDelete = () => {
        if (!driverToDelete) {
            return;
        }

        router.delete(`/drivers/${driverToDelete.id}`, {
            onFinish: () => setDriverToDelete(null),
        });
    };

    const columns: ColumnDef<DriverRow>[] = [
        {
            header: 'No',
            className: 'w-20 pl-6',
            cell: (driver) => <span className="pl-2 font-medium text-slate-700">{driver.number ?? '-'}</span>,
        },
        {
            header: 'Nama Driver',
            cell: (driver) => (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        <User className="size-5" />
                    </div>
                    <div>
                        <div className="font-semibold text-slate-900">{driver.name}</div>
                        <div className="text-xs text-slate-500">SIM: {driver.license_number || '-'}</div>
                    </div>
                </div>
            ),
        },
        {
            header: 'Kontak',
            cell: (driver) => (
                <div className="flex items-center gap-2 text-slate-700">
                    <Phone className="size-4 text-slate-400" />
                    <span className="text-sm">{driver.phone}</span>
                </div>
            ),
        },
        {
            header: 'Alamat',
            cell: (driver) => (
                <div className="flex max-w-xs items-start gap-2 text-slate-700">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                    <span className="line-clamp-2 text-sm">{driver.address || '-'}</span>
                </div>
            ),
        },
        {
            header: 'Status',
            cell: (driver) => (
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[driver.status]}`}>
                    {labels[driver.status]}
                </span>
            ),
        },
        {
            header: 'Aksi',
            className: 'w-40',
            cell: (driver) => (
                <div className="flex items-center gap-1">
                    <Button asChild size="icon" variant="ghost" className="text-emerald-600 hover:text-emerald-700">
                        <Link href={`/drivers/${driver.id}/edit`}>
                            <Pencil className="size-4" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => setDriverToDelete(driver)}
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
            <Head title="Kelola Driver" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kelola Driver</h1>
                        <p className="text-sm text-slate-500">Daftar semua driver yang tersedia untuk pengiriman.</p>
                    </div>
                </div>

                <AppDataTable
                    data={drivers}
                    columns={columns}
                    searchPlaceholder="Cari driver berdasarkan nama, nomor telepon, atau No. SIM..."
                    addLabel="Tambah Driver"
                    defaultPerPage={10}
                    onAddClick={() => router.visit('/drivers/create')}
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

                <Dialog open={driverToDelete !== null} onOpenChange={(open) => !open && setDriverToDelete(null)}>
                    <DialogContent className="rounded-2xl border-slate-200 p-0 sm:max-w-md">
                        <div className="p-6">
                            <DialogHeader className="items-center text-center">
                                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                    <AlertTriangle className="size-5" />
                                </div>
                                <DialogTitle>Hapus Driver</DialogTitle>
                                <DialogDescription className="max-w-sm leading-6">
                                    {driverToDelete
                                        ? `Driver ${driverToDelete.name} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
                                        : 'Tindakan ini tidak bisa dibatalkan.'}
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <DialogFooter className="border-t border-slate-100 bg-slate-50 px-6 py-4 sm:justify-end">
                            <Button variant="outline" className="rounded-xl" onClick={() => setDriverToDelete(null)}>
                                Batal
                            </Button>
                            <Button variant="destructive" className="rounded-xl" onClick={handleDelete}>
                                Hapus Driver
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

DriverIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Kelola Driver',
            href: '/drivers',
        },
    ],
};
