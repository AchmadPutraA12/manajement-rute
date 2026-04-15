import * as React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import { id as indonesianLocale } from 'date-fns/locale';
import { ArrowLeft, PackageCheck, Save } from 'lucide-react';
import { AddressAutocomplete } from '@/components/address-autocomplete';
import { AppDate } from '@/components/app-date';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { AppSelectOption } from '@/components/app-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type OrderFormData = {
    order_date: string;
    customer_name: string;
    phone: string;
    pickup_address: string;
    pickup_city: string;
    pickup_latitude: number | null;
    pickup_longitude: number | null;
    delivery_address: string;
    delivery_city: string;
    delivery_latitude: number | null;
    delivery_longitude: number | null;
    status: string;
    priority: string;
    coly_type: string;
    coly_quantity: number;
    package_type: string;
    notes: string;
};

type OrderFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    action: string;
    method: 'post' | 'put';
    initialValues: OrderFormData;
    options: {
        statuses: AppSelectOption[];
        priorities: AppSelectOption[];
        colyTypes: AppSelectOption[];
    };
    addressOptions: {
        pickup: Array<{ label: string; address: string; city: string }>;
        delivery: Array<{ label: string; address: string; city: string }>;
    };
};

const FIELD_CLASS = 'grid gap-2';
const CONTROL_CLASS = 'h-11 w-full rounded-xl border-slate-200 focus-visible:ring-blue-500';
const HELPER_CLASS = 'text-xs text-slate-500';

function Field({
    label,
    htmlFor,
    required = false,
    error,
    hint,
    children,
}: {
    label: string;
    htmlFor?: string;
    required?: boolean;
    error?: string;
    hint?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className={FIELD_CLASS}>
            <Label htmlFor={htmlFor} className="text-sm font-medium text-slate-800">
                {label} {required ? <span className="text-red-500">*</span> : null}
            </Label>
            {children}
            {hint ? <p className={HELPER_CLASS}>{hint}</p> : null}
            <InputError message={error} />
        </div>
    );
}

function FormSelect({
    label,
    value,
    options,
    onChange,
    error,
    required = false,
}: {
    label: string;
    value: string;
    options: AppSelectOption[];
    onChange: (value: string) => void;
    error?: string;
    required?: boolean;
}) {
    return (
        <Field label={label} required={required} error={error}>
                <Select value={value} onValueChange={onChange}>
                <SelectTrigger className={CONTROL_CLASS}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </Field>
    );
}

