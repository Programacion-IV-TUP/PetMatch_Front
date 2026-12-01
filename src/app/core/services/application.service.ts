import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdoptionApplication, CreateApplicationPayload } from '../models/application.model';

@Injectable({
    providedIn: 'root'
})
export class ApplicationService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/adoption_applications`;

    getMyApplications(): Observable<AdoptionApplication[]> {
        return this.http.get<AdoptionApplication[] | { data: AdoptionApplication[] }>(this.API_URL).pipe(
            map(res => Array.isArray(res) ? res : (res?.data ?? []))
        );
    }

    createApplication(payload: CreateApplicationPayload): Observable<AdoptionApplication> {
        return this.http.post<AdoptionApplication | { data: AdoptionApplication }>(this.API_URL, payload).pipe(
            map(res => (res && typeof res === 'object' && 'data' in res) ? res.data : res)
        );
    }
}