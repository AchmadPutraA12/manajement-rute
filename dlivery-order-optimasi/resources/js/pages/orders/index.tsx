import { Head, Link, router } from '@inertiajs/react';
import * as React from 'react';
import { format } from 'date-fns';
import { id as indonesianLocale } from 'date-fns/locale';
import { AlertTriangle, Eye, MapPin, Pencil, Trash2 } from 'lucide-react';
import { AppDataTable, type ColumnDef } from '@/components/app-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type OrderRow = {
    id: number;
    number?: number;
    order_number: string;
    order_date: string;
    customer_name: string;
    phone: string;
    pickup_address: string;
    pickup_city?: string | null;
    delivery_address: string;
    delivery_city?: string | null;
    status: string;
    priority: string;
    coly_type: string;
    coly_quantity: number;
    package_type?: string | null;
    notes?: string | null;
};

const statusStyles: Record<string, string> = {
    menunggu: 'bg-amber-100 text-amber-700 border-amber-200',
    ditugaskan: 'bg-blue-100 text-blue-700 border-blue-200',
    dalam_perjalanan: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    terkirim: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dibatalkan: 'bg-rose-100 text-rose-700 border-rose-200',
};

const priorityStyles: Record<string, string> = {
    rendah: 'bg-slate-100 text-slate-700 border-slate-200',
    sedang: 'bg-orange-100 text-orange-700 border-orange-200',
    tinggi: 'bg-red-100 text-red-700 border-red-200',
};

const labels: Record<string, string> = {
    menunggu: 'Menunggu',
    ditugaskan: 'Ditugaskan',
    dalam_perjalanan: 'Dalam Perjalanan',
    terkirim: 'Terkirim',
    dibatalkan: 'Dibatalkan',
    rendah: 'Rendah',
    sedang: 'Sedang',
    tinggi: 'Tinggi',
    dus: 'Dus',
    ikat: 'Ikat',
    plastik: 'Plastik',
    karung: 'Karung',
};

export default function OrderIndex({
    orders,
    summary,
}: {
    orders: OrderRow[];
    summary: Record<string, number>;
}) {
    const [orderToDelete, setOrderToDelete] = React.useState<OrderRow | null>(null);

    const summaryCards = [
        { label: 'Total Order', value: summary.total ?? 0 },
        { label: 'Menunggu', value: summary.menunggu ?? 0 },
        { label: 'Ditugaskan', value: summary.ditugaskan ?? 0 },
        { label: 'Dalam Perjalanan', value: summary.dalam_perjalanan ?? 0 },
        { label: 'Terkirim', value: summary.terkirim ?? 0 },
    ];

    const handleDelete = () => {
        if (!orderToDelete) {
            return;
        }

        router.delete(`/orders/${orderToDelete.id}`, {
            onFinish: () => setOrderToDelete(null),
        });
    };

    const columns: ColumnDef<OrderRow>[] = [
        {
            header: 'No',
            className: 'w-20 pl-6',
            cell: (order) => <span className="pl-2 font-medium text-slate-700">{order.number ?? '-'}</span>,
        },
        {
            header: 'No. Order',
            cell: (order) => (
                <div>
                    <div className="font-semibold text-slate-900">{order.order_number}</div>
                    <div className="text-xs text-slate-500">{order.pickup_city || '-'}</div>
                </div>
            ),
        },
        {
            header: 'Customer',
            cell: (order) => (
                <div>
                    <div className="font-medium text-slate-800">{order.customer_name}</div>
                    <div className="text-xs text-slate-500">{order.phone}</div>
                </div>
            ),
        },
        {
            header: 'Alamat Pengiriman',
            cell: (order) => (
                <div className="flex max-w-md items-start gap-2 text-slate-700">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                    <div>
                        <p>{order.delivery_address}</p>
                        <p className="text-xs text-slate-500">{order.delivery_city || '-'}</p>
                    </div>
                </div>
            ),
        },
        {
            header: 'Status',
            cell: (order) => (
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}>
                    {labels[order.status]}
                </span>
            ),
        },
        {
            header: 'Prioritas',
            cell: (order) => (
                <span className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${priorityStyles[order.priority]}`}>
                    {labels[order.priority]}
                </span>
            ),
        },
        {
            header: 'Coly',
            cell: (order) => (
                <span className="text-slate-700">
                    {order.coly_quantity} {labels[order.coly_type]}
                </span>
            ),
        },
        {
            header: 'Tanggal',
            cell: (order) => (
                <span className="text-slate-600">
                    {format(new Date(order.order_date), 'dd/MM/yyyy HH:mm', { locale: indonesianLocale })}
                </span>
            ),
        },
        {
            header: 'Aksi',
            className: 'w-40',
            cell: (order) => (
                <div className="flex items-center gap-1">
                    <Button asChild size="icon" variant="ghost" className="text-blue-600 hover:text-blue-700">
                        <Link href={`/orders/${order.id}`}>
                            <Eye className="size-4" />
                        </Link>
                    </Button>
                    <Button asChild size="icon" variant="ghost" className="text-emerald-600 hover:text-emerald-700">
                        <Link href={`/orders/${order.id}/edit`}>
                            <Pencil className="size-4" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => setOrderToDelete(order)}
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
            <Head title="Kelola Order" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kelola Order</h1>
                        <p className="text-sm text-slate-500">Kelola dan pantau semua order pengiriman.</p>
                    </div>
                </div>

                <AppDataTable
                    data={orders}
                    columns={columns}
                    searchPlaceholder="Cari order berdasarkan nomor, customer, telepon, atau alamat..."
                    addLabel="Tambah Order"
                    defaultPerPage={10}
                    onAddClick={() => router.visit('/orders/create')}
                />

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {summaryCards.map((item) => (
                        <Card key={item.label} className="border-slate-200 bg-white py-0 shadow-sm">
                            <CardContent className="space-y-1 py-5">
                                <p className="text-sm text-slate-500">{item.label}</p>
                                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Dialog open={orderToDelete !== null} onOpenChange={(open) => !open && setOrderToDelete(null)}>
                    <DialogContent className="rounded-2xl border-slate-200 p-0 sm:max-w-md">
                        <div className="p-6">
                            <DialogHeader className="items-center text-center">
                                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                    <AlertTriangle className="size-5" />
                                </div>
                                <DialogTitle>Hapus Order</DialogTitle>
                                <DialogDescription className="max-w-sm leading-6">
                                    {orderToDelete
                                        ? `Order ${orderToDelete.order_number} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
                                        : 'Tindakan ini tidak bisa dibatalkan.'}
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <DialogFooter className="border-t border-slate-100 bg-slate-50 px-6 py-4 sm:justify-end">
                            <Button variant="outline" className="rounded-xl" onClick={() => setOrderToDelete(null)}>
                                Batal
                            </Button>
                            <Button variant="destructive" className="rounded-xl" onClick={handleDelete}>
                                Hapus Order
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

OrderIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Kelola Order',
            href: '/orders',
        },
    ],
};
