import { RestaurantForm } from '@/features/restaurant/components/restaurant-form'


export const dynamic = 'force-dynamic';

export default function NewRestaurantPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Crear Restaurante Manualmente</h1>
                <p className="text-muted-foreground mt-2">
                    Añade un nuevo restaurante sin depender de Google Maps
                </p>
            </div>

            <RestaurantForm mode="create" />
        </div>
    )
}
