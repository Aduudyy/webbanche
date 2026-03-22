import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog'; // Đổi từ ConfirmDialog sang Module
import { ToastModule } from 'primeng/toast'; // Đổi sang ToastModule cho standalone
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-admin-order',
  standalone: true,
  imports: [
    CommonModule, 
    TableModule, 
    TagModule, 
    ButtonModule, 
    DialogModule, 
    ConfirmDialogModule, 
    ToastModule
  ],
  providers: [ConfirmationService, MessageService], // Bắt buộc phải có để p-confirmDialog và p-toast chạy
  templateUrl: './admin-order.html',
  styleUrl: './admin-order.css'
})
export class AdminOrderComponent implements OnInit {
  dbService = inject(serviceDB);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  orders = signal<any[]>([]);
  orderDialog: boolean = false;
  selectedOrder: any = null;

  ngOnInit() {
    this.refreshOrders();
  }

  // Hàm tải dữ liệu tách riêng để dễ gọi lại
  refreshOrders() {
    this.dbService.getAll('Orders').subscribe({
      next: (data) => {
        // Sắp xếp đơn mới nhất lên đầu nếu cần
        this.orders.set(data);
      },
      error: (err) => console.error("Lỗi kết nối:", err)
    });
  }

  getStatusLabel(status: any): string {
  const s = String(status).trim();
  switch (s) {
    case '0': return 'Chờ xử lý';
    case '1': return 'Đang giao';
    case '2': return 'Thành công';
    case '3': return 'Đã hủy';
    default: return 'Đang xử lý';
  }
}

  getStatusSeverity(status: string): "success" | "secondary" | "info" | "warn" | "danger" | undefined {
    switch (status) {
      case '0': return 'warn';
      case '1': return 'info';
      case '2': return 'success';
      case '3': return 'danger';
      default: return 'secondary';
    }
  }

  viewDetail(order: any) {
    this.selectedOrder = order;
    this.orderDialog = true;
  }

  // DUYỆT ĐƠN (Chuyển sang trạng thái 1 - Đang giao)
  // 1. Duyệt đơn (Chuyển sang Đang giao - Status '1')
// 1. Duyệt đơn (0 -> 1)
async confirmOrder(order: any) {
  const isConfirmed = confirm(`Bạn có chắc chắn muốn DUYỆT đơn hàng #${order.id.substring(0,8)} và bắt đầu giao hàng không?`);
  
  if (isConfirmed) {
    try {
      await this.dbService.update('Orders', { ...order, status: '1' });
      alert('Đã chuyển đơn hàng sang trạng thái: ĐANG GIAO');
      this.refreshOrders();
    } catch (error) {
      console.error("Lỗi:", error);
    }
  }
  // Nếu bấm Cancel (Hủy), hàm sẽ dừng lại và không làm gì cả.
}

// 2. Xác nhận thành công (1 -> 2)
async completeOrder(order: any) {
  // THÔNG BÁO CÓ NÚT CANCEL TẠI ĐÂY
  const isConfirmed = confirm(`Xác nhận đơn hàng #${order.id.substring(0,8)} đã giao HOÀN THÀNH thành công?`);
  
  if (isConfirmed) {
    try {
      await this.dbService.update('Orders', { ...order, status: '2' });
      alert('Đơn hàng đã được ghi nhận hoàn thành!');
      this.refreshOrders();
    } catch (error) {
      console.error("Lỗi:", error);
    }
  }
}

// 3. Hủy đơn (Mọi trạng thái -> 3)
async cancelOrder(order: any) {
  const isConfirmed = confirm(`Bạn có thực sự muốn HỦY đơn hàng #${order.id.substring(0,8)} này không?`);
  
  if (isConfirmed) {
    try {
      await this.dbService.update('Orders', { ...order, status: '3' });
      alert('Đơn hàng đã được hủy.');
      this.refreshOrders();
    } catch (error) {
      console.error("Lỗi:", error);
    }
  }
}
}