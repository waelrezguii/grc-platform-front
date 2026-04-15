import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, forkJoin, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError, tap, timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TranslateHelperService {
  private enTranslations: any = null;
  private frTranslations: any = null;
  private arTranslations: any = null;
  private translationsLoaded = false;
  
  // Track translation loading status with a BehaviorSubject
  private translationStatus = new BehaviorSubject<boolean>(false);
  
  // Public observable for others to monitor translation status
  public translationsReady$ = this.translationStatus.asObservable();

  // Hardcoded translation maps for fallback
  private confidentialityLevels: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      LEVEL_1: 'Public',
      LEVEL_2: 'Limited',
      LEVEL_3: 'Confidential',
      LEVEL_4: 'Secret',
      LEVEL_5: 'Top Secret'
    },
    fr: {
      LEVEL_1: 'Public',
      LEVEL_2: 'Limité',
      LEVEL_3: 'Confidentiel',
      LEVEL_4: 'Secret',
      LEVEL_5: 'Top Secret'
    },
    ar: {
      LEVEL_1: 'عام',
      LEVEL_2: 'داخلي',
      LEVEL_3: 'خاص',
      LEVEL_4: 'سري',
      LEVEL_5: 'سري للغاية'
    }
  };

  private integrityLevels: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      LEVEL_1: 'Negligible',
      LEVEL_2: 'Low',
      LEVEL_3: 'Medium',
      LEVEL_4: 'High',
      LEVEL_5: 'Critical'
    },
    fr: {
      LEVEL_1: 'Négligeable',
      LEVEL_2: 'Faible',
      LEVEL_3: 'Moyen',
      LEVEL_4: 'Élevé',
      LEVEL_5: 'Critique'
    },
    ar: {
      LEVEL_1: 'هزيل',
      LEVEL_2: 'منخفض',
      LEVEL_3: 'متوسط',
      LEVEL_4: 'مرتفع',
      LEVEL_5: 'حرج'
    }
  };

  private availabilityLevels: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      LEVEL_1: 'Negligible',
      LEVEL_2: 'Low',
      LEVEL_3: 'Medium',
      LEVEL_4: 'High',
      LEVEL_5: 'Critical'
    },
    fr: {
      LEVEL_1: 'Négligeable',
      LEVEL_2: 'Faible',
      LEVEL_3: 'Moyen',
      LEVEL_4: 'Élevé',
      LEVEL_5: 'Critique'
    },
    ar: {
      LEVEL_1: 'هزيل',
      LEVEL_2: 'منخفض',
      LEVEL_3: 'متوسط',
      LEVEL_4: 'مرتفع',
      LEVEL_5: 'حرج'
    }
  };

  private confidentialityDescriptions: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      DESC_1: 'Public information',
      DESC_2: 'Limited internal use',
      DESC_3: 'Confidential data',
      DESC_4: 'Secret information',
      DESC_5: 'Top secret data'
    },
    fr: {
      DESC_1: 'Information publique',
      DESC_2: 'Usage interne limité',
      DESC_3: 'Données confidentielles',
      DESC_4: 'Information secrète',
      DESC_5: 'Données top secrètes'
    }
  };

  private integrityDescriptions: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      DESC_1: 'No impact if altered',
      DESC_2: 'Minor impact if altered',
      DESC_3: 'Moderate impact if altered',
      DESC_4: 'Serious impact if altered',
      DESC_5: 'Critical impact if altered'
    },
    fr: {
      DESC_1: 'Aucun impact si modifié',
      DESC_2: 'Impact mineur si modifié',
      DESC_3: 'Impact modéré si modifié',
      DESC_4: 'Impact sérieux si modifié',
      DESC_5: 'Impact critique si modifié'
    }
  };

  private availabilityDescriptions: {
    [lang: string]: {
      [key: string]: string;
    }
  } = {
    en: {
      DESC_1: 'Not time-sensitive',
      DESC_2: 'Low time sensitivity',
      DESC_3: 'Medium time sensitivity',
      DESC_4: 'High time sensitivity',
      DESC_5: 'Critical time sensitivity'
    },
    fr: {
      DESC_1: 'Pas sensible au temps',
      DESC_2: 'Sensibilité temporelle faible',
      DESC_3: 'Sensibilité temporelle moyenne',
      DESC_4: 'Sensibilité temporelle élevée',
      DESC_5: 'Sensibilité temporelle critique'
    }
  };

  constructor(
    private translate: TranslateService,
    private http: HttpClient
  ) {
    console.log('TranslateHelperService initialized');
    
    // Load translations only once
    this.loadTranslationFiles()
      .then(() => {
        console.log('Translation files successfully preloaded in helper service');
        this.translationsLoaded = true;
        this.translationStatus.next(true);
        
        // Manually notify the translate service to refresh translations
        this.refreshTranslations();
      })
      .catch(err => {
        console.error('Error preloading translation files:', err);
        // Even on error, notify app to continue (will use fallbacks)
        this.translationStatus.next(true);
      });
    
    // Subscribe to language changes (but don't reload files each time)
    this.translate.onLangChange.subscribe(event => {
      console.log(`Language changed to: ${event.lang} in helper service`);
      this.refreshTranslations();
    });
  }

  /**
   * Checks if translations are ready
   */
  get isTranslationsReady(): boolean {
    return this.translationsLoaded;
  }

  /**
   * Load translation files and return a promise that resolves when complete
   */
  private loadTranslationFiles(): Promise<void> {
    console.log('Loading translation files directly in helper service');
    
    // Prevent excessive reloading
    if (this.translationsLoaded && this.enTranslations && this.frTranslations) {
      console.log('Translations already loaded, skipping reload');
      return Promise.resolve();
    }

    const enRequest = this.http.get('./assets/i18n/en.json').pipe(
      timeout(5000),
      tap(data => {
        this.enTranslations = data;
        this.translate.setTranslation('en', data, false);
      }),
      catchError(err => {
        console.error('Failed to load EN translations:', err);
        return of(null);
      })
    );

    const frRequest = this.http.get('./assets/i18n/fr.json').pipe(
      timeout(5000),
      tap(data => {
        this.frTranslations = data;
        this.translate.setTranslation('fr', data, false);
      }),
      catchError(err => {
        console.error('Failed to load FR translations:', err);
        return of(null);
      })
    );

    const arRequest = this.http.get('./assets/i18n/ar.json').pipe(
      timeout(5000),
      tap(data => {
        this.arTranslations = data;
        this.translate.setTranslation('ar', data, false);
      }),
      catchError(err => {
        console.error('Failed to load AR translations:', err);
        return of(null);
      })
    );

    return new Promise<void>((resolve, reject) => {
      forkJoin([enRequest, frRequest, arRequest]).subscribe({
        next: ([enData, frData]) => {
          if (enData || frData) {
            resolve();
          } else {
            reject(new Error('Failed to load any translation files'));
          }
        },
        error: (err) => {
          console.error('Error loading translation files:', err);
          reject(err);
        }
      });
    });
  }
  
  /**
   * Manually refresh translations from the translation service
   * This is much lighter weight than reloading files
   */
  private refreshTranslations(): void {
    const currentLang = this.getCurrentLang();
    
    // After refreshing translations, ensure critical keys are available
    this.ensureCriticalTranslationsLoaded();
  }
  
  /**
   * Ensures critical translation keys are available
   * This is a workaround for issues where some keys might not be loaded properly
   */
  private ensureCriticalTranslationsLoaded(): void {
    const currentLang = this.getCurrentLang();
    
    // Define critical translation sections that must be available
    const criticalSections = [
      'RISK_EVALUATION',
      'RISKS',
      'COMMON',
      'TREATMENT'
    ];
    
    // Check if translations exist for these sections
    criticalSections.forEach(section => {
      const translation = this.translate.instant(`${section}.TITLE`);
      
      // If the translation is the same as the key, it's not loaded properly
      if (translation === `${section}.TITLE`) {
        console.warn(`Critical translation section ${section} not loaded properly, applying fallback`);
        
        // Apply fallback translations for this section
        this.applyFallbackTranslationsForSection(section, currentLang);
      }
    });
  }
  
  /**
   * Apply fallback translations for a specific section
   */
  private applyFallbackTranslationsForSection(section: string, lang: string): void {
    // Fallback translations for critical sections
    const fallbacks: {[key: string]: {[lang: string]: {[key: string]: string}}} = {
      'RISK_EVALUATION': {
        'en': {
          'TITLE': 'Risk Evaluation',
          'DESCRIPTION': 'Evaluate and update risk impact, likelihood, and status',
          'RISKS_LIST': 'Risks for Evaluation'
        },
        'fr': {
          'TITLE': 'Évaluation des Risques',
          'DESCRIPTION': 'Évaluer et mettre à jour l\'impact, la probabilité et le statut des risques',
          'RISKS_LIST': 'Risques à Évaluer'
        },
        'ar': {
          'TITLE': 'تقييم المخاطر',
          'DESCRIPTION': 'تقييم وتحديث تأثير المخاطر واحتماليتها وحالتها',
          'RISKS_LIST': 'المخاطر للتقييم'
        }
      },
      'RISKS': {
        'en': {
          'NAME': 'Name',
          'SEVERITY': 'Severity',
          'FREQUENCY': 'Frequency',
          'LEVEL': 'Risk Level',
          'STATUS': 'Status',
          'ASSETS': 'Assets'
        },
        'fr': {
          'NAME': 'Nom',
          'SEVERITY': 'Sévérité',
          'FREQUENCY': 'Fréquence',
          'LEVEL': 'Niveau de Risque',
          'STATUS': 'Statut',
          'ASSETS': 'Actifs'
        },
        'ar': {
          'NAME': 'الاسم',
          'SEVERITY': 'الخطورة',
          'FREQUENCY': 'التكرار',
          'LEVEL': 'مستوى المخاطر',
          'STATUS': 'الحالة',
          'ASSETS': 'الأصول'
        }
      },
      'COMMON': {
        'en': {
          'ACTIONS': 'Actions',
          'BACK': 'Back',
          'REFRESH': 'Refresh',
          'LOADING': 'Loading',
          'SEARCH': 'Search',
          'NO_RESULTS': 'No results found'
        },
        'fr': {
          'ACTIONS': 'Actions',
          'BACK': 'Retour',
          'REFRESH': 'Actualiser',
          'LOADING': 'Chargement',
          'SEARCH': 'Rechercher',
          'NO_RESULTS': 'Aucun résultat trouvé'
        },
        'ar': {
          'ACTIONS': 'الإجراءات',
          'BACK': 'رجوع',
          'REFRESH': 'تحديث',
          'LOADING': 'جاري التحميل',
          'SEARCH': 'بحث',
          'NO_RESULTS': 'لا توجد نتائج'
        }
      }
    };
    
    // If we have fallbacks for this section and language
    if (fallbacks[section] && fallbacks[section][lang]) {
      // Create a translation object with the section as the root
      const translationObj: {[key: string]: any} = {};
      translationObj[section] = fallbacks[section][lang];
      
      // Add these translations to the service
      this.translate.setTranslation(lang, translationObj, true);
      console.log(`Applied fallback translations for ${section} in ${lang}`);
    }
  }

  getCurrentLang(): string {
    const lang = this.translate.currentLang || this.translate.getDefaultLang() || 'en';
    return lang;
  }

  /**
   * Get a translated value for a confidentiality level with better error handling
   */
  getConfidentialityLabel(level: number): string {
    if (level === undefined || level === null) return 'N/A';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.CONFIDENTIALITY.LEVEL_${level}`;
    
    try {
      // First try the translation service
      let translation = this.translate.instant(key);
      
      // If translation key is returned (meaning it wasn't found), use hardcoded fallback
      if (translation === key) {
        // Use fallback without console spam
        translation = this.confidentialityLevels[currentLang]?.[`LEVEL_${level}`] || 
                      this.confidentialityLevels['en'][`LEVEL_${level}`];
      }
      
      return translation;
    } catch (err) {
      // Last-ditch fallback if translate service fails
      return this.confidentialityLevels['en'][`LEVEL_${level}`] || `Level ${level}`;
    }
  }

  /**
   * Get a translated value for an integrity level with better error handling
   */
  getIntegrityLabel(level: number): string {
    if (level === undefined || level === null) return 'N/A';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.INTEGRITY.LEVEL_${level}`;
    
    try {
      // First try the translation service
      let translation = this.translate.instant(key);
      
      // If translation key is returned, use hardcoded fallback
      if (translation === key) {
        translation = this.integrityLevels[currentLang]?.[`LEVEL_${level}`] || 
                      this.integrityLevels['en'][`LEVEL_${level}`];
      }
      
      return translation;
    } catch (err) {
      // Last-ditch fallback if translate service fails
      return this.integrityLevels['en'][`LEVEL_${level}`] || `Level ${level}`;
    }
  }

  /**
   * Get a translated value for an availability level with better error handling
   */
  getAvailabilityLabel(level: number): string {
    if (level === undefined || level === null) return 'N/A';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.AVAILABILITY.LEVEL_${level}`;
    
    try {
      // First try the translation service
      let translation = this.translate.instant(key);
      
      // If translation key is returned, use hardcoded fallback
      if (translation === key) {
        translation = this.availabilityLevels[currentLang]?.[`LEVEL_${level}`] || 
                      this.availabilityLevels['en'][`LEVEL_${level}`];
      }
      
      return translation;
    } catch (err) {
      // Last-ditch fallback if translate service fails
      return this.availabilityLevels['en'][`LEVEL_${level}`] || `Level ${level}`;
    }
  }
  
  /**
   * Get a translated description for a confidentiality level
   * @param level The confidentiality level (1-5)
   * @returns The translated description for the confidentiality level
   */
  getConfidentialityDescription(level: number): string {
    if (!level) return '';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.CONFIDENTIALITY.DESC_${level}`;
    
    // First try the translation service
    let translation = this.translate.instant(key);
    
    // If translation key is returned, use hardcoded fallback
    if (translation === key) {
      console.warn(`Translation not found for ${key}, using fallback`);
      translation = this.confidentialityDescriptions[currentLang]?.[`DESC_${level}`] || 
                    this.confidentialityDescriptions['en'][`DESC_${level}`];
    }
    
    return translation;
  }
  
  /**
   * Get a translated description for an integrity level
   * @param level The integrity level (1-5)
   * @returns The translated description for the integrity level
   */
  getIntegrityDescription(level: number): string {
    if (!level) return '';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.INTEGRITY.DESC_${level}`;
    
    // First try the translation service
    let translation = this.translate.instant(key);
    
    // If translation key is returned, use hardcoded fallback
    if (translation === key) {
      console.warn(`Translation not found for ${key}, using fallback`);
      translation = this.integrityDescriptions[currentLang]?.[`DESC_${level}`] || 
                    this.integrityDescriptions['en'][`DESC_${level}`];
    }
    
    return translation;
  }
  
  /**
   * Get a translated description for an availability level
   * @param level The availability level (1-5)
   * @returns The translated description for the availability level
   */
  getAvailabilityDescription(level: number): string {
    if (!level) return '';
    
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const currentLang = this.getCurrentLang();
    const key = `ASSETS.AVAILABILITY.DESC_${level}`;
    
    // First try the translation service
    let translation = this.translate.instant(key);
    
    // If translation key is returned, use hardcoded fallback
    if (translation === key) {
      console.warn(`Translation not found for ${key}, using fallback`);
      translation = this.availabilityDescriptions[currentLang]?.[`DESC_${level}`] || 
                    this.availabilityDescriptions['en'][`DESC_${level}`];
    }
    
    return translation;
  }

  /**
   * Helper to get a translation value directly from our cached JSON files
   */
  private getDirectTranslation(key: string): string {
    // Determine which translation file to use
    const lang = this.translate.currentLang;
    const translations = lang === 'fr' ? this.frTranslations : lang === 'ar' ? this.arTranslations : this.enTranslations;
    
    if (!translations) {
      return '';
    }
    
    // Parse the nested keys (e.g. "ASSETS.CONFIDENTIALITY.LEVEL_1")
    const keys = key.split('.');
    let value = translations;
    
    for (const k of keys) {
      if (value && value[k] !== undefined) {
        value = value[k];
      } else {
        return '';
      }
    }
    
    return typeof value === 'string' ? value : '';
  }

  /**
   * Debug method to log all available translations
   */
  debugTranslations(): void {
    console.log('--------- TRANSLATION DEBUG ---------');
    console.log('Current language:', this.getCurrentLang());
    console.log('TranslateService state:', {
      current: this.translate.currentLang,
      default: this.translate.getDefaultLang(),
      langs: this.translate.getLangs()
    });
    
    // Check if translations are loaded in TranslateService
    const hasEnTranslations = this.translate.translations && this.translate.translations['en'];
    const hasFrTranslations = this.translate.translations && this.translate.translations['fr'];
    console.log('Has EN translations in service:', !!hasEnTranslations);
    console.log('Has FR translations in service:', !!hasFrTranslations);
    
    // Log a sample of each translation category
    console.log('Confidentiality Level 3:', this.getConfidentialityLabel(3));
    console.log('Confidentiality Description 3:', this.getConfidentialityDescription(3));
    console.log('Integrity Level 3:', this.getIntegrityLabel(3));
    console.log('Integrity Description 3:', this.getIntegrityDescription(3));
    console.log('Availability Level 3:', this.getAvailabilityLabel(3));
    console.log('Availability Description 3:', this.getAvailabilityDescription(3));
    
    // Test some general translations
    console.log('TITLE:', this.translate.instant('TITLE'));
    console.log('ASSETS.TITLE:', this.translate.instant('ASSETS.TITLE'));
    console.log('ASSETS.FORM.NAME:', this.translate.instant('ASSETS.FORM.NAME'));
    
    console.log('----------------------------------');
  }

  // Improved helper methods to get the correct translations - handle numeric indices correctly
  
  getConfidentialityLevelLabel(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `LEVEL_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.CONFIDENTIALITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.confidentialityLevels[lang] && this.confidentialityLevels[lang][key]) {
      return this.confidentialityLevels[lang][key];
    }
    
    // Last fallback to English
    return this.confidentialityLevels['en'][key] || `Confidentiality Level ${level}`;
  }

  getIntegrityLevelLabel(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `LEVEL_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.INTEGRITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.integrityLevels[lang] && this.integrityLevels[lang][key]) {
      return this.integrityLevels[lang][key];
    }
    
    // Last fallback to English
    return this.integrityLevels['en'][key] || `Integrity Level ${level}`;
  }

  getAvailabilityLevelLabel(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `LEVEL_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.AVAILABILITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.availabilityLevels[lang] && this.availabilityLevels[lang][key]) {
      return this.availabilityLevels[lang][key];
    }
    
    // Last fallback to English
    return this.availabilityLevels['en'][key] || `Availability Level ${level}`;
  }

  getConfidentialityLevelDesc(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `DESC_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.CONFIDENTIALITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.confidentialityDescriptions[lang] && this.confidentialityDescriptions[lang][key]) {
      return this.confidentialityDescriptions[lang][key];
    }
    
    // Last fallback to English
    return this.confidentialityDescriptions['en'][key] || `Description for confidentiality level ${level}`;
  }

  getIntegrityLevelDesc(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `DESC_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.INTEGRITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.integrityDescriptions[lang] && this.integrityDescriptions[lang][key]) {
      return this.integrityDescriptions[lang][key];
    }
    
    // Last fallback to English
    return this.integrityDescriptions['en'][key] || `Description for integrity level ${level}`;
  }

  getAvailabilityLevelDesc(level: number): string {
    // Ensure level is between 1-5
    level = Math.max(1, Math.min(5, Math.round(level)));
    
    const lang = this.getCurrentLang();
    const key = `DESC_${level}`;
    
    // Try to get translation from service first
    const translationKey = `ASSETS.AVAILABILITY.${key}`;
    const translation = this.translate.instant(translationKey);
    
    if (translation !== translationKey) {
      return translation;
    }
    
    // Fallback to hardcoded translations
    if (this.availabilityDescriptions[lang] && this.availabilityDescriptions[lang][key]) {
      return this.availabilityDescriptions[lang][key];
    }
    
    // Last fallback to English
    return this.availabilityDescriptions['en'][key] || `Description for availability level ${level}`;
  }
} 