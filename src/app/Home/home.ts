import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser, NgForOf } from "@angular/common";
import { FormControl, ReactiveFormsModule, Validators, ɵInternalFormsSharedModule, FormsModule } from "@angular/forms";
import { serviceDB } from '../service/serviceDB/serviceDb.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { UserService } from '../service/userService/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'Home-Layout',
  standalone: true,
  imports: [NgForOf, ɵInternalFormsSharedModule, ReactiveFormsModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit{
  public pService = inject(serviceDB); // Để public để HTML truy cập trực tiếp
  private platformId = inject(PLATFORM_ID);
  searchName = new FormControl('');
  uService = inject(UserService)
  slug = signal<any>('')
  router = inject(Router)
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // 1. Tải dữ liệu lần đầu
      this.pService.fetchAll('Product');

      // 2. Lắng nghe ô search và đẩy xuống service xử lý
      this.searchName.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged()
      ).subscribe(val => {
        this.pService.updateSearch(val || '');
      });
    }
  }

  selectCategory(name: string) {
    const term = name === 'Tất cả' ? '' : name;
    this.pService.updateSearch(term);
  }
  btnDatHang(p: any) {
  // 1. Kiểm tra dữ liệu truyền vào từ HTML
  console.log('Dữ liệu sản phẩm nhận được:', p);

    if (!this.uService.isLoggedIn()) {
      // 2. Nếu chưa login, điều hướng sang login
      this.router.navigate(['/login']);
    } else {
      // 3. Lấy slug từ đối tượng p (giống hệt tên trường trong ảnh Database của bạn)
      const slugFromDb = p?.slug; 

      if (slugFromDb) {
        // Điều hướng vào cụm /user/detail với slug tương ứng
        this.router.navigate(['/user/detail', slugFromDb]); 
      } else {
        // Nếu vẫn báo lỗi, hãy kiểm tra lại fetchAll có map đủ dữ liệu không
        console.error('Sản phẩm này không có trường slug:', p);
        this.router.navigate(['/user/home']);
      }
  }
}
  formatPrice(price: number): string {
    return price ? price.toLocaleString('vi-VN') : '0';
  }

}

