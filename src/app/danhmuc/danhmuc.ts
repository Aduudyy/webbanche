import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import {  ActivatedRoute, RouterLink, RouterModule } from '@angular/router';
import { isPlatformBrowser, NgIf, NgForOf, AsyncPipe } from "@angular/common";
import { serviceDB } from '../service/serviceDB/serviceDb.service';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';


@Component({
  selector: 'DanhMuc-Layout',
  standalone: true,
  imports: [RouterLink, RouterModule, NgIf, NgForOf, AsyncPipe],
  templateUrl: './danhmuc.html',
  styleUrl: './danhmuc.css'
})
export class DanhMucComponent implements OnInit{
  menus$!: Observable<any[]>;
  router = inject(Router)
  menuService = inject(serviceDB)
  private platformId = inject(PLATFORM_ID)
  ngOnInit() {
    if(isPlatformBrowser(this.platformId) ){
      this.menus$ = this.menuService.getAll('QuanLyMenu')
      console.log("Menu : ",this.menus$)
    }
    
  }

  onCategoryClick(name: string) {
    // Nếu chọn 'Tất cả' thì gửi chuỗi rỗng, ngược lại gửi tên danh mục
    const term = name === 'Trang chủ' ? '' : name;
    
    // Đẩy dữ liệu vào Service - Home sẽ tự động nhận được vì dùng chung Service
    this.menuService.updateSearch(term);
    this.router.navigate(['user/home'])
  }
}


