import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { serviceDB } from '../../service/serviceDB/serviceDb.service';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-admin-user',
  standalone: true,
  imports: [CommonModule, TableModule, TagModule, ButtonModule],
  templateUrl: './admin-user.html',
  styleUrl: './admin-user.css'
})
export class AdminUserComponent implements OnInit {
  dbService = inject(serviceDB);
  users = signal<any[]>([]);

  ngOnInit() {
    // Lấy dữ liệu từ collection 'User' (khớp với hình ảnh Firestore của bạn)
    this.dbService.getAll('User').subscribe({
      next: (data) => {
        this.users.set(data);
        console.log("Danh sách người dùng:", data);
      },
      error: (err) => console.error("Lỗi tải người dùng:", err)
    });
  }

  async deleteUser(user: any) {
    if (confirm(`Bạn có chắc chắn muốn xóa tài khoản ${user.email}?`)) {
      try {
        await this.dbService.delete('User', user.id);
        // Tự động cập nhật giao diện (nếu không dùng Realtime collectionData)
        this.users.update(prev => prev.filter(u => u.id !== user.id));
      } catch (error) {
        console.error("Lỗi khi xóa:", error);
      }
    }
  }
}