import * as React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Car, Fuel, Wrench, User } from 'lucide-react';
import { AppDate } from '@/components/app-date';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppSelect, type AppSelectOption } from '@/components/app-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type VehicleFormData = {
    name: string;
    license_plate: string;
    type: string;
    fuel_type: string;
    status: string;
    driver_id: string | null;
    last_maintenance_at: string | null;
    next_maintenance_at: string | null;
};

type VehicleFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    action: string;
    method: 'post' | 'put';
    initialValues: VehicleFormData;
    drivers: AppSelectOption[];
    options: {
        statuses: AppSelectOption[];
        fuelTypes: AppSelectOption[];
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
    value: string | null;
    options: AppSelectOption[];
    onChange: (value: string) => void;
    error?: string;
    required?: boolean;
}) {
    return (
        <Field label={label} required={required} error={error}>
            <Select value={value || ''} onValueChange={onChange}>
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

export function VehicleFormPage({
    title,
    description,
    submitLabel,
    action,
    method,
    initialValues,
    drivers,
    options,
}: VehicleFormProps) {
    const form = useForm<VehicleFormData>(initialValues);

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
                        <Link href="/vehicles">
                            <ArrowLeft className="mr-2 size-4" />
                            Kembali ke Kendaraan
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6">
                    <Card className="border-slate-200 bg-white py-0 shadow-sm">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
                                <Car className="size-5 text-blue-600" />
                                Informasi Kendaraan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-7 py-6">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <Field label="Nama Kendaraan" htmlFor="name" required error={form.errors.name}>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        placeholder="contoh: Toyota Avanza"
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Nomor Plat" htmlFor="license_plate" required error={form.errors.license_plate}>
                                    <Input
                                        id="license_plate"
                                        value={form.data.license_plate}
                                        onChange={(e) => form.setData('license_plate', e.target.value)}
                                        placeholder="contoh: B 1234 ABC"
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Tipe Kendaraan" htmlFor="type" required error={form.errors.type}>
                                    <Input
                                        id="type"
                                        value={form.data.type}
                                        onChange={(e) => form.setData('type', e.target.value)}
                                        placeholder="contoh: Minibus"
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <FormSelect
                                    label="Bahan Bakar"
                                    value={form.data.fuel_type}
                                    options={options.fuelTypes}
                                    onChange={(val) => form.setData('fuel_type', val)}
                                    error={form.errors.fuel_type}
                                    required
                                />

                                <FormSelect
                                    label="Status"
                                    value={form.data.status}
                                    options={options.statuses}
                                    onChange={(val) => form.setData('status', val)}
                                    error={form.errors.status}
                                    required
                                />

                                <Field label="Driver yang Ditugaskan" required error={form.errors.driver_id}>
                                    <AppSelect
                                        type="search"
                                        value={form.data.driver_id || ''}
                                        options={drivers}
                                        onChange={(val) => form.setData('driver_id', val)}
                                        placeholder="Pilih driver..."
                                        searchPlaceholder="Cari nama driver..."
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Maintenance Terakhir" htmlFor="last_maintenance_at" error={form.errors.last_maintenance_at}>
                                    <AppDate
                                        type="date"
                                        value={form.data.last_maintenance_at ? new Date(form.data.last_maintenance_at) : undefined}
                                        onChange={(date) => form.setData('last_maintenance_at', date ? date.toISOString().split('T')[0] : null)}
                                        className={CONTROL_CLASS}
                                    />
                                </Field>

                                <Field label="Maintenance Berikutnya" htmlFor="next_maintenance_at" error={form.errors.next_maintenance_at}>
                                    <AppDate
                                        type="date"
                                        value={form.data.next_maintenance_at ? new Date(form.data.next_maintenance_at) : undefined}
                                        onChange={(date) => form.setData('next_maintenance_at', date ? date.toISOString().split('T')[0] : null)}
                                        className={CONTROL_CLASS}
                                    />
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild type="button" variant="outline" className="rounded-xl">
                            <Link href="/vehicles">Batal</Link>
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
