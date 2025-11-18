import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-location-filter',
  imports: [FormsModule, CommonModule],
  templateUrl: './location-filter.component.html',
  styleUrl: './location-filter.component.css',
})
export class LocationFilterComponent implements OnInit {

  lat: number | null = null;
  lng: number | null = null;
  address: string | null = null;

  showAddress = false; 

  distance = 10;

  @Output() filterRequested = new EventEmitter<{ lat: number, lng: number, distance: number }>();
  @Output() clearRequested = new EventEmitter<void>();

  ngOnInit() {
    this.detectLocation(); 
  }

  private async fetchAddress(lat: number, lng: number): Promise<string | null> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const response = await fetch(url);
      const data = await response.json();
      return data.display_name || null;
    } catch {
      return null;
    }
  }

  detectLocation() {
    if (!navigator.geolocation) {
      console.warn("הדפדפן לא תומך במיקום");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async pos => {
        this.lat = pos.coords.latitude;
        this.lng = pos.coords.longitude;
        this.address = await this.fetchAddress(this.lat, this.lng);
      },
      () => console.warn("לא ניתן לקבל מיקום"),
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }

  async showOrRefreshLocation() {
    this.detectLocation();
    this.showAddress = true;
  }


  apply() {
    if (this.lat === null || this.lng === null) return;

    this.filterRequested.emit({
      lat: this.lat,
      lng: this.lng,
      distance: this.distance
    });
  }

  clear() {
    this.distance = 10;
    this.clearRequested.emit();
  }
}