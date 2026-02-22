// ad.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdService {
  private apiUrl = 'https://cruisingly-hypophosphoric-janell.ngrok-free.dev/generate-ad';  // New from Colab

  constructor(private http: HttpClient) {}

  generateAd(formData: FormData): Observable<Blob> {
    return this.http.post(this.apiUrl, formData, { responseType: 'blob' });
  }
}
