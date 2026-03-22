import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../service/userService/user.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';


@Component({
  selector: 'Login-Layout',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit{
  fb =inject(FormBuilder)
  router = inject(Router)
  loginForm! :  FormGroup
  uService = inject(UserService)
  private messageService = inject(MessageService)
  ngOnInit(): void {
      this.loginForm = this.fb.group(
        {
          'user' : ['',Validators.required],
          'pass' : ['',Validators.required]
        }
      )
  }
  
  async btnLogin() {
    const username = this.loginForm.get('user')?.value;
    const password = this.loginForm.get('pass')?.value;

    // Nhận về object user thay vì boolean
    const user = await this.uService.login(username, password);
    
    if (user) {
        this.messageService.add({ 
            severity: 'success', 
            summary: 'Đăng nhập thành công', 
            detail: `Chào mừng ${user.userName}!` 
        });

        // CHIA QUYỀN ĐIỀU HƯỚNG TẠI ĐÂY
        // Giả sử: user.roles === 'admin'
        if (user.roles === 'admin') { 
            this.router.navigate(['/admin/product']); 
        } else {
            this.router.navigate(['/user/home']);
        }

    } else {
        this.messageService.add({ 
            severity: 'error', 
            summary: 'Thất bại', 
            detail: 'Tài khoản hoặc mật khẩu không chính xác' 
        });
    }
}
 
}
