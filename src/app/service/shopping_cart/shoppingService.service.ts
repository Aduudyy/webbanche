import { inject, Injectable } from "@angular/core";
import { Product } from "../../Models/ProductModel/product.models";
import { LocalStorageService } from "ngx-webstorage";

@Injectable({providedIn : 'root'})
export class shopingService{
    storage = inject(LocalStorageService)
   
    listShop :Product[] = this.storage.retrieve('listShop') || []
    getCart(){
        return this.listShop
    }
    save(){
        this.storage.store('listShop',this.listShop)
    }
    add(item : any){
        this.listShop.push(item)
        this.save();
    }

}