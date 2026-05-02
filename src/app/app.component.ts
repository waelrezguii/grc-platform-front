import { Component, OnInit, OnDestroy, AfterViewInit, HostListener, ElementRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, of, Subject, interval } from 'rxjs';
import { catchError, takeUntil, filter, switchMap, startWith } from 'rxjs/operators';
import { TranslateHelperService } from './core/services/translate-helper.service';  
import { InheritanceModalService } from './core/services/inheritance-modal.service';
import { NotificationService } from './core/services/notifications.service';
declare let bootstrap: any;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  currentYear: number = new Date().getFullYear();
  translationsLoaded = false;
  translationLoadError = false;
  isAuthRoute = false;

  openDropdown: string | null = null;
  private _closeTimer: any = null;

  // ── Notifications ──────────────────────────────────────────────────────────
  notifUnreadCount = 0;
  private readonly POLL_INTERVAL_MS = 60_000; // refresh every 60 seconds

  showGlobalInheritanceModal = false;
  globalInheritanceMessage = '';
  globalInheritedValues: { confidentiality?: number, integrity?: number, availability?: number } = {};
  globalAssetType = '';

  private destroy$ = new Subject<void>();

  constructor(
    public authService: AuthService,
    private router: Router,
    private translate: TranslateService,
    private http: HttpClient,
    private translateHelper: TranslateHelperService,
    private inheritanceModalService: InheritanceModalService,
    private notificationService: NotificationService,
    private elementRef: ElementRef
  ) {
    this.translate.addLangs(['en', 'fr', 'ar']);
    this.translate.setDefaultLang('en');
    const browserLang = this.translate.getBrowserLang();
    const userLang = browserLang?.match(/en|fr|ar/) ? browserLang : 'en';
    const stored = (localStorage.getItem('preferredLanguage') || '').toLowerCase();
    const normalized = stored.startsWith('ar') ? 'ar' : stored.startsWith('fr') ? 'fr' : stored.startsWith('en') ? 'en' : (userLang.startsWith('ar') ? 'ar' : userLang.startsWith('fr') ? 'fr' : 'en');
    this.applyRtl(normalized);
    this.forceReloadTranslations(normalized);
  }

  ngOnInit(): void {
    this.translateHelper.translationsReady$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ready => {
        this.translationsLoaded = ready;
      });

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.openDropdown = null;
        const url = event.urlAfterRedirects || event.url;
        this.isAuthRoute = url.startsWith('/login') || url.startsWith('/register');
      }
    });

    const initialUrl = this.router.url || '';
    this.isAuthRoute = initialUrl.startsWith('/login') || initialUrl.startsWith('/register');

    this.inheritanceModalService.showModal$.pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.globalInheritanceMessage = data.message;
      this.globalInheritedValues = data.inheritedValues;
      this.globalAssetType = data.assetType;
      this.showGlobalInheritanceModal = true;
    });

    this.inheritanceModalService.hideModal$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.showGlobalInheritanceModal = false;
    });

    // ── Poll unread notification count (only when logged in, skip auth routes) ──
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      startWith(null),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      if (this.authService.isLoggedIn() && !this.isAuthRoute) {
        this.fetchUnreadCount();
      }
    });

    // Poll every 60 seconds while logged in
    interval(this.POLL_INTERVAL_MS).pipe(
      takeUntil(this.destroy$),
      filter(() => this.authService.isLoggedIn() && !this.isAuthRoute)
    ).subscribe(() => this.fetchUnreadCount());
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private fetchUnreadCount(): void {
    this.notificationService.getUnreadCount().pipe(
      catchError(() => of({ unreadCount: 0 }))
    ).subscribe(res => {
      this.notifUnreadCount = res.unreadCount;
    });
  }

  isGroupActive(routes: string[]): boolean {
    return routes.some(r => this.router.url.startsWith('/' + r));
  }

  hoverOpen(id: string): void {
    if (this._closeTimer) { clearTimeout(this._closeTimer); this._closeTimer = null; }
    this.openDropdown = id;
  }

  hoverClose(): void {
    this._closeTimer = setTimeout(() => { this.openDropdown = null; }, 200);
  }

  toggleDropdown(dropdownId: string, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.openDropdown = this.openDropdown === dropdownId ? null : dropdownId;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.openDropdown === null) return;
    const clickedElement = event.target as HTMLElement;
    const isDropdownToggle = clickedElement.closest('.dropdown-toggle') !== null;
    const isInsideMenu = clickedElement.closest('.dropdown-menu') !== null;
    if (!isDropdownToggle && !isInsideMenu) {
      this.openDropdown = null;
    }
  }

  onNavbarMouseLeave(): void {
    setTimeout(() => { this.openDropdown = null; }, 200);
  }

  logout(): void {
    this.authService.logout();
    this.notifUnreadCount = 0;
    this.router.navigate(['/login']);
  }

  reloadTranslations(): void {
    this.translationsLoaded = false;
    this.translationLoadError = false;
    const currentLang = this.translate.currentLang || this.translate.getDefaultLang() || 'en';
    this.translate.use(currentLang).pipe(
      catchError(err => {
        this.translationLoadError = true;
        return of(null);
      })
    ).subscribe(() => {
      this.translationsLoaded = true;
    });
  }

  private applyRtl(lang: string): void {
    if (lang === 'ar') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('lang', lang);
    }
  }

  private forceReloadTranslations(lang: string): void {
    forkJoin([
      this.http.get<any>('./assets/i18n/en.json').pipe(catchError(() => of({}))),
      this.http.get<any>('./assets/i18n/fr.json').pipe(catchError(() => of({}))),
      this.http.get<any>('./assets/i18n/ar.json').pipe(catchError(() => of({})))
    ]).subscribe(([enTranslations, frTranslations, arTranslations]) => {
      this.translate.setTranslation('en', enTranslations, false);
      this.translate.setTranslation('fr', frTranslations, false);
      this.translate.setTranslation('ar', arTranslations, false);
      this.translate.use(lang);
    });
  }

  onGlobalInheritanceAccept(): void {
    this.inheritanceModalService.onAccept();
    this.showGlobalInheritanceModal = false;
  }

  onGlobalInheritanceManual(): void {
    this.inheritanceModalService.onManual();
    this.showGlobalInheritanceModal = false;
  }

  onGlobalInheritanceClose(): void {
    this.inheritanceModalService.onClose();
    this.showGlobalInheritanceModal = false;
  }
}