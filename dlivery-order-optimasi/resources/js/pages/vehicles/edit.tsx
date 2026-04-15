import { VehicleFormPage } from './vehicle-form';

export default function VehicleEdit({
    vehicle,
    drivers,
    options,
}: {
    vehicle: any;
    drivers: any[];
    options: any;
}) {
    return (
        <VehicleFormPage
            title="Edit Kendaraan"
            description={`Mengubah informasi untuk kendaraan ${vehicle.name} (${vehicle.license_plate}).`}
            submitLabel="Simpan Perubahan"
            action={`/vehicles/${vehicle.id}`}
            method="put"
            initialValues={{
                name: vehicle.name,
                license_plate: vehicle.license_plate,
                type: vehicle.type,
                fuel_type: vehicle.fuel_type,
                status: vehicle.status,
                driver_id: vehicle.driver_id,
                last_maintenance_at: vehicle.last_maintenance_at || null,
                next_maintenance_at: vehicle.next_maintenance_at || null,
            }}
            drivers={drivers}
            options={options}
        />
    );
}

VehicleEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Kendaraan', href: '/vehicles' },
        { title: 'Edit Kendaraan', href: `/vehicles/${window.location.pathname.split('/')[2]}/edit` },
    ],
};
