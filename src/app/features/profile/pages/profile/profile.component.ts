import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { CatalogService } from '../../../../core/services/catalog.service';
import { UpdateProfilePayload, UserProfile } from '../../../../core/models/user-profile.model';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        InputTextModule,
        SelectModule,
        SkeletonModule,
        TranslocoModule
    ],
    templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private transloco = inject(TranslocoService);
    private userService = inject(UserService);
    authService = inject(AuthService);
    catalogService = inject(CatalogService);

    profile = signal<UserProfile | null>(null);
    isLoading = signal<boolean>(true);
    isSaving = signal<boolean>(false);
    successMessage = signal<string | null>(null);
    errorMessage = signal<string | null>(null);

    initials = computed(() => {
        const p = this.profile();
        if (!p) return '?';
        const first = p.first_name?.charAt(0) || '';
        const last = p.last_name?.charAt(0) || '';
        return (first + last).toUpperCase() || p.email?.charAt(0).toUpperCase() || '?';
    });

    form = this.fb.group({
        first_name: ['', [Validators.required]],
        last_name: ['', [Validators.required]],
        email: [{ value: '', disabled: true }],
        phone: [''],
        state_id: [null as number | null],
        city_id: [{ value: null as number | null, disabled: true }, [Validators.required]],
        street: [''],
        number: ['']
    });

    ngOnInit(): void {
        this.catalogService.loadStates().subscribe();
        this.setupStateCascade();
        this.loadUserProfile();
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

    private loadUserProfile(): void {
        const cachedUser = this.authService.currentUserSignal() as UserProfile | null;
        if (cachedUser) {
            this.patchProfileData(cachedUser);
        }

        this.isLoading.set(!cachedUser);
        this.userService.getProfile().subscribe({
            next: (user) => {
                this.patchProfileData(user);
                this.isLoading.set(false);
            },
            error: () => {
                this.isLoading.set(false);
            }
        });
    }

    private patchProfileData(user: UserProfile): void {
        this.profile.set(user);

        const stateId = user.address?.state_id
            ?? user.address?.city?.state_id
            ?? user.address?.city?.state?.id
            ?? null;
        const cityId = user.address?.city_id ?? user.address?.city?.id ?? null;

        this.form.patchValue({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            phone: user.phone || '',
            state_id: stateId,
            street: user.address?.street || '',
            number: user.address?.number || ''
        }, { emitEvent: false });

        if (stateId) {
            this.catalogService.loadCities(stateId).subscribe(() => {
                this.form.get('city_id')?.enable({ emitEvent: false });
            });
        }
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const raw = this.form.getRawValue();
        const hasAddressData = !!(raw.street?.trim() && raw.number?.trim() && raw.city_id);

        const payload: UpdateProfilePayload = {
            first_name: raw.first_name!.trim(),
            last_name: raw.last_name!.trim(),
            phone: raw.phone?.trim() || undefined,
            ...(hasAddressData
                ? {
                    address: {
                        street: raw.street!.trim(),
                        number: raw.number!.trim(),
                        city_id: raw.city_id!
                    }
                }
                : {})
        };

        this.isSaving.set(true);
        this.successMessage.set(null);
        this.errorMessage.set(null);

        this.userService.updateProfile(payload).subscribe({
            next: (updatedUser) => {
                this.isSaving.set(false);
                this.profile.set(updatedUser);
                this.authService.currentUserSignal.update(curr =>
                    curr ? { ...curr, first_name: updatedUser.first_name, last_name: updatedUser.last_name } : curr
                );
                this.successMessage.set(this.transloco.translate('PROFILE.SAVE_SUCCESS'));
            },
            error: (err) => {
                this.isSaving.set(false);
                this.errorMessage.set(
                    err?.error?.message || this.transloco.translate('PROFILE.SAVE_ERROR')
                );
            }
        });
    }

    onLogout(): void {
        this.authService.logout();
    }
}