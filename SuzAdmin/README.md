# Süz Admin

React, TypeScript və Vite ilə qurulan veb idarəetmə paneli. Mobil tətbiqdən ayrı işləyir.

## Başlatma
Node.js 22.12 və ya daha yeni 22.x versiyası ilə bu qovluqda ilk quraşdırma üçün `npm ci`, işlətmək üçün `npm run dev` istifadə edin. `npm run build` TypeScript yoxlamasını aparır və istehsal paketini dist qovluğuna yazır.

## Hesab və sərnişinlər

Miqrasiyaları tətbiq edilmiş SuzFlightsDev bazası lazımdır. İlk Admin hesabı üçün SuzBackend qovluğunda bir dəfə bu əmri işlədin.

    dotnet run --project src/Suz.Api --no-launch-profile -- --create-admin

Yeni e-poçt və şifrəni konsolda daxil edin. Mövcud sərnişin hesabı adminə çevrilmir. Sonra həmin qovluqda API-ni başladın.

    dotnet run --project src/Suz.Api --launch-profile http

Panel üçün standart API ünvanı http://localhost:5001 ünvanıdır. Başqa server üçün VITE_API_URL təyin edin. Lokal sınaqdan kənarda HTTPS istifadə edin. Sessiya 30 dəqiqə və ya səhifə yenilənənə qədər yaddaşda qalır.

Sərnişinlər bölməsi API-dən mobil hesabları oxuyur. Uçuşlar, gəlir və komanda səhifələri hələ nümunə məlumatlarla işləyir. Əməkdaş ekranındakı lokal rol dəyişikliyi serverdə səlahiyyət vermir.

## Kod strukturu

`src/app` naviqasiyanı birləşdirir. Ekranlar və onların vəziyyəti `src/features` daxilindədir. `src/api/core/client.ts` HTTP sorğularını göndərir. `src/api/login`, `src/api/logout` və `src/api/passengers` real .NET API-yə bağlıdır. Digər bölmələr öz qovluqlarındakı mock fayllarından oxuyur. Admin hesabları açıq qeydiyyatla yaradılmır.
