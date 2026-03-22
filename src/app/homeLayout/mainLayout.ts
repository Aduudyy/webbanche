import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from "../HeaderLayout/header";

@Component({
  selector: 'app-MainLayout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './mainLayout.html',
  styleUrl: './mainLayout.css'
})
export class homeLayoutComponent {
  
}
