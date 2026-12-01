import { Pet } from './pet.model';

export interface ApplicationAddressPayload {
    street: string;
    number: string;
    city_id: number;
}

export interface CreateApplicationPayload {
    pet_id: number;
    housing_type: string;
    has_another_pet: boolean;
    notes?: string;
    address: ApplicationAddressPayload;
}

export interface AdoptionApplication {
    id: number;
    pet_id: number;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
    housing_type: string;
    has_another_pet: boolean;
    notes?: string;
    created_at: string;
    pet?: Pet;
}