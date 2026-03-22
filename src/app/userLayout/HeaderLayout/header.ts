import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterModule } from '@angular/router';
import { UserService } from '../../service/userService/user.service';
import { NgIf } from "@angular/common";
import { Router } from '@angular/router';
import { serviceDB } from '../../service/serviceDB/serviceDb.service';

@Component({
  selector: 'UserHeader-Layout',
  standalone: true,
  imports: [RouterLink, RouterModule, NgIf],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class userHeaderComponent implements OnInit{
  loginService = inject(UserService)
  router = inject(Router)
  dbService = inject(serviceDB);
  btnLogout(){
    this.loginService.logout()
    this.router.navigate(['/login'])
  }
  btnProfile(){
    this.router.navigate(['user/profile'])
  }
 

  async ngOnInit() {
    // Lấy dữ liệu lần đầu khi trang web load
    await this.dbService.fetchCart();
  }

  async refreshCart() {
    // Giả sử giỏ hàng của bạn nằm trong bảng 'Cart' trên Firebase
    await this.dbService.fetchAll('Cart');
    const data = this.dbService.getAllLocal();
    this.dbService.updateCartSignal(data);
  }
}
