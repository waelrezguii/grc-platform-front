import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TranslateHelperService } from '../../core/services/translate-helper.service';

@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.scss']
})
export class LanguageSwitcherComponent implements OnInit {
  currentLang: string = '';
  @Output() languageChanged = new EventEmitter<string>();

  constructor(
    private translateService: TranslateService,
    public translateHelper: TranslateHelperService
  ) {
    this.currentLang = translateService.currentLang || translateService.getDefaultLang() || 'en';
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.translateHelper.debugTranslations();
    }, 2000);
  }

  switchLanguage(lang: string): void {
    const normalized = lang.toLowerCase().startsWith('fr') ? 'fr' : lang.toLowerCase().startsWith('en') ? 'en' : 'en';

    // Preload target language to avoid raw keys, then switch
    this.translateService.getTranslation(normalized).subscribe({
      next: () => {
        this.translateService.use(normalized);
        this.currentLang = normalized;
        localStorage.setItem('preferredLanguage', normalized);
        this.languageChanged.emit(normalized);
      }
    });
  }
} 