import { DriverFormPage } from './driver-form';

export default function DriverEdit({
    driver,
    options,
}: {
    driver: any;
    options: any;
}) {
    return (
        <DriverFormPage
            title="Edit Driver"
            description={`Mengubah informasi untuk driver ${driver.name}.`}
            submitLabel="Simpan Perubahan"
            action={`/drivers/${driver.id}`}
            method="put"
            initialValues={{
                name: driver.name,
                phone: driver.phone,
                license_number: driver.license_number || '',
                status: driver.status,
                address: driver.address || '',
            }}
            options={options}
        />
    );
}

DriverEdit.layout = {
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
            title: 'Edit Driver',
            href: `/drivers/${window.location.pathname.split('/')[2]}/edit`,
        },
    ],
};
