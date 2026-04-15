import { AppSelectOption } from '@/components/app-select';
import { RouteFormPage } from './route-form';

type RouteStopData = {
    id: number;
    receiver_name: string;
    phone: string;
    address: string;
    estimated_arrival_time: string;
    status: string;
    order_index: number;
};

type RouteData = {
    id: number;
    route_number: string;
    driver_id: string;
    start_time: string;
    estimated_end_time: string;
    status: string;
    total_distance: string;
    stops: RouteStopData[];
};

export default function RouteEdit({
    route,
    drivers,
    options,
}: {
    route: RouteData;
    drivers: AppSelectOption[];
    options: {
        route_statuses: AppSelectOption[];
        stop_statuses: AppSelectOption[];
    };
}) {
    return (
        <RouteFormPage
            title="Edit Rute"
            description="Perbarui informasi rute dan titik pengiriman"
            submitLabel="Simpan Perubahan"
            action={`/routes/${route.id}`}
            method="put"
            initialValues={{
                route_number: route.route_number,
                driver_id: route.driver_id,
                start_time: route.start_time,
                estimated_end_time: route.estimated_end_time,
                status: route.status,
                total_distance: route.total_distance,
                stops: route.stops,
            }}
            drivers={drivers}
            options={options}
        />
    );
}

RouteEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Kelola Rute', href: '/routes' },
        { title: 'Edit Rute', href: '/routes/edit' },
    ],
};
