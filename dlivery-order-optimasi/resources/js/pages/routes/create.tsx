import { AppSelectOption } from '@/components/app-select';
import { RouteFormPage } from './route-form';

export default function RouteCreate({
    drivers,
    options,
}: {
    drivers: AppSelectOption[];
    options: {
        route_statuses: AppSelectOption[];
        stop_statuses: AppSelectOption[];
    };
}) {
    return (
        <RouteFormPage
            title="Tambah Rute Baru"
            description="Buat rute pengiriman baru dan tentukan titik pemberhentian"
            submitLabel="Tambah Rute"
            action="/routes"
            method="post"
            initialValues={{
                route_number: '',
                driver_id: '',
                start_time: '',
                estimated_end_time: '',
                status: 'Aktif',
                total_distance: '',
                stops: [],
            }}
            drivers={drivers}
            options={options}
        />
    );
}

RouteCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Rute', href: '/routes' },
        { title: 'Tambah Rute', href: '/routes/create' },
    ],
};
