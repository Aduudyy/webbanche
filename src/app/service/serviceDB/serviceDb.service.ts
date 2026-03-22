import { computed, inject, Injectable, signal } from "@angular/core";
import { 
  Firestore, 
  collection, 
  collectionData, 
  doc, 
  addDoc, 
  updateDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  startAfter,
  limit,
  endBefore,
  limitToLast,
  deleteDoc
} from "@angular/fire/firestore"; 
import { from, map, Observable } from "rxjs";

@Injectable({providedIn : 'root'})
export class serviceDB{
    private fireStore = inject(Firestore);
    private allData = signal<any[]>([]);
  // Các biến trạng thái filter
    private searchTerm = signal('');
    private currentPage = signal(1);
    private pageSize = 10;
   
    constructor(){}
    public getAllLocal() {
        return this.allData();
    }

  // Hàm tìm sản phẩm nhanh theo ID
    public getProductById(id: string | number) {
        return this.allData().find(p => p.id == id);
    }
    getAll(name: string): Observable<any[]> {
        const colRef = collection(this.fireStore, name);
        
        // Chuyển từ Promise sang Observable để Component của Duy không phải sửa code
        return from(getDocs(colRef)).pipe(
            map(snapshot => {
                return snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
            })
        );
    }
  async add(name: string, data: any) {
    const tableRef = collection(this.fireStore, name);
    try {
        // Lúc này data là Object { ... }, Firebase sẽ chấp nhận ngay
        const addRef = await addDoc(tableRef, data);
    } catch (error) {
        console.log("Lỗi: ", error);
        alert("Thất bại!");
    }
}

     async update(tableName : string, productObj : any){
        const id = productObj.id;
        // Cấu trúc: doc(database, tên_bảng, id_bản_ghi)
        const tableRef = doc(this.fireStore,tableName, id )
        // id : _ (Láy id và đặt tên _ : Vứt đi để không vào dữ liệu update , ...dataToUpdate (... là gom các trường khác lại và đặt tên dataToUpdate))
        const { id: _, ...dataToUpdate } = productObj;
        try {
            const addRef = await updateDoc(tableRef,productObj);
        } catch (error) {
            console.log("Lỗi ", error);
            alert("Update that bai!")
        }
    }
    async delete(tableName: string, id: string) {
    // 1. Tham chiếu đến đúng bản ghi: doc(database, tên_bảng, id_bản_ghi)
    const docRef = doc(this.fireStore, tableName, id);
    
    try {
        // 2. Thực hiện lệnh xóa trên Firebase
        await deleteDoc(docRef);
    } catch (error) {
        console.log("Lỗi khi xóa:", error);
        alert("Xóa thất bại!");
    }
}

    async getSlug(slug: string) {
        const ref = collection(this.fireStore, 'products');
        
        // Đảm bảo query, where, getDocs đều cùng một nguồn import
        const q = query(ref, where('slug', '==', slug));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const docSnap = querySnapshot.docs[0];
            return { id: docSnap.id, ...docSnap.data() };
        }
        return null;
    }
    getProductBySlugLocal(slug: string) {
    return this.allData().find(p => p.slug === slug);
}

    


  public displayData = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    
    // 1. Lọc dữ liệu
    const filtered = this.allData().filter(p => 
      (p.name || '').toLowerCase().includes(term)
    );

    // 2. Phân trang
    const start = (this.currentPage() - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  });

  // Kiểm tra còn trang kế hay không
  public hasMore = computed(() => {
    const filtered = this.allData().filter(p => 
      (p.name || '').toLowerCase().includes(p.name_lowercase) // hoặc dùng logic term tương tự
    );
    // Tính lại độ dài mảng đã lọc
    const filteredCount = this.allData().filter(p => 
        (p.name || '').toLowerCase().includes(this.searchTerm().toLowerCase().trim())
    ).length;
    return (this.currentPage() * this.pageSize) < filteredCount;
  });

  public getCurrentPage = computed(() => this.currentPage());

  // --- CÁC HÀM ĐIỀU KHIỂN ---

 async fetchAll(collectionName: string) {
  const colRef = collection(this.fireStore, collectionName);
  const q = query(colRef, orderBy('name'));
  const snapshot = await getDocs(q);
  
  // Đảm bảo dữ liệu được dàn (spread) ra để lấy đủ trường 'slug'
  const data = snapshot.docs.map(doc => ({ 
    id: doc.id, 
    ...doc.data() 
  }));
  
  this.allData.set(data);
  console.log('Dữ liệu đã tải vào Service:', data); // Kiểm tra xem có slug chưa
}

  updateSearch(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1); // Reset về trang 1 khi search
  }

  nextPage() {
    if (this.hasMore()) this.currentPage.update(n => n + 1);
  }

  prevPage() {
    if (this.currentPage() > 1) this.currentPage.update(n => n - 1);
  }
  async deleteDoc(collectionName: string, docId: string) {
  const docRef = doc(this.fireStore, collectionName, docId);
  return await deleteDoc(docRef);
}
  public cartItems = signal<any[]>([]);

  // 2. Tinh chỉnh hàm tính tổng (Đảm bảo ép kiểu số để không bị nối chuỗi)
  public totalQuantity = computed(() => {
    const items = this.cartItems();
    if (items.length === 0) return 0;
    
    return items.reduce((total, item) => {
      // Ép kiểu Number để chắc chắn phép cộng toán học hoạt động
      const qty = Number(item.quantity) || 1;
      return total + qty;
    }, 0);
  });

  // 3. Hàm fetch dành riêng cho giỏ hàng (Không ghi đè vào allData của sản phẩm)
  async fetchCart() {
    const colRef = collection(this.fireStore, 'Cart');
    const snapshot = await getDocs(colRef);
    const data = snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
    
    // Cập nhật thẳng vào Signal giỏ hàng
    this.cartItems.set(data);
    console.log('Giỏ hàng cập nhật mới nhất:', data);
  }

  public updateCartSignal(data: any[]) {
    this.cartItems.set(data);
  }
}