import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from "../admin-sidebar/admin-sidebar";

@Component({
  selector: 'app-MainLayout',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent],
  templateUrl: './mainLayout.html',
  styleUrl: './mainLayout.css'
})
export class adminMainLayoutComponent {
  
}
