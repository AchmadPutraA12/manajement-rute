import * as React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, MapPin, Clock, Plus, Trash2, User, Phone, Navigation, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppSelect, type AppSelectOption } from '@/components/app-select';
import InputError from '@/components/input-error';

type RouteStopData = {
    id?: number;
    receiver_name: string;
    phone: string;
    address: string;
    estimated_arrival_time: string;
    status: string;
    order_index: number;
};

type RouteFormData = {
    route_number: string;
    driver_id: string;
    start_time: string;
    estimated_end_time: string;
    status: string;
    total_distance: string;
    stops: RouteStopData[];
};

type RouteFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    action: string;
    method: 'post' | 'put';
    initialValues: RouteFormData;
    drivers: AppSelectOption[];
    options: {
        route_statuses: AppSelectOption[];
        stop_statuses: AppSelectOption[];
    };
};

const FIELD_CLASS = 'grid gap-2';
const CONTROL_CLASS = 'h-11 w-full rounded-xl border-slate-200 focus-visible:ring-blue-500';

function Field({
    label,
    htmlFor,
    required = false,
    error,
    children,
}: {
    label: string;
    htmlFor?: string;
    required?: boolean;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={FIELD_CLASS}>
            <Label htmlFor={htmlFor} className="text-sm font-medium text-slate-800">
                {label} {required ? <span className="text-red-500">*</span> : null}
            </Label>
            {children}
            <InputError message={error} className="mt-1" />
        </div>
    );
}

export function RouteFormPage({
    title,
    description,
    submitLabel,
    action,
    method,
    initialValues,
    drivers,
    options,
}: RouteFormProps) {
    const form = useForm<RouteFormData>(initialValues);

    const addStop = () => {
        form.setData('stops', [
            ...form.data.stops,
            {
                receiver_name: '',
                phone: '',
                address: '',
                estimated_arrival_time: '',
                status: 'Menunggu',
                order_index: form.data.stops.length + 1,
            },
        ]);
    };

    const removeStop = (index: number) => {
        const newStops = form.data.stops.filter((_, i) => i !== index);
        // Re-calculate order_index
        const updatedStops = newStops.map((stop, i) => ({
            ...stop,
            order_index: i + 1,
        }));
        form.setData('stops', updatedStops);
    };

    const updateStop = (index: number, data: Partial<RouteStopData>) => {
        const newStops = [...form.data.stops];
        newStops[index] = { ...newStops[index], ...data };
        form.setData('stops', newStops);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.submit(method, action, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={title} />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                        <p className="text-sm text-slate-500">{description}</p>
                    </div>
                    <Button asChild variant="outline" className="rounded-xl">
                        <Link href="/routes">
                            <ArrowLeft className="mr-2 size-4" />
                            Kembali ke Rute
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6">
                    <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden bg-white">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-900 font-bold">
                                <Navigation className="size-5 text-blue-600" />
                                Informasi Rute Pengiriman
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-8 py-8">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <Field label="Nomor Rute" htmlFor="route_number" required error={form.errors.route_number}>
                                    <Input
                                        id="route_number"
                                        value={form.data.route_number}
                                        onChange={(e) => form.setData('route_number', e.target.value)}
                                        placeholder="contoh: RTE-332"
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Driver" required error={form.errors.driver_id}>
                                    <AppSelect
                                        type="search"
                                        value={form.data.driver_id}
                                        options={drivers}
                                        onChange={(val) => form.setData('driver_id', val)}
                                        placeholder="Pilih Driver"
                                        searchPlaceholder="Cari nama driver..."
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Waktu Mulai" htmlFor="start_time" required error={form.errors.start_time}>
                                    <div className="relative group/time">
                                        <Input
                                            id="start_time"
                                            type="time"
                                            value={form.data.start_time}
                                            onChange={(e) => form.setData('start_time', e.target.value)}
                                            onClick={(e) => e.currentTarget.showPicker()}
                                            className={`${CONTROL_CLASS} pr-10 text-center cursor-pointer font-semibold`}
                                        />
                                        <Clock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none group-focus-within/time:text-blue-500 transition-colors" />
                                    </div>
                                </Field>

                                <Field label="Estimasi Selesai" htmlFor="estimated_end_time" required error={form.errors.estimated_end_time}>
                                    <div className="relative group/time">
                                        <Input
                                            id="estimated_end_time"
                                            type="time"
                                            value={form.data.estimated_end_time}
                                            onChange={(e) => form.setData('estimated_end_time', e.target.value)}
                                            onClick={(e) => e.currentTarget.showPicker()}
                                            className={`${CONTROL_CLASS} pr-10 text-center cursor-pointer font-semibold`}
                                        />
                                        <Clock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none group-focus-within/time:text-blue-500 transition-colors" />
                                    </div>
                                </Field>

                                <Field label="Status" required error={form.errors.status}>
                                    <Select value={form.data.status} onValueChange={(val) => form.setData('status', val)}>
                                        <SelectTrigger className={CONTROL_CLASS}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {options.route_statuses.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>

                                <Field label="Total Jarak" htmlFor="total_distance" required error={form.errors.total_distance}>
                                    <Input
                                        id="total_distance"
                                        value={form.data.total_distance}
                                        onChange={(e) => form.setData('total_distance', e.target.value)}
                                        placeholder="contoh: 45 km"
                                        className={CONTROL_CLASS}
                                    />
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-between mt-4">
                        <Label className="text-lg font-bold text-slate-900 border-l-4 border-blue-600 pl-3">Titik Pengiriman</Label>
                        <Button type="button" onClick={addStop} className="rounded-xl bg-[#0F9D58] hover:bg-[#0B8043] text-white h-10 px-5 flex items-center gap-2">
                            <Plus className="size-4" />
                            Tambah Stop
                        </Button>
                    </div>

                    {form.data.stops.length === 0 ? (
                        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
                            <p className="text-slate-500 font-medium italic">Belum ada titik pengiriman. Klik "Tambah Stop" untuk menambahkan.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {form.data.stops.map((stop, index) => (
                                <Card key={index} className="border-slate-200 shadow-sm rounded-2xl overflow-hidden relative group bg-white">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeStop(index)}
                                        className="absolute top-4 right-4 text-rose-500 hover:bg-rose-50 hover:text-rose-600 rounded-full size-10 z-10"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                    <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-4 px-6">
                                        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                            <span className="flex size-7 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-xs font-bold leading-none">
                                                {index + 1}
                                            </span>
                                            Stop {index + 1}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-6 grid gap-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Field label="Nama Penerima" required error={form.errors[`stops.${index}.receiver_name` as keyof RouteFormData] as string}>
                                                <Input
                                                    value={stop.receiver_name}
                                                    onChange={(e) => updateStop(index, { receiver_name: e.target.value })}
                                                    className={CONTROL_CLASS}
                                                />
                                            </Field>
                                            <Field label="Telepon" required error={form.errors[`stops.${index}.phone` as keyof RouteFormData] as string}>
                                                <Input
                                                    value={stop.phone}
                                                    onChange={(e) => updateStop(index, { phone: e.target.value })}
                                                    className={CONTROL_CLASS}
                                                />
                                            </Field>
                                            <div className="md:col-span-2">
                                                <Field label="Alamat" required error={form.errors[`stops.${index}.address` as keyof RouteFormData] as string}>
                                                    <Input
                                                        value={stop.address}
                                                        onChange={(e) => updateStop(index, { address: e.target.value })}
                                                        className={CONTROL_CLASS}
                                                    />
                                                </Field>
                                            </div>
                                            <Field label="Estimasi Waktu" required error={form.errors[`stops.${index}.estimated_arrival_time` as keyof RouteFormData] as string}>
                                                <div className="relative group/time">
                                                    <Input
                                                        type="time"
                                                        value={stop.estimated_arrival_time}
                                                        onChange={(e) => updateStop(index, { estimated_arrival_time: e.target.value })}
                                                        onClick={(e) => e.currentTarget.showPicker()}
                                                        className={`${CONTROL_CLASS} pr-10 text-center cursor-pointer font-semibold`}
                                                    />
                                                    <Clock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none group-focus-within/time:text-blue-500 transition-colors" />
                                                </div>
                                            </Field>
                                            <Field label="Status" required error={form.errors[`stops.${index}.status` as keyof RouteFormData] as string}>
                                                <Select value={stop.status} onValueChange={(val) => updateStop(index, { status: val })}>
                                                    <SelectTrigger className={CONTROL_CLASS}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {options.stop_statuses.map((opt) => (
                                                            <SelectItem key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </Field>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end mt-8 pb-10">
                        <Button asChild type="button" variant="outline" className="rounded-xl h-11 px-8">
                            <Link href="/routes">Batal</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-blue-600 hover:bg-blue-700 h-11 px-8 text-white font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Save className="mr-2 size-4" />
                            {form.processing ? 'Menyimpan...' : submitLabel}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
