import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Shelter } from '../models/shelter.model';

@Injectable({
    providedIn: 'root'
})
export class ShelterService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/shelters`;

    getShelters(): Observable<Shelter[]> {
        return this.http.get<Shelter[] | { data: Shelter[] }>(this.API_URL).pipe(
            map(res => Array.isArray(res) ? res : (res?.data ?? []))
        );
    }

    getShelterById(id: number): Observable<Shelter> {
        return this.http.get<Shelter | { data: Shelter }>(`${this.API_URL}/${id}`).pipe(
            map(res => (res && typeof res === 'object' && 'data' in res) ? res.data : res)
        );
    }
}