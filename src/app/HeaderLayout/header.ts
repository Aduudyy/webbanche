import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterModule } from '@angular/router';
import { UserService } from '../service/userService/user.service';
import { NgIf } from "@angular/common";
import { Router } from '@angular/router';

@Component({
  selector: 'Header-Layout',
  // standalone: true,
  imports: [RouterLink, RouterModule, NgIf],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class HeaderComponent {
  loginService = inject(UserService)
  router = inject(Router)
  btnLogout(){
    this.loginService.logout()
    this.router.navigate(['/login'])
  }
}
