import { Component } from '@angular/core';
import { AdsService, Ad } from '../../services/ads.service';
import { CommonModule } from '@angular/common';
import { AdFormComponent } from '../ad-form/ad-form.component';
import { FormsModule } from '@angular/forms';
import { LocationFilterComponent } from '../location-filter/location-filter.component';


@Component({
  selector: 'app-ads-list',
  imports: [FormsModule, CommonModule, AdFormComponent, LocationFilterComponent],
  templateUrl: './ads-list.component.html',
  styleUrl: './ads-list.component.css',
})
export class AdsListComponent {

  searchText = "";
  selectedCategory = "";
  categories: string[] = [];
  ads: Ad[] = [];
  filteredAds: Ad[] = [];
  isDialogOpen = false;
  selectedAd: Ad | null = null;

  constructor(private adsService: AdsService) { }

  ngOnInit(): void {
    this.loadAds();
  }

  loadAds() {
    this.adsService.getAll().subscribe({
      next: (data) => {
        console.log(data)
        this.ads = data;
        this.filteredAds = data;
        this.categories = [
          ...new Set(data.map(x => x.category ?? '').filter(x => x !== ''))
        ];
      },
      error: (err) => console.error('❌ שגיאה בטעינת המודעות:', err)
    });
  }

  applyLocationFilter(event: { lat: number; lng: number; distance: number }) {
    this.filteredAds = this.ads.filter(ad => {
      if (!ad.latitude || !ad.longitude) return false;

      const dist = this.getDistanceKm(
        event.lat,
        event.lng,
        ad.latitude,
        ad.longitude
      );

      return dist <= event.distance;
    });
  }

  getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRad(lat1)) *
      Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRad(value: number): number {
    return value * Math.PI / 180;
  }

  clearLocationFilter() {
    this.filteredAds = this.ads;
  }

  applyFilters() {
    const text = this.searchText.toLowerCase();

    this.filteredAds = this.ads.filter(ad => {
      const matchesText =
        ad.title?.toLowerCase().includes(text) ||
        ad.description?.toLowerCase().includes(text) ||
        ad.category?.toLowerCase().includes(text) ||
        ad.authorName?.toLowerCase().includes(text);

      const matchesCategory =
        !this.selectedCategory || ad.category === this.selectedCategory;

      return matchesText && matchesCategory;
    });
  }

  openCreate() {
    this.selectedAd = null;
    this.isDialogOpen = true;
  }

  openEdit(ad: Ad) {
    this.selectedAd = { ...ad };
    this.isDialogOpen = true;
  }

  closeDialog() {
    this.isDialogOpen = false;
  }

  onSave(data: Ad | FormData) {

    if (data instanceof FormData) {

      if (this.selectedAd?.id) {
        this.adsService.uploadUpdate(this.selectedAd.id, data).subscribe({
          next: () => this.afterSave(),
          error: err => console.error("❌ שגיאת עדכון עם תמונה:", err)
        });
      }
      else {
        this.adsService.upload(data).subscribe({
          next: ad => this.afterSave(ad),
          error: err => console.error("❌ שגיאת יצירה עם תמונה:", err)
        });
      }

      return;
    }

    if (this.selectedAd?.id) {
      this.adsService.update(this.selectedAd.id, data).subscribe({
        next: () => this.afterSave(),
        error: err => console.error("❌ שגיאת עדכון:", err)
      });
    } else {
      this.adsService.create(data).subscribe({
        next: ad => this.afterSave(ad),
        error: err => console.error("❌ שגיאת יצירה:", err)
      });
    }
  }

  private afterSave(res?: any) {
    console.log("✔️ Saved", res);
    this.isDialogOpen = false;
    this.loadAds();
  }

  deleteAd(id: number | undefined) {
    if (!id) return;

    if (!confirm('האם למחוק את המודעה?')) return;

    this.adsService.delete(id).subscribe({
      next: () => this.loadAds(),
      error: err => console.error("❌ שגיאה במחיקה:", err)
    });
  }
}