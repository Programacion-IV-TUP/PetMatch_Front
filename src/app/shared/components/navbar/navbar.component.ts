import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        RouterLinkActive,
        TranslocoModule,
        MenuModule
    ],
    templateUrl: './navbar.component.html'
})
export class NavbarComponent {
    authService = inject(AuthService);
    private transloco = inject(TranslocoService);

    currentLang = signal<string>(this.transloco.getActiveLang() || 'es');
    private navTranslations = toSignal(
        this.transloco.selectTranslateObject('NAV'),
        { initialValue: {} as Record<string, string> }
    );

    userMenuItems = computed<MenuItem[]>(() => {
        const t = this.navTranslations();
        return [
            {
                label: t['PROFILE'],
                icon: 'pi pi-user',
                routerLink: '/profile'
            },
            {
                label: t['APPLICATIONS'],
                icon: 'pi pi-file-check',
                routerLink: '/applications'
            },
            { separator: true },
            {
                label: t['LOGOUT'],
                icon: 'pi pi-sign-out',
                command: () => this.authService.logout()
            }
        ];
    });

    toggleLanguage(): void {
        const nextLang = this.currentLang() === 'es' ? 'en' : 'es';
        this.transloco.setActiveLang(nextLang);
        this.currentLang.set(nextLang);
    }
}