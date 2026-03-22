import { Injectable, inject } from '@angular/core';

import { LocalStorageService } from 'ngx-webstorage';
// Import các hàm từ Firebase
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import { User } from '../../Models/userModel/user.models';

@Injectable({ providedIn: 'root' })
export class UserService {
    // Không cần mảng account cứng ở đây nữa
    private firestore = inject(Firestore);
    private storage = inject(LocalStorageService);

    constructor() {}

    // Chuyển sang async để đợi kết quả từ Firebase
   // UserService.ts
async login(user: string, pass: string): Promise<User | null> { // Trả về User hoặc null
    try {
        const usersRef = collection(this.firestore, 'User');
        const q = query(usersRef, where("userName", "==", user));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) return null;

        let foundUser: User | null = null;

        querySnapshot.forEach((doc) => {
            const userData = doc.data() as User;
            if (userData.passWord === pass) {
                // Lưu role vào storage
                this.storage.store('roles', userData.roles);
                // Gán dữ liệu user để trả về
                foundUser = { ...userData }; 
            }
        });

        return foundUser;
    } catch (error: any) {
        console.error("Lỗi đăng nhập:", error.message);
        return null;
    }
}

    getRoles(): string | null {
        return this.storage.retrieve('roles');
    }

    isLoggedIn(): boolean {
        return !!this.getRoles();
    }

    logout() {
        this.storage.clear('roles');
    }
}