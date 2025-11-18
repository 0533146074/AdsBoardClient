import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdsListComponent } from './components/ads-list/ads-list.component';
import { AdFormComponent } from "./components/ad-form/ad-form.component";

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, AdsListComponent],
    templateUrl: './app.html',
    styleUrl: './app.css',
})

export class App { }

