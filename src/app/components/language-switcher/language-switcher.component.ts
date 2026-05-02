import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHelperService } from '../../core/services/translate-helper.service';
import { AuthService } from '../../core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.scss']
})
export class LanguageSwitcherComponent implements OnInit {
  currentLang: string = '';
  @Output() languageChanged = new EventEmitter<string>();

  private readonly API_URL = environment.apiUrl;

  constructor(
    private translateService: TranslateService,
    public translateHelper: TranslateHelperService,
    private authService: AuthService,
    private http: HttpClient
  ) {
    this.currentLang = translateService.currentLang || translateService.getDefaultLang() || 'en';
  }

  ngOnInit(): void {}

  switchLanguage(lang: string): void {
    const normalized = this.normalizeLang(lang);

    this.translateService.getTranslation(normalized).subscribe({
      next: () => {
        this.translateService.use(normalized);
        this.currentLang = normalized;
        localStorage.setItem('preferredLanguage', normalized);
        this.applyRtl(normalized);
        this.languageChanged.emit(normalized);
        this.patchUserLanguage(normalized);
      }
    });
  }

  private normalizeLang(lang: string): string {
    const l = lang.toLowerCase();
    if (l.startsWith('fr')) return 'fr';
    if (l.startsWith('ar')) return 'ar';
    return 'en';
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

  private patchUserLanguage(lang: string): void {
    const user = this.authService.getCurrentUser();
    if (!user?.email) return;

    const backendLang = lang.toUpperCase(); // 'EN' | 'FR' | 'AR'
    this.http.patch(`${this.API_URL}/api/users/`, { email: user.email, language: backendLang })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }
}
