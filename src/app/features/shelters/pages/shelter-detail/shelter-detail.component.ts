import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { ShelterService } from '../../../../core/services/shelter.service';
import { PetService } from '../../../../core/services/pet.service';
import { AuthService } from '../../../../core/services/auth.service';
import { FavoriteService } from '../../../../core/services/favorite.service';
import { Shelter } from '../../../../core/models/shelter.model';
import { Pet } from '../../../../core/models/pet.model';
import { PetImagePipe } from '../../../../shared/pipes/pet-image.pipe';

@Component({
    selector: 'app-shelter-detail',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        SkeletonModule,
        TranslocoModule,
        PetImagePipe
    ],
    templateUrl: './shelter-detail.component.html'
})
export class ShelterDetailComponent implements OnInit {
    // Route param :id bound via withComponentInputBinding()
    id = input.required<string>();

    private shelterService = inject(ShelterService);
    private petService = inject(PetService);
    private router = inject(Router);
    private transloco = inject(TranslocoService);
    authService = inject(AuthService);
    favoriteService = inject(FavoriteService);

    shelter = signal<Shelter | null>(null);
    pets = signal<Pet[]>([]);
    isLoadingShelter = signal<boolean>(true);
    isLoadingPets = signal<boolean>(true);
    hasError = signal<boolean>(false);

    activeLang = toSignal(this.transloco.langChanges$, {
        initialValue: this.transloco.getActiveLang()
    });

    ngOnInit(): void {
        const shelterId = Number(this.id());
        if (!shelterId) {
            this.router.navigate(['/shelters']);
            return;
        }

        if (this.authService.isAuthenticated()) {
            this.favoriteService.loadFavorites().subscribe();
        }

        this.shelterService.getShelterById(shelterId).subscribe({
            next: (data) => {
                this.shelter.set(data);
                this.isLoadingShelter.set(false);
            },
            error: () => {
                this.hasError.set(true);
                this.isLoadingShelter.set(false);
            }
        });

        this.petService.getPets({ shelter_id: shelterId }).subscribe({
            next: (data) => {
                this.pets.set(data);
                this.isLoadingPets.set(false);
            },
            error: () => {
                this.isLoadingPets.set(false);
            }
        });
    }

    onToggleFavorite(petId: number): void {
        if (!this.authService.isAuthenticated()) {
            this.router.navigate(['/auth/login']);
            return;
        }
        this.favoriteService.toggleFavorite(petId).subscribe({
            error: () => this.favoriteService.loadFavorites().subscribe()
        });
    }

    getLocationLabel(shelter: Shelter): string {
        const city = shelter.city_name || shelter.address?.city?.name || '';
        const state = shelter.state_name || shelter.address?.city?.state?.name || '';
        if (city && state) return `${city}, ${state}`;
        return city || state;
    }

    translateEnum(category: 'SPECIES' | 'SIZE' | 'GENDER', value?: string): string {
        this.activeLang();
        if (!value) return '';
        const key = `ENUMS.${category}.${value.toUpperCase()}`;
        const translated = this.transloco.translate(key);
        return translated !== key ? translated : value.charAt(0).toUpperCase() + value.slice(1);
    }
}