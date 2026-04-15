import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import { id as indonesianLocale } from 'date-fns/locale';
import { ArrowLeft, ClipboardList, MapPin, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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

export default function ShowOrder({
    order,
}: {
    order: {
        id: number;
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
}) {
    return (
        <>
            <Head title={`Detail ${order.order_number}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Detail Order {order.order_number}</h1>
                        <p className="text-sm text-slate-500">Lihat ringkasan lengkap order pengiriman.</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Button asChild variant="outline" className="rounded-xl">
                            <Link href="/orders">
                                <ArrowLeft className="mr-2 size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <Button asChild className="rounded-xl bg-blue-600 text-white hover:bg-blue-700">
                            <Link href={`/orders/${order.id}/edit`}>
                                <Pencil className="mr-2 size-4" />
                                Edit Order
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                    <Card className="border-slate-200 bg-white py-0 shadow-sm">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
                                <ClipboardList className="size-5 text-blue-600" />
                                Informasi Utama
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6 py-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-slate-500">No. Order</p>
                                <p className="mt-1 font-semibold text-slate-900">{order.order_number}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Tanggal</p>
                                <p className="mt-1 font-semibold text-slate-900">
                                    {format(new Date(order.order_date), 'PPP p', { locale: indonesianLocale })}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Customer</p>
                                <p className="mt-1 font-semibold text-slate-900">{order.customer_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">No. Telepon</p>
                                <p className="mt-1 font-semibold text-slate-900">{order.phone}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Status</p>
                                <p className="mt-1 font-semibold text-slate-900">{labels[order.status]}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Prioritas</p>
                                <p className="mt-1 font-semibold text-slate-900">{labels[order.priority]}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Coly</p>
                                <p className="mt-1 font-semibold text-slate-900">
                                    {order.coly_quantity} {labels[order.coly_type]}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Jenis Paket</p>
                                <p className="mt-1 font-semibold text-slate-900">{order.package_type || '-'}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200 bg-white py-0 shadow-sm">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="text-lg text-slate-900">Alamat</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6 py-6">
                            <div className="flex gap-3">
                                <MapPin className="mt-1 size-4 shrink-0 text-slate-400" />
                                <div>
                                    <p className="text-sm text-slate-500">Pickup</p>
                                    <p className="mt-1 text-slate-900">{order.pickup_address}</p>
                                    <p className="text-sm text-slate-500">{order.pickup_city || '-'}</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <MapPin className="mt-1 size-4 shrink-0 text-slate-400" />
                                <div>
                                    <p className="text-sm text-slate-500">Pengiriman</p>
                                    <p className="mt-1 text-slate-900">{order.delivery_address}</p>
                                    <p className="text-sm text-slate-500">{order.delivery_city || '-'}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Catatan</p>
                                <p className="mt-1 whitespace-pre-wrap text-slate-900">{order.notes || '-'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

ShowOrder.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Kelola Order',
            href: '/orders',
        },
        {
            title: 'Detail Order',
            href: '/orders',
        },
    ],
};
