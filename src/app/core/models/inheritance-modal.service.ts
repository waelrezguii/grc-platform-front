import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InheritanceModalService {
  private showModalSource = new Subject<{
    message: string;
    inheritedValues: { confidentiality?: number, integrity?: number, availability?: number };
    assetType: string;
  }>();
  
  private hideModalSource = new Subject<void>();
  
  private acceptSource = new Subject<void>();
  private manualSource = new Subject<void>();
  private closeSource = new Subject<void>();

  showModal$ = this.showModalSource.asObservable();
  hideModal$ = this.hideModalSource.asObservable();
  
  accept$ = this.acceptSource.asObservable();
  manual$ = this.manualSource.asObservable();
  close$ = this.closeSource.asObservable();

  showModal(message: string, inheritedValues: { confidentiality?: number, integrity?: number, availability?: number }, assetType: string): void {
    this.showModalSource.next({ message, inheritedValues, assetType });
  }

  hideModal(): void {
    this.hideModalSource.next();
  }
  
  onAccept(): void {
    this.acceptSource.next();
  }
  
  onManual(): void {
    this.manualSource.next();
  }
  
  onClose(): void {
    this.closeSource.next();
  }
}