import { VehicleFormPage } from './vehicle-form';

export default function VehicleCreate({
    drivers,
    options,
    defaults,
}: {
    drivers: any[];
    options: any;
    defaults: any;
}) {
    return (
        <VehicleFormPage
            title="Tambah Kendaraan Baru"
            description="Tambahkan armada kendaraan baru ke dalam sistem pengiriman."
            submitLabel="Tambah Kendaraan"
            action="/vehicles"
            method="post"
            initialValues={{
                name: '',
                license_plate: '',
                type: '',
                fuel_type: defaults.fuel_type,
                status: defaults.status,
                driver_id: null,
                last_maintenance_at: null,
                next_maintenance_at: null,
            }}
            drivers={drivers}
            options={options}
        />
    );
}

VehicleCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Kendaraan', href: '/vehicles' },
        { title: 'Tambah Kendaraan', href: '/vehicles/create' },
    ],
};
