import { OrderFormPage } from '@/pages/orders/order-form';

type OrderDefaults = {
    order_date: string;
    status: string;
    priority: string;
    coly_type: string;
    coly_quantity: number;
};

type OrderOptions = {
    statuses: Array<{ label: string; value: string }>;
    priorities: Array<{ label: string; value: string }>;
    colyTypes: Array<{ label: string; value: string }>;
};

export default function CreateOrder({
    defaults,
    options,
    addressOptions,
}: {
    defaults: OrderDefaults;
    options: OrderOptions;
    addressOptions: {
        pickup: Array<{ label: string; address: string; city: string }>;
        delivery: Array<{ label: string; address: string; city: string }>;
    };
}) {
    return (
        <OrderFormPage
            title="Tambah Order Baru"
            description="Buat order pengiriman baru melalui halaman form penuh."
            submitLabel="Tambah Order"
            action="/orders"
            method="post"
            initialValues={{
                order_date: defaults.order_date,
                customer_name: '',
                phone: '',
                pickup_address: '',
                pickup_city: '',
                pickup_latitude: null,
                pickup_longitude: null,
                delivery_address: '',
                delivery_city: '',
                delivery_latitude: null,
                delivery_longitude: null,
                status: defaults.status,
                priority: defaults.priority,
                coly_type: defaults.coly_type,
                coly_quantity: defaults.coly_quantity,
                package_type: '',
                notes: '',
            }}
            options={options}
            addressOptions={addressOptions}
        />
    );
}

CreateOrder.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Kelola Order',
            href: '/orders',
        },
        {
            title: 'Tambah Order',
            href: '/orders/create',
        },
    ],
};
