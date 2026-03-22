import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Import Module PrimeNG (Đảm bảo đúng phiên bản bạn đang dùng)
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';

import { ConfirmationService, MessageService } from 'primeng/api';
import { serviceDB } from '../../service/serviceDB/serviceDb.service';

@Component({
  selector: 'app-admin-product',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    TagModule,
    ConfirmDialogModule,
    TooltipModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './admin-product.html',
  styleUrl: './admin-product.css'
})
export class AdminProductComponent implements OnInit {
  dbService = inject(serviceDB);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  productDialog: boolean = false;
  selectedProduct: any = {};
  previewImage: string | null = null;
  isUploading: boolean = false;

  async ngOnInit() {
    try {
      await this.dbService.fetchAll('Product');
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    }
  }

  // Hàm tạo Slug tự động
  generateSlug(name: string): string {
    if (!name) return '';
    return name.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }

  // Xử lý chọn ảnh & Nén ảnh Base64
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e: any) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxWidth = 400; // Nén nhỏ lại để tránh lỗi 431
          const scale = maxWidth / img.width;
          canvas.width = maxWidth;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const compressed = canvas.toDataURL('image/jpeg', 0.7);
          this.previewImage = compressed;
          this.selectedProduct.images = compressed;
        };
      };
    }
  }

  openNew() {
    this.selectedProduct = { name: '', price: 0, origin: '', ingridient: '', slug: '', images: '' };
    this.previewImage = null;
    this.productDialog = true;
  }

  editProduct(product: any) {
    this.selectedProduct = { ...product };
    this.previewImage = product.images;
    this.productDialog = true;
  }

  async saveProduct() {
    if (!this.selectedProduct.name) {
      this.messageService.add({ severity: 'warn', summary: 'Cảnh báo', detail: 'Vui lòng nhập tên' });
      return;
    }

    this.isUploading = true;
    this.selectedProduct.slug = this.generateSlug(this.selectedProduct.name);

    try {
      if (this.selectedProduct.id) {
        await this.dbService.update('Product', this.selectedProduct);
      } else {
        await this.dbService.add('Product', this.selectedProduct);
      }
      await this.dbService.fetchAll('Product');
      this.productDialog = false;
      this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã lưu sản phẩm' });
    } catch (error) {
      this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể lưu' });
    } finally {
      this.isUploading = false;
    }
  }

  deleteProduct(product: any) {
    this.confirmationService.confirm({
      message: 'Xóa ' + product.name + '?',
      header: 'Xác nhận',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        await this.dbService.delete('Product', product.id);
        await this.dbService.fetchAll('Product');
        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã xóa' });
      }
    });
  }

  hideDialog() {
    this.productDialog = false;
  }
}