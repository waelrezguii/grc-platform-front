import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class LangInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const lang = localStorage.getItem('preferredLanguage') || 'en';
    const cloned = req.clone({
      setHeaders: { 'Accept-Language': lang.toUpperCase() }
    });
    return next.handle(cloned);
  }
}
