import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule } from '@ngneat/transloco';
import { PetService } from '../../../../core/services/pet.service';
import { Pet } from '../../../../core/models/pet.model';
import { PetImagePipe } from '../../../../shared/pipes/pet-image.pipe';

@Component({
    selector: 'app-pet-medical-records',
    standalone: true,
    imports: [
        CommonModule,
        DatePipe,
        RouterLink,
        SkeletonModule,
        TranslocoModule,
        PetImagePipe
    ],
    templateUrl: './pet-medical-records.component.html'
})
export class PetMedicalRecordsComponent implements OnInit {
    // Route param :id bound via withComponentInputBinding()
    id = input.required<string>();

    private petService = inject(PetService);
    private router = inject(Router);

    pet = signal<Pet | null>(null);
    isLoading = signal<boolean>(true);
    hasError = signal<boolean>(false);

    ngOnInit(): void {
        const petId = Number(this.id());
        if (!petId) {
            this.router.navigate(['/pets']);
            return;
        }

        this.petService.getPetById(petId).subscribe({
            next: (data) => {
                this.pet.set(data);
                this.isLoading.set(false);
            },
            error: () => {
                this.hasError.set(true);
                this.isLoading.set(false);
            }
        });
    }
}