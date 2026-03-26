import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-inheritance-modal',
  templateUrl: './inheritance-modal.component.html',
  styleUrls: ['./inheritance-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InheritanceModalComponent {
  private _isVisible = false;
  
  @Input() 
  set isVisible(value: boolean) {
    if (this._isVisible !== value) {
      console.log('Modal visibility changed to:', value);
      this._isVisible = value;
      // Manually trigger change detection
      this.cdr.markForCheck();
    }
  }
  get isVisible(): boolean {
    return this._isVisible;
  }
  
  @Input() message = '';
  @Input() inheritedValues: { confidentiality?: number, integrity?: number, availability?: number } = {};
  @Input() assetType = '';
  
  @Output() accept = new EventEmitter<void>();
  @Output() manual = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  constructor(
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  onAccept(): void {
    console.log('Modal accept clicked');
    this.accept.emit();
    this.closeModal();
  }

  onManual(): void {
    console.log('Modal manual clicked');
    this.manual.emit();
    this.closeModal();
  }

  onClose(): void {
    console.log('Modal close clicked');
    this.close.emit();
    this.closeModal();
  }

  private closeModal(): void {
    console.log('Closing modal');
    // Ensure the modal is properly closed
    if (this._isVisible) {
      this._isVisible = false;
      // Manually trigger change detection
      this.cdr.markForCheck();
    }
    // Emit close event to notify parent component
    this.close.emit();
  }

  getConfidentialityLabel(): string {
    return this.translate.instant('ASSETS.FORM.CONFIDENTIALITY');
  }

  getIntegrityLabel(): string {
    return this.translate.instant('ASSETS.FORM.INTEGRITY');
  }

  getAvailabilityLabel(): string {
    return this.translate.instant('ASSETS.FORM.AVAILABILITY');
  }

  getAcceptButtonText(): string {
    return this.translate.instant('ASSETS.FORM.ACCEPT');
  }

  getManualButtonText(): string {
    return this.translate.instant('ASSETS.FORM.ENTER_MANUALLY');
  }

  getCancelButtonText(): string {
    return this.translate.instant('ASSETS.FORM.CANCEL');
  }
}