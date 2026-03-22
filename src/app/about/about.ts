import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent {
  // Dữ liệu số liệu thống kê
  stats = [
    { label: 'Năm kinh nghiệm', value: '25+' },
    { label: 'Héc-ta vùng nguyên liệu', value: '150+' },
    { label: 'Khách hàng tin dùng', value: '10.000+' },
    { label: 'Giải thưởng chất lượng', value: '15' }
  ];

  // Các giá trị cốt lõi
  values = [
    { title: 'Nguyên bản', desc: 'Giữ trọn hương vị truyền thống của Chè Tân Cương.', icon: 'pi pi-sun' },
    { title: 'Sạch 100%', desc: 'Quy trình đạt chuẩn VietGAP, không chất bảo quản.', icon: 'pi pi-verified' },
    { title: 'Tận tâm', desc: 'Nâng niu từng búp chè từ khâu thu hoạch đến đóng gói.', icon: 'pi pi-heart' }
  ];
}