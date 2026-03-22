import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { productService } from '../../service/productService/product.service';
import { FormsModule, ReactiveFormsModule, ɵInternalFormsSharedModule } from "@angular/forms";
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { shopingService } from '../../service/shopping_cart/shoppingService.service';
import { isPlatformBrowser, NgForOf } from "@angular/common";
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { collection, collectionData, doc, Firestore, updateDoc } from '@angular/fire/firestore';



@Component({
  selector: 'User-ShoppingCart',
  standalone: true,
  imports: [ɵInternalFormsSharedModule, ReactiveFormsModule, RouterModule, FormsModule, NgForOf],
  templateUrl: './shoppingCart.html',
  styleUrl: './shoppingCart.css'
})
export class ShoppingCartComponent implements OnInit{
  dbService = inject(serviceDB);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router)
  
  // Biến Signal lưu danh sách sản phẩm tại Frontend
  cartList = signal<any[]>([]);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.dbService.getAll('Cart').subscribe(data => {
        // Gán quantity = 1 cho từng món khi mới load trang
        const initialList = data.map(item => ({ ...item, quantity: 1,selected: false }));
        this.cartList.set(initialList);
      });
    }
  }

  // Tăng số lượng cho duy nhất sản phẩm được chọn
  quantityIncrease(item: any) {
    this.cartList.update(list => 
      list.map(p => p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p)
    );
  }
  total(){
    
  }

  // Giảm số lượng cho duy nhất sản phẩm được chọn
  quantityReduce(item: any) {
    this.cartList.update(list => 
      list.map(p => {
        if (p.id === item.id && p.quantity > 1) {
          return { ...p, quantity: p.quantity - 1 };
        }
        return p;
      })
    );
  }

  formatPrice(price: number): string {
    return price ? price.toLocaleString('vi-VN') : '0';
  }
  async removeItem(id: string) {
  if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
    try {
      // 1. Xóa trên Firebase
      await this.dbService.delete('Cart', id);
      
      // 2. Cập nhật mảng local của trang Giỏ hàng
      this.cartList.update(list => list.filter(p => p.id !== id));

      // 3. QUAN TRỌNG: Cập nhật Signal dùng chung để Header nhảy số
      await this.dbService.fetchCart(); 

      console.log('Xóa thành công và cập nhật Header');
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
    }
  }
}
  toggleSelect(item: any) {
    this.cartList.update(list => 
      list.map(p => p.id === item.id ? { ...p, selected: !p.selected } : p)
    );
  }

  // TÍNH TỔNG TIỀN (Chỉ những món được Check)
  totalSelectedPrice = computed(() => {
    return this.cartList()
      .filter(item => item.selected) // Chỉ lấy các món đã tick
      .reduce((total, item) => {
        return total + (Number(item.price || 0) * (item.quantity || 1));
      }, 0);
  });

  // Đếm số lượng món đã chọn để hiển thị ở nút Mua hàng
  countSelected = computed(() => {
    return this.cartList().filter(item => item.selected).length;
  });

  // Sự kiện thanh toán 
  goToCheckout() {
    const selectedItems = this.cartList().filter(item => item.selected);
    
    if (selectedItems.length === 0) {
      alert('Vui lòng chọn ít nhất một sản phẩm để thanh toán!');
      return;
    }

    // Lưu mảng đã chọn vào localStorage
    localStorage.setItem('checkout_items', JSON.stringify(selectedItems));
    
    // Lưu tổng tiền tạm tính
    const total = this.totalSelectedPrice();
    localStorage.setItem('checkout_total', total.toString());

    // Chuyển trang
    this.router.navigate(['user/checkout']);
  }
}
