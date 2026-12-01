import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { PetService } from '../../../../core/services/pet.service';
import { CatalogService } from '../../../../core/services/catalog.service';
import { ApplicationService } from '../../../../core/services/application.service';
import { Pet } from '../../../../core/models/pet.model';
import { CreateApplicationPayload } from '../../../../core/models/application.model';
import { PetImagePipe } from '../../../../shared/pipes/pet-image.pipe';

@Component({
    selector: 'app-application-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        SelectModule,
        InputTextModule,
        TextareaModule,
        ToggleSwitchModule,
        ButtonModule,
        SkeletonModule,
        TranslocoModule,
        PetImagePipe
    ],
    templateUrl: './application-form.component.html'
})
export class ApplicationFormComponent implements OnInit {
    // Query param ?pet_id=1 bound via withComponentInputBinding()
    pet_id = input<string>();

    private fb = inject(FormBuilder);
    private router = inject(Router);
    private transloco = inject(TranslocoService);
    private petService = inject(PetService);
    private applicationService = inject(ApplicationService);
    catalogService = inject(CatalogService);

    pet = signal<Pet | null>(null);
    isLoadingPet = signal<boolean>(true);
    isSubmitting = signal<boolean>(false);
    errorMessage = signal<string | null>(null);

    activeLang = toSignal(this.transloco.langChanges$, {
        initialValue: this.transloco.getActiveLang()
    });

    housingOptions = computed(() => {
        this.activeLang();
        const raw: string[] = ['house', 'apartment', 'farm', 'other'];

        return raw.map((value: string) => {
            const key = `APPLICATIONS.HOUSING_${value.toUpperCase()}`;
            const translated = this.transloco.translate(key);
            return {
                value,
                label: translated !== key ? translated : value.charAt(0).toUpperCase() + value.slice(1)
            };
        });
    });

    form = this.fb.group({
        housing_type: ['house', [Validators.required]],
        has_another_pet: [false, [Validators.required]],
        notes: [''],
        state_id: [null as number | null, [Validators.required]],
        city_id: [{ value: null as number | null, disabled: true }, [Validators.required]],
        street: ['', [Validators.required]],
        number: ['', [Validators.required]]
    });

    ngOnInit(): void {
        const petId = Number(this.pet_id());
        if (!petId) {
            this.router.navigate(['/pets']);
            return;
        }

        this.catalogService.loadStates().subscribe();
        this.catalogService.loadEnums().subscribe();
        this.setupStateCascade();

        this.petService.getPetById(petId).subscribe({
            next: (data) => {
                this.pet.set(data);
                this.isLoadingPet.set(false);
            },
            error: () => {
                this.isLoadingPet.set(false);
                this.router.navigate(['/pets']);
            }
        });
    }

    private setupStateCascade(): void {
        this.form.get('state_id')?.valueChanges.subscribe((stateId) => {
            const cityControl = this.form.get('city_id');
            cityControl?.patchValue(null, { emitEvent: false });

            if (stateId) {
                cityControl?.enable({ emitEvent: false });
                this.catalogService.loadCities(stateId).subscribe();
            } else {
                cityControl?.disable({ emitEvent: false });
                this.catalogService.cities.set([]);
            }
        });
    }

    onSubmit(): void {
        if (this.form.invalid || !this.pet()) {
            this.form.markAllAsTouched();
            return;
        }

        const raw = this.form.getRawValue();
        const payload: CreateApplicationPayload = {
            pet_id: this.pet()!.id,
            housing_type: raw.housing_type!,
            has_another_pet: !!raw.has_another_pet,
            notes: raw.notes?.trim() || undefined,
            address: {
                street: raw.street!.trim(),
                number: raw.number!.trim(),
                city_id: raw.city_id!
            }
        };

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        this.applicationService.createApplication(payload).subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.router.navigate(['/applications']);
            },
            error: (err) => {
                this.isSubmitting.set(false);
                this.errorMessage.set(
                    err?.error?.message || err?.error?.error || this.transloco.translate('APPLICATIONS.SUBMIT_ERROR')
                );
            }
        });
    }
}