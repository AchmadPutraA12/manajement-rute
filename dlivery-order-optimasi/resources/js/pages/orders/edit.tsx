import { OrderFormPage } from '@/pages/orders/order-form';

type OrderOptions = {
    statuses: Array<{ label: string; value: string }>;
    priorities: Array<{ label: string; value: string }>;
    colyTypes: Array<{ label: string; value: string }>;
};

type OrderData = {
    id: number;
    order_number: string;
    order_date: string;
    customer_name: string;
    phone: string;
    pickup_address: string;
    pickup_city?: string | null;
    pickup_latitude?: number | null;
    pickup_longitude?: number | null;
    delivery_address: string;
    delivery_city?: string | null;
    delivery_latitude?: number | null;
    delivery_longitude?: number | null;
    status: string;
    priority: string;
    coly_type: string;
    coly_quantity: number;
    package_type?: string | null;
    notes?: string | null;
};

export default function EditOrder({
    order,
    options,
    addressOptions,
}: {
    order: OrderData;
    options: OrderOptions;
    addressOptions: {
        pickup: Array<{ label: string; address: string; city: string }>;
        delivery: Array<{ label: string; address: string; city: string }>;
    };
}) {
    return (
        <OrderFormPage
            title={`Edit Order ${order.order_number}`}
            description="Perbarui detail order tanpa menggunakan modal."
            submitLabel="Simpan Perubahan"
            action={`/orders/${order.id}`}
            method="put"
            initialValues={{
                order_date: order.order_date,
                customer_name: order.customer_name,
                phone: order.phone,
                pickup_address: order.pickup_address,
                pickup_city: order.pickup_city ?? '',
                pickup_latitude: order.pickup_latitude ?? null,
                pickup_longitude: order.pickup_longitude ?? null,
                delivery_address: order.delivery_address,
                delivery_city: order.delivery_city ?? '',
                delivery_latitude: order.delivery_latitude ?? null,
                delivery_longitude: order.delivery_longitude ?? null,
                status: order.status,
                priority: order.priority,
                coly_type: order.coly_type,
                coly_quantity: order.coly_quantity,
                package_type: order.package_type ?? '',
                notes: order.notes ?? '',
            }}
            options={options}
            addressOptions={addressOptions}
        />
    );
}

EditOrder.layout = {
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
            title: 'Edit Order',
            href: '/orders',
        },
    ],
};
