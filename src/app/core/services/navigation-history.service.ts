import { Injectable, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class NavigationHistoryService {
    private router = inject(Router);
    private location = inject(Location);
    private history: string[] = [];

    constructor() {
        this.router.events
            .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
            .subscribe((event) => {
                this.history.push(event.urlAfterRedirects);
            });
    }

    goBack(fallbackUrl = '/pets'): void {
        // Current URL is the last item; if there's at least one previous internal route, go back
        if (this.history.length > 1) {
            this.history.pop();
            this.location.back();
        } else {
            this.router.navigateByUrl(fallbackUrl);
        }
    }
}