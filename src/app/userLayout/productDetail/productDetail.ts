import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, ɵInternalFormsSharedModule } from "@angular/forms";
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Message } from 'primeng/message'; // Đảm bảo import đúng cho standalone

@Component({
  selector: 'User-Details',
  standalone: true,
  imports: [
    ɵInternalFormsSharedModule,
    ReactiveFormsModule, 
    RouterModule, 
    FormsModule,
    ToastModule, 
    Message
  ],
  providers: [MessageService], // Cần MessageService để chạy p-toast
  templateUrl: './productDetail.html',
  styleUrl: './productDetail.css'
})
export class productDetailComponent implements OnInit {
  private dbService = inject(serviceDB);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);

  product = signal<any>(null);
  quantity = signal<number>(1);

  // Tính tiền trực tiếp
  totalPriceDisplay = computed(() => {
    const p = this.product();
    const q = this.quantity();
    if (!p || !p.price) return '0';
    return (Number(p.price) * q).toLocaleString('vi-VN');
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      const found = this.dbService.getProductBySlugLocal(slug);
      if (found) {
        this.product.set(found);
      } else {
        this.dbService.getSlug(slug).then(data => {
          if (data) this.product.set(data);
        });
      }
    }
  }

  // 1. Hàm THÊM VÀO GIỎ HÀNG (Ở lại trang)
  async addToCart() {
    const p = this.product();
    const q = this.quantity();

    if (p) {
      // Chuẩn bị object để lưu vào giỏ hàng
      const cartItem = {
        name: p.name,
        price: p.price,
        images: p.images,
        quantity: q,
        productId: p.id,
        total: p.price * q,
        createdAt: new Date()
      };

      try {
        // Lưu lên Firebase
        await this.dbService.add('Cart', cartItem);
        
        // Cập nhật Signal dùng chung để Header nhảy số ngay lập tức
        await this.dbService.fetchCart(); 

        // Hiển thị thông báo thành công
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Thành công', 
          detail: `Đã thêm ${q} ${p.name} vào giỏ hàng!`,
          life: 2000 
        });
        
        return true; // Trả về true để hàm btnShopping biết đã xong
      } catch (error) {
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Lỗi', 
          detail: 'Không thể thêm vào giỏ hàng' 
        });
        return false;
      }
    }
    return false;
  }

  // 2. Hàm MUA NGAY (Thêm xong chuyển trang)
 btnShopping() {
    const p = this.product();
    const q = this.quantity();

    if (p) {
      // Tạo object sản phẩm chuẩn định dạng checkout
      const checkoutItem = {
        id: p.id,
        name: p.name,
        price: p.price,
        images: p.images,
        quantity: q,
        selected: true // Đánh dấu là được chọn để thanh toán
      };

      // Lưu vào localStorage dưới dạng mảng (vì trang checkout thường nhận một danh sách)
      localStorage.setItem('checkout_items', JSON.stringify([checkoutItem]));
      
      // Lưu tổng tiền
      const total = p.price * q;
      localStorage.setItem('checkout_total', total.toString());

      // Chuyển hướng thẳng tới trang checkout
      this.router.navigate(['user/checkout']);
    }
  }

  // --- Các hàm hỗ trợ ---
  quantityReduce() {
    if (this.quantity() > 1) this.quantity.update(n => n - 1);
  }

  quantityIncrease() {
    this.quantity.update(n => n + 1);
  }

  formatPrice(price: number): string {
    return price ? price.toLocaleString('vi-VN') : '0';
  }
}