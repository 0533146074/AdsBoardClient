import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ad {
  id?: number;
  title: string;
  description: string;
  price: number;
  category?: string;
  authorName?: string;
  phone?: string;
  locationText?: string;
  imageUrl?: string;
  createdAtUtc?: string;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AdsService {

  private apiUrl = 'https://localhost:44303/api/ads';

  constructor(private http: HttpClient) { }

  getAll(): Observable<Ad[]> {
    return this.http.get<Ad[]>(this.apiUrl);
  }

  getById(id: number): Observable<Ad> {
    return this.http.get<Ad>(`${this.apiUrl}/${id}`);
  }

  create(ad: Ad): Observable<Ad> {
    return this.http.post<Ad>(this.apiUrl, ad);
  }

  update(id: number, ad: Ad): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, ad);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  upload(formData: FormData): Observable<Ad> {
    return this.http.post<Ad>(`${this.apiUrl}/upload`, formData);
  }

  uploadUpdate(id: number, formData: FormData): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/upload/${id}`, formData);
  }
}
