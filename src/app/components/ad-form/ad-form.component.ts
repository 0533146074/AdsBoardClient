import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Ad } from '../../services/ads.service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-ad-form',
  standalone: true,
  templateUrl: './ad-form.component.html',
  styleUrls: ['./ad-form.component.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class AdFormComponent implements OnInit {

  @Input() ad: Ad | null = null;
  @Output() save = new EventEmitter<FormData | Ad>();
  @Output() close = new EventEmitter<void>();

  adForm!: FormGroup;
  imagePreview: string | null = null;
  selectedFile: File | null = null;

  constructor(private fb: FormBuilder) {
    this.buildForm();
  }

  ngOnInit() {
    if (this.ad) {
      this.adForm.patchValue(this.ad);
      if (this.ad.imageUrl) {
        this.imagePreview = 'https://localhost:44303' + this.ad.imageUrl;
      }
    }
  }

  private buildForm() {
    this.adForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      price: [null, Validators.required],
      category: [''],
      authorName: ['', Validators.required],
      phone: ['', Validators.required],
      locationText: [''],
      imageUrl: [''],  
      latitude: [null],
      longitude: [null],
      address: ['']
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];

    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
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

  async useCurrentLocation() {
    if (!navigator.geolocation) {
      alert("הדפדפן לא תומך במיקום");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        this.adForm.patchValue({ latitude: lat, longitude: lng });

        const address = await this.fetchAddress(lat, lng);
        if (address) {
          this.adForm.patchValue({ address });
        }
      },
      () => alert("לא ניתן לקבל מיקום")
    );
  }

  submit() {
    if (this.adForm.invalid) return;

    const ad: any = this.adForm.value;

    if (this.ad?.id) {
      ad.id = this.ad.id;
    }

    if (!this.selectedFile) {
      this.save.emit(ad);
      return;
    }

    const formData = new FormData();
    formData.append("data", JSON.stringify(ad));
    formData.append("file", this.selectedFile);

    this.save.emit(formData);
  }

  onCancel() {
    this.close.emit();
  }
}