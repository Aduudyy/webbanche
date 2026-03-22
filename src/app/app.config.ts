import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideNgxWebstorage, withLocalStorage, withSessionStorage,withNgxWebstorageConfig } from 'ngx-webstorage';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { getStorage, provideStorage } from '@angular/fire/storage';

const firebaseConfig = {
  apiKey: "AIzaSyD3IBWiUdwgXYC3M05TGkOXJNrZ_Dg5KJE",
  authDomain: "adudyy.firebaseapp.com",
  projectId: "adudyy",
  storageBucket: "adudyy.firebasestorage.app",
  messagingSenderId: "252733184084",
  appId: "1:252733184084:web:0e62ba87c7afb8f06175c1",
  measurementId: "G-S3WB37CY62"
};
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), 
    provideClientHydration(withEventReplay()),
    provideNgxWebstorage(
      withLocalStorage(), 
      withSessionStorage(),
      withNgxWebstorageConfig({
        prefix: '',
        separator: '',
        caseSensitive: true
      })
    ),
      // Lệnh này giúp Angular biết khởi chạy Firebase nào
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    // Lệnh này giúp bạn sử dụng được Database (Firestore)
    provideFirestore(() => getFirestore()),
    provideAnimationsAsync(),
    providePrimeNG({ 
        theme: {
            preset: Aura,
            options: {
                darkModeSelector: false // Tắt chế độ dark mode để không bị đen
            }
        }
    }), // Cần thiết để Toast có hiệu ứng bay ra
    MessageService,
    provideStorage(() => getStorage()),
  ]
};