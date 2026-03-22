import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, NgForOf } from "@angular/common"
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [NgForOf, CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {

  private db = inject(serviceDB);
  
  user = signal<any>(null);
  isEditing = signal(false);
  
  // TABS: 'profile' hoặc 'orders'
  activeTab = 'profile'; 
  isLoading = signal(true);
  // Signal chứa danh sách đơn hàng của riêng user này
  myOrders = signal<any[]>([]);

  async ngOnInit() {
    this.isLoading.set(true); // Bắt đầu load
    await this.loadData();
    await this.loadMyOrders();
    this.isLoading.set(false); // Load xong
  }

  async loadData() {
    await this.db.fetchAll('InfomationUser');
    const data = this.db.getAllLocal();
    if (data.length > 0) {
      this.user.set({ ...data[0] });
    }
  }

  // Hàm tải đơn hàng và lọc theo số điện thoại của User hiện tại
  async loadMyOrders() {
    // Đợi user được load xong để lấy số điện thoại làm key lọc
    if (!this.user()) await this.loadData();

    this.db.getAll('Orders').subscribe({
      next: (allOrders) => {
        const currentUserPhone = this.user()?.phone;
        if (currentUserPhone) {
          // Lọc các đơn hàng có số điện thoại khớp với user đang đăng nhập
          const filtered = allOrders.filter(o => o.phone === currentUserPhone);
          
          // Sắp xếp đơn hàng mới nhất lên trên đầu (nếu có trường createdAt)
          const sorted = filtered.sort((a, b) => {
             const dateA = a.createdAt?.seconds || 0;
             const dateB = b.createdAt?.seconds || 0;
             return dateB - dateA;
          });
          
          this.myOrders.set(sorted);
        }
      },
      error: (err) => console.error("Lỗi tải đơn hàng:", err)
    });
  }

  // Chuyển đổi trạng thái Tab
  switchTab(tabName: string) {
    this.activeTab = tabName;
    if (tabName === 'orders') {
      this.loadMyOrders(); // Cập nhật lại danh sách đơn mỗi khi mở tab đơn hàng
    }
  }

  getStatusLabel(status: string) {
    switch (status) {
      case '0': return 'Chờ xử lý';
      case '1': return 'Đang giao';
      case '2': return 'Hoàn thành';
      case '3': return 'Đã hủy';
      default: return 'Đang xử lý';
    }
  }

  toggleEdit() {
    if (this.isEditing()) {
      this.loadData();
    }
    this.isEditing.set(!this.isEditing());
  }

  async onSave() {
    if (this.user() && this.user().id) {
      await this.db.update('InfomationUser', this.user());
      this.isEditing.set(false);
      alert('Cập nhật thông tin thành công!');
    }
  }
  // Thêm hàm này vào class Profile
async deleteOrder(order: any) {
  // Chuyển status về string để so sánh chính xác với dữ liệu Firebase
  const currentStatus = String(order.status).trim();

  // Kiểm tra: Nếu là "1" (Đang giao) thì không cho xóa
  if (currentStatus === '1') {
    alert('Đơn hàng đang được giao, bạn không thể hủy hoặc xóa lúc này!');
    return;
  }

  // Xác nhận trước khi xóa đối với các trạng thái khác
  const confirmDelete = confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng này không?`);
  
  if (confirmDelete) {
    try {
      // 1. Xóa trên Database
      await this.db.delete('Orders', order.id);

      // 2. Cập nhật danh sách hiển thị (Local UI)
      this.myOrders.update(orders => orders.filter(o => o.id !== order.id));
      
      alert('Đã xóa đơn hàng thành công!');
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
      alert('Có lỗi xảy ra, không thể xóa đơn hàng.');
    }
  }
}

}