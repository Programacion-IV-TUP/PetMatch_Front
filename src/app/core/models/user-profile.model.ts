export interface UserAddress {
    id?: number;
    street: string;
    number: string;
    city_id: number;
    city_name?: string;
    state_id?: number;
    state_name?: string;
    city?: {
        id: number;
        name: string;
        state_id?: number;
        state?: {
            id: number;
            name: string;
        };
    };
}

export interface UserProfile {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    role?: string;
    address?: UserAddress | null;
}

export interface UpdateProfilePayload {
    first_name: string;
    last_name: string;
    phone?: string;
    address?: {
        street: string;
        number: string;
        city_id: number;
    };
}