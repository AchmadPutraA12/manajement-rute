import { DriverFormPage } from './driver-form';

export default function DriverCreate({
    options,
    defaults,
}: {
    options: any;
    defaults: any;
}) {
    return (
        <DriverFormPage
            title="Tambah Driver"
            description="Tambahkan driver baru ke dalam sistem."
            submitLabel="Tambah Driver"
            action="/drivers"
            method="post"
            initialValues={{
                name: '',
                phone: '',
                license_number: '',
                status: defaults.status,
                address: '',
            }}
            options={options}
        />
    );
}

DriverCreate.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Kelola Driver',
            href: '/drivers',
        },
        {
            title: 'Tambah Driver',
            href: '/drivers/create',
        },
    ],
};
