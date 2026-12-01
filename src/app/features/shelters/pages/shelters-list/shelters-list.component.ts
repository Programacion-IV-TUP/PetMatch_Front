import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule } from '@ngneat/transloco';
import { ShelterService } from '../../../../core/services/shelter.service';
import { Shelter } from '../../../../core/models/shelter.model';

@Component({
    selector: 'app-shelters-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterLink,
        InputTextModule,
        SkeletonModule,
        TranslocoModule
    ],
    templateUrl: './shelters-list.component.html'
})
export class SheltersListComponent implements OnInit {
    private shelterService = inject(ShelterService);

    shelters = signal<Shelter[]>([]);
    isLoading = signal<boolean>(true);
    searchQuery = signal<string>('');

    filteredShelters = computed(() => {
        const query = this.searchQuery().trim().toLowerCase();
        const all = this.shelters();
        if (!query) return all;

        return all.filter(s => {
            const location = this.getLocationLabel(s).toLowerCase();
            return s.name.toLowerCase().includes(query) || location.includes(query);
        });
    });

    ngOnInit(): void {
        this.shelterService.getShelters().subscribe({
            next: (data) => {
                this.shelters.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading shelters:', err);
                this.isLoading.set(false);
            }
        });
    }

    getLocationLabel(shelter: Shelter): string {
        const city = shelter.city_name || shelter.address?.city?.name || '';
        const state = shelter.state_name || shelter.address?.city?.state?.name || '';
        if (city && state) return `${city}, ${state}`;
        return city || state;
    }
}