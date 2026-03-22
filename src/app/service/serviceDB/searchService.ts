import { inject, Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({providedIn : 'root'})
export class searchService{
    private searchSource = new BehaviorSubject<string>('')
    currentSearchKey = this.searchSource.asObservable();
    constructor(){

    }
    changeSearchKey(key : string){
        this.searchSource.next(key);

    }
}