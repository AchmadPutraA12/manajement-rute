import * as React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, User } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { AppSelectOption } from '@/components/app-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type DriverFormData = {
    name: string;
    phone: string;
    license_number: string;
    status: string;
    address: string;
};

type DriverFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    action: string;
    method: 'post' | 'put';
    initialValues: DriverFormData;
    options: {
        statuses: AppSelectOption[];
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

export function DriverFormPage({
    title,
    description,
    submitLabel,
    action,
    method,
    initialValues,
    options,
}: DriverFormProps) {
    const form = useForm<DriverFormData>(initialValues);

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
                        <Link href="/drivers">
                            <ArrowLeft className="mr-2 size-4" />
                            Kembali ke Driver
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6">
                    <Card className="border-slate-200 bg-white py-0 shadow-sm">
                        <CardHeader className="border-b border-slate-100 py-6">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
                                <User className="size-5 text-blue-600" />
                                Informasi Driver
                              </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-7 py-6">
                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="Nama Lengkap"
                                        htmlFor="name"
                                        required
                                        error={form.errors.name}
                                    >
                                        <Input
                                            id="name"
                                            value={form.data.name}
                                            onChange={(event) => form.setData('name', event.target.value)}
                                            placeholder="Masukkan nama lengkap driver"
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
                                            placeholder="Contoh: 08123456789"
                                            className={CONTROL_CLASS}
                                        />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <Field
                                        label="No. SIM"
                                        htmlFor="license_number"
                                        error={form.errors.license_number}
                                    >
                                        <Input
                                            id="license_number"
                                            value={form.data.license_number || ''}
                                            onChange={(event) => form.setData('license_number', event.target.value)}
                                            placeholder="Masukkan nomor SIM"
                                            className={CONTROL_CLASS}
                                        />
                                    </Field>
                                </div>

                                <div className="min-w-0 xl:col-span-6">
                                    <FormSelect
                                        label="Status"
                                        value={form.data.status}
                                        options={options.statuses}
                                        onChange={(value) => form.setData('status', value)}
                                        error={form.errors.status}
                                        required
                                    />
                                </div>
                            </div>

                            <Field label="Alamat" htmlFor="address" error={form.errors.address}>
                                <Textarea
                                    id="address"
                                    value={form.data.address || ''}
                                    onChange={(event) => form.setData('address', event.target.value)}
                                    placeholder="Masukkan alamat tinggal driver"
                                    className="min-h-32 rounded-xl border-slate-200 focus-visible:ring-blue-500"
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild type="button" variant="outline" className="rounded-xl">
                            <Link href="/drivers">Batal</Link>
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