export function OrderFormPage({
    title,
    description,
    submitLabel,
    action,
    method,
    initialValues,
    options,
    addressOptions,
}: OrderFormProps) {
    const form = useForm<OrderFormData>(initialValues);
    const orderDate = form.data.order_date ? new Date(form.data.order_date) : undefined;

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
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
                        <Link href="/orders">
                            <ArrowLeft className="mr-2 size-4" />
                            Kembali ke Order
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6">
                    <Card className="border-slate-200 bg-white py-0 shadow-sm">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
                                <PackageCheck className="size-5 text-blue-600" />
                                Informasi Order
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-7 py-6">
                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="Tanggal"
                                        htmlFor="order_date"
                                        error={form.errors.order_date}
                                        hint={
                                            orderDate ? `Default hari ini ${format(orderDate, 'PPP p', { locale: indonesianLocale })}.` : ''
                                        }
                                    >
                                    <AppDate
                                        type="datetime"
                                        value={orderDate}
                                        onChange={(date) => form.setData('order_date', date ? date.toISOString() : '')}
                                        className={CONTROL_CLASS}
                                    />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="Nama Customer"
                                        htmlFor="customer_name"
                                        required
                                        error={form.errors.customer_name}
                                    >
                                    <Input
                                        id="customer_name"
                                        value={form.data.customer_name}
                                        onChange={(event) => form.setData('customer_name', event.target.value)}
                                        placeholder="Masukkan nama customer"
                                        className={CONTROL_CLASS}
                                    />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="No. Telepon"
                                        htmlFor="phone"
                                        required
                                        error={form.errors.phone}
                                    >
                                    <Input
                                        id="phone"
                                        value={form.data.phone}
                                        onChange={(event) => form.setData('phone', event.target.value)}
                                        placeholder="Masukkan nomor telepon"
                                        className={CONTROL_CLASS}
                                    />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="Jenis Paket"
                                        htmlFor="package_type"
                                        error={form.errors.package_type}
                                    >
                                    <Input
                                        id="package_type"
                                        value={form.data.package_type}
                                        onChange={(event) => form.setData('package_type', event.target.value)}
                                        placeholder="Contoh: Elektronik"
                                        className={CONTROL_CLASS}
                                    />
                                    </Field>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                                <div className="min-w-0 xl:col-span-6">
                                    <AddressAutocomplete
                                        id="pickup_address"
                                        label="Alamat Pickup"
                                        value={form.data.pickup_address}
                                        city={form.data.pickup_city}
                                        onChange={(value) => form.setData('pickup_address', value)}
                                        onSelect={(address, city, lat, lng) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                pickup_address: address,
                                                pickup_city: city,
                                                pickup_latitude: lat,
                                                pickup_longitude: lng,
                                            }));
                                        }}
                                        placeholder="Masukkan alamat pickup"
                                        required
                                        error={form.errors.pickup_address}
                                        savedOptions={addressOptions.pickup}
                                    />
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <AddressAutocomplete
                                        id="delivery_address"
                                        label="Alamat Pengiriman"
                                        value={form.data.delivery_address}
                                        city={form.data.delivery_city}
                                        onChange={(value) => form.setData('delivery_address', value)}
                                        onSelect={(address, city, lat, lng) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                delivery_address: address,
                                                delivery_city: city,
                                                delivery_latitude: lat,
                                                delivery_longitude: lng,
                                            }));
                                        }}
                                        placeholder="Masukkan alamat pengiriman"
                                        required
                                        error={form.errors.delivery_address}
                                        savedOptions={addressOptions.delivery}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-12">
                                <div className="min-w-0 xl:col-span-3">
                                    <FormSelect
                                        label="Status"
                                        value={form.data.status}
                                        options={options.statuses}
                                        onChange={(value) => form.setData('status', value)}
                                        error={form.errors.status}
                                        required
                                    />
                                </div>

                                <div className="min-w-0 xl:col-span-3">
                                    <FormSelect
                                        label="Prioritas"
                                        value={form.data.priority}
                                        options={options.priorities}
                                        onChange={(value) => form.setData('priority', value)}
                                        error={form.errors.priority}
                                        required
                                    />
                                </div>

                                <div className="min-w-0 xl:col-span-3">
                                    <Field
                                        label="Jumlah Coly"
                                        htmlFor="coly_quantity"
                                        required
                                        error={form.errors.coly_quantity}
                                        hint="Nilai minimal 1 dan tidak bisa 0 atau minus."
                                    >
                                    <Input
                                        id="coly_quantity"
                                        type="number"
                                        min={1}
                                        value={String(form.data.coly_quantity)}
                                        onChange={(event) =>
                                            form.setData('coly_quantity', Math.max(1, Number(event.target.value) || 1))
                                        }
                                        className={CONTROL_CLASS}
                                    />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-3">
                                    <FormSelect
                                        label="Tipe Coly"
                                        value={form.data.coly_type}
                                        options={options.colyTypes}
                                        onChange={(value) => form.setData('coly_type', value)}
                                        error={form.errors.coly_type}
                                        required
                                    />
                                </div>
                            </div>

                            <Field label="Catatan" htmlFor="notes" error={form.errors.notes}>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(event) => form.setData('notes', event.target.value)}
                                    placeholder="Tambahkan catatan bila diperlukan"
                                    className="min-h-40 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild type="button" variant="outline" className="rounded-xl">
                            <Link href="/orders">Batal</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-blue-600 px-6 text-white hover:bg-blue-700"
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
