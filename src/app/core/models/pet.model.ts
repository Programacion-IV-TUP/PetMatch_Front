export interface Pet {
    id: number;
    name: string;
    species?: string;
    breed_id?: number;
    breed_name?: string;
    breed?: {
        id: number;
        name: string;
        species: string;
    };
    age?: number;
    age_months?: number;
    age_unit?: string;
    weight?: number;
    gender?: string;
    size?: string;
    status: 'available' | 'in_process' | 'adopted' | string;
    description?: string;
    image_url?: string | null;
    images?: string[];
    shelter_id?: number;
    shelter_name?: string;
    shelter?: {
        id: number;
        name: string;
        city?: string;
        email?: string;
    };
    city_name?: string;
    state_name?: string;
    medical_records?: PetMedicalRecord[];
}

export interface PetFilters {
    species?: string | null;
    breed_id?: number | null;
    gender?: string | null;
    size?: string | null;
    state_id?: number | null;
    city_id?: number | null;
    shelter_id?: number | null;
}

export interface PetMedicalRecord {
    id?: number;
    title: string;
    applied_at: string;
    notes?: string;
}