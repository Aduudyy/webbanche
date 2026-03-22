import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from "../HeaderLayout/header";

import { FooterComponent } from "../footer/footer";
import { DanhMucComponent } from "../danhmuc/danhmuc";

@Component({
  selector: 'app-MainLayout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, DanhMucComponent],
  templateUrl: './mainLayout.html',
  styleUrl: './mainLayout.css'
})
export class mainLayoutComponent{
 
  
}
