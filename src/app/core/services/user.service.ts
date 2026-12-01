import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UpdateProfilePayload, UserProfile } from '../models/user-profile.model';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);
    private readonly API_URL = environment.apiUrl;

    getProfile(): Observable<UserProfile> {
        return this.http.get<UserProfile | { data: UserProfile }>(`${this.API_URL}/profile`).pipe(
            map(res => (res && typeof res === 'object' && 'data' in res) ? res.data : res)
        );
    }

    updateProfile(payload: UpdateProfilePayload): Observable<UserProfile> {
        return this.http.patch<UserProfile | { data: UserProfile }>(`${this.API_URL}/profile`, payload).pipe(
            map(res => (res && typeof res === 'object' && 'data' in res) ? res.data : res)
        );
    }
}