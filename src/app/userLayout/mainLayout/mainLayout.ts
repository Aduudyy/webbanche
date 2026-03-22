import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {  userHeaderComponent } from "../HeaderLayout/header";
import { FooterComponent } from "../../footer/footer";
import { DanhMucComponent } from "../../danhmuc/danhmuc";

@Component({
  selector: 'user-MainLayout',
  standalone: true,
  imports: [RouterOutlet, userHeaderComponent, FooterComponent, DanhMucComponent],
  templateUrl: './mainLayout.html',
  styleUrl: './mainLayout.css'
})
export class userMainComponent {
  
}
