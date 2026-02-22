import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdVariation {
  headline: string;
  body: string;
  cta: string;
  hashtags: string[];
}

export interface GenerateAdsResponse {
  variations: AdVariation[];
}

@Injectable({ providedIn: 'root' })
export class TextAdService {
  private apiUrl = 'http://127.0.0.1:8000/generate-ads';

  constructor(private http: HttpClient) {}

  generateAds(payload: {
    platform: string;
    objective: string;
    brand: string;
    product: string;
    category: string;
    price: string;
    audience: string;
    vibe: string;
    highlights: string;
    ingredients: string;
  }): Observable<GenerateAdsResponse> {
    return this.http.post<GenerateAdsResponse>(this.apiUrl, payload);
  }
}
