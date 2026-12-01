export interface Shelter {
    id: number;
    name: string;
    description?: string;
    email?: string;
    phone?: string;
    website?: string;
    city_id?: number;
    city_name?: string;
    state_name?: string;
    pets_count?: number;
    address?: {
        street?: string;
        number?: string;
        city?: {
            id: number;
            name: string;
            state?: {
                id: number;
                name: string;
            };
        };
    };
}