import { Injectable } from "@angular/core";
import { Product } from "../../Models/ProductModel/product.models";


@Injectable({providedIn : 'root'})
export class productService{
    private productList : any[] =[
        { name : 'Chè Búp Đặc Biệt v1',origin: 'Thái Nguyên',ingridient: 'Nơi khô giáo', price : 500000 ,images: 'cheuopsen.jpg',slug: 'che-bup-dac-biet'},
        { name : 'Chè San Tuyết',origin: 'Thái Nguyên',ingridient: 'Nơi khô giáo', price : 400000 ,images: 'che3.jpg'},
        { name : 'Chè Ướp Sen',origin: 'Thái Nguyên',ingridient: 'Nơi khô giáo', price : 300000 ,images: 'che4.jpg'},
    ]
getProduct(index: number):Product[]{
    return this.productList[index];
}    
getSearch(a : string):Product[]{
    const listS =  this.productList.filter(p => p.name.toUpperCase().includes(a.toUpperCase()) )
    return listS;
}
}