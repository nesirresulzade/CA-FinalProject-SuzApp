# Süz

Sərnişin üçün React Native və TypeScript tətbiqi. Expo Android, iOS və veb giriş nöqtələrini təmin edir. Süz loqosu, rənglər, tarif kartları, alt naviqasiya və minik talonu layihənin Figma dizaynına əsaslanır.

## Layihənin quruluşu

- `App.tsx` ekran keçidlərini, təhlükəsiz ekran sahəsini və alt menyunu birləşdirir.
- `src/screens` açılış, tanıtım, giriş, axtarış, tarif, oturacaq, ödəniş, biletlər və profil ekranlarını saxlayır.
- `src/components` ortaq düymələri, mətn sahələrini, kartları, naviqasiyanı və vektorları göstərir.
- `src/booking` demo məlumatlarını, marşrutu, sifariş addımlarını və qiymət hesablamalarını idarə edir.
- `src/cabin` təyyarə sxemini, Three.js səhnəsini və kabin idarəetməsini saxlayır.
- `src/tickets` QR kod və PDF yaradır.
- `assets/icons` və `assets/illustrations` tətbiqin lokal SVG mənbələridir. Onları dəyişdikdən sonra `npm run art` işlədin. `src/generated` quraşdırma zamanı avtomatik yaranır.

## Mobil inkişaf

Node.js 22 LTS ilə layihə qovluğunda bu əmrləri işlədin.

```sh
npm ci
npm start
```

Expo SDK 54 ilə uyğun Expo Go vasitəsilə QR kodunu oxudun. Android emulyatoru üçün `npm run android`, macOS və iOS Simulator üçün `npm run ios`, brauzer üçün `npm run web` mövcuddur. Android-də WebView və iOS-da WKWebView WebGL 2-ni dəstəkləməlidir.

**Başla → Keç → Demo hesabla daxil ol** ardıcıllığı ilə ana səhifəyə keçin. **3D kabini kəşf et** düyməsi birbaşa oturacaq xəritəsini açır.

## Kabin

24 sıra və A–F düzülüşü ilə 144 yer modelləşdirilib. `src/model.ts` sxem, sifariş və kamera üçün vahid koordinat mənbəyidir. `src/cabin/scene.ts` fiziki pəncərə boşluqları, rəflər, işıqlar, parça üzlük, masalar, qanadlar və bulud qatından ibarət Three.js səhnəsini qurur. Model A320 tipli nümayiş kabinəsidir. Konkret aviaşirkətin ölçülmüş salon planı və ya fotoçəkilişi istifadə edilməyib.

Oturacağı seçib **Oturacaqdan 3D baxış** düyməsinə toxunun. Barmaqla və ya siçanla ətrafa baxın, oxlarla başqa yerə keçin. 360° düyməsi ön görünüşlə pəncərə görünüşü arasında keçid edir. Bron edilmiş və başqa sinfə aid yerlərə baxmaq mümkündür. Sifariş seçilmiş sinifdəki boş yerlər üçün təsdiqlənir. Biznes ilk iki sıradır, əlavə ayaq yeri 10-cu sıradadır. Kamera hər yerin göz səviyyəsində yerləşir. Qanad və ön oturacaq məsafəsi eyni səhnədə perspektivlə dəyişir.

Kabin mobil tətbiqə lokal WebView, vebə iframe ilə qoşulur. Three.js və səhnə quraşdırma zamanı paketlənir. Kabin internetdən model və ya skript götürmür. Səhnəni dəyişdikdən sonra `npm run cabin` işlədin. UI keçidləri React Native Animated ilə qurulub.

## Demo sifariş

Gediş-dönüş, bir neçə sərnişin, uçuş sıralaması, tarif seçimi, sərnişin formaları və test kartı ilə sifariş mövcuddur. Biletlər cihazda saxlanılır. Mobil cihazda PDF paylaşılır, veb versiya brauzerin çap/PDF pəncərəsini açır. E-poçt girişi və ödəniş lokal demo axınlarıdır. Uçuş vaxtları, yerlərin statusu və qiymətlər nümayiş məlumatlarıdır. Real sənəd və kart məlumatları daxil etməyin.

## Yoxlama və yığım

```sh
npm run art
npm run cabin
npm run typecheck
npm run export:web
npx expo export --platform android --platform ios
```

`dist` veb nəşr qovluğudur. Native platforma ixracı JavaScript paketini yoxlayır. İmzalanmış APK və ya IPA yaratmaq üçün ayrıca native build tələb olunur.

