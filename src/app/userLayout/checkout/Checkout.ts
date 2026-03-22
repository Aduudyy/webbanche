import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {  userHeaderComponent } from "../HeaderLayout/header";
import { FooterComponent } from "../../footer/footer";
import { DanhMucComponent } from "../../danhmuc/danhmuc";
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { FormsModule } from "@angular/forms";
import { Router } from '@angular/router';
import { Toast } from "primeng/toast";
import { MessageService } from 'primeng/api';

@Component({
  selector: 'checkout-component',
  standalone: true,
  imports: [FormsModule, Toast],
  templateUrl: './Checkout.html',
  styleUrl: './Checkout.css'
})
export class CheckoutComponent implements OnInit {
  dbService = inject(serviceDB);
  items = signal<any[]>([]);
  totalPrice = signal<number>(0);
  private router = inject(Router)
  private messageService = inject(MessageService);
  // Form thông tin khách hàng
  customerInfo = {
    fullName: '',
    phone: '',
    address: '',
    note: ''
  };

  async ngOnInit() {
  // 1. Lấy dữ liệu giỏ hàng từ localStorage (như cũ)
  const savedItems = localStorage.getItem('checkout_items');
  const savedTotal = localStorage.getItem('checkout_total');

  if (savedItems) {
    this.items.set(JSON.parse(savedItems));
    this.totalPrice.set(Number(savedTotal));
  }

  // 2. LẤY DỮ LIỆU NGƯỜI DÙNG TỪ DATABASE
  await this.dbService.fetchAll('InfomationUser');
  const userData = this.dbService.getAllLocal();

  if (userData.length > 0) {
    const user = userData[0]; // Lấy thông tin người dùng đầu tiên
    this.customerInfo.fullName = user.name || '';
    this.customerInfo.phone = user.phone || '';
    this.customerInfo.address = user.address || '';
    // Ghi chú thường để trống để khách tự điền
  }
}

async confirmOrder() {
  // Thêm Validation để tránh bấm nhầm khi chưa có dữ liệu
  if (!this.customerInfo.fullName || !this.customerInfo.phone || !this.customerInfo.address) {
    alert("Vui lòng kiểm tra lại thông tin nhận hàng!");
    return;
  }

  const orderData = {
    ...this.customerInfo, // Gom fullName, phone, address, note
    products: this.items(),
    total: this.totalPrice(),
    status: 'pending',
    createdAt: new Date()
  };

  await this.dbService.add('Orders', orderData);
  this.clearPurchasedCart();
}

async clearPurchasedCart() {
  const items = this.items();
  for (const item of items) {
    await this.dbService.delete('Cart', item.id);
     this.messageService.add({ 
        severity: 'success', 
        summary: 'Giỏ hàng', 
        detail: 'Đặt hàng thành công!',
        life: 2000 // Tự biến mất sau 3 giây
      });
  }
  localStorage.removeItem('checkout_items');
  
  setTimeout(() => {
      this.router.navigate(['user/home']); 
    }, 2000);
}
}
