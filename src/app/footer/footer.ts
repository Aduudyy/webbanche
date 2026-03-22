import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterModule } from '@angular/router';
import { UserService } from '../service/userService/user.service';
import { NgIf } from "@angular/common";
import { Router } from '@angular/router';

@Component({
  selector: 'Footer-Layout',
  standalone: true,
  imports: [RouterLink, RouterModule, NgIf],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class FooterComponent {
  loginService = inject(UserService)
  router = inject(Router)
  btnLogout(){
    this.loginService.logout()
    this.router.navigate(['/login'])
  }
}
