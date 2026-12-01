import { Routes } from '@angular/router';
import { MainLayoutComponent } from './shared/layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: 'auth',
        children: [
            {
                path: 'login',
                loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent)
            },
            {
                path: 'register',
                loadComponent: () => import('./features/auth/pages/register/register.component').then(m => m.RegisterComponent)
            }
        ]
    },
    {
        path: '',
        component: MainLayoutComponent,
        children: [
            {
                path: '',
                redirectTo: 'pets',
                pathMatch: 'full'
            },
            {
                path: 'pets',
                loadComponent: () => import('./features/pets/pages/pet-list/pets-list.component').then(m => m.PetsListComponent)
            },
            {
                path: 'pets/:id',
                loadComponent: () => import('./features/pets/pages/pet-detail/pet-detail.component').then(m => m.PetDetailComponent)
            },
            {
                path: 'pets/:id/medical-records',
                loadComponent: () => import('./features/pets/pages/pet-medical-records/pet-medical-records.component').then(m => m.PetMedicalRecordsComponent)
            },
            {
                path: 'favorites',
                canActivate: [authGuard],
                loadComponent: () => import('./features/favorites/pages/favorite-list/favorites-list.component').then(m => m.FavoritesListComponent)
            },
            {
                path: 'applications',
                canActivate: [authGuard],
                loadComponent: () => import('./features/adoption-applications/pages/application-list/applications-list.component').then(m => m.ApplicationsListComponent)
            },
            {
                path: 'applications/new',
                canActivate: [authGuard],
                loadComponent: () => import('./features/adoption-applications/pages/application-form/application-form.component').then(m => m.ApplicationFormComponent)
            },
            {
                path: 'shelters',
                loadComponent: () => import('./features/shelters/pages/shelters-list/shelters-list.component').then(m => m.SheltersListComponent)
            },
            {
                path: 'shelters/:id',
                loadComponent: () => import('./features/shelters/pages/shelter-detail/shelter-detail.component').then(m => m.ShelterDetailComponent)
            },
            {
                path: 'profile',
                canActivate: [authGuard],
                loadComponent: () => import('./features/profile/pages/profile/profile.component').then(m => m.ProfileComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'pets'
    }
];