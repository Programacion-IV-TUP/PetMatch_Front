import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule } from '@ngneat/transloco';
import { ApplicationService } from '../../../../core/services/application.service';
import { AdoptionApplication } from '../../../../core/models/application.model';
import { PetImagePipe } from '../../../../shared/pipes/pet-image.pipe';

@Component({
    selector: 'app-applications-list',
    standalone: true,
    imports: [
        CommonModule,
        DatePipe,
        RouterLink,
        SkeletonModule,
        TranslocoModule,
        PetImagePipe
    ],
    templateUrl: './applications-list.component.html'
})
export class ApplicationsListComponent implements OnInit {
    private applicationService = inject(ApplicationService);

    applications = signal<AdoptionApplication[]>([]);
    isLoading = signal<boolean>(true);

    ngOnInit(): void {
        this.applicationService.getMyApplications().subscribe({
            next: (data) => {
                this.applications.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading applications:', err);
                this.isLoading.set(false);
            }
        });
    }

    getStatusClasses(status: string): string {
        switch (status) {
            case 'approved':
                return 'bg-teal-50 text-teal-700 border-teal-200';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-200';
            case 'cancelled':
                return 'bg-stone-100 text-stone-600 border-stone-200';
            default:
                return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    }
}