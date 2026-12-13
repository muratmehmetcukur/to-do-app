# Daily · Görev arayüzü

React 19 ve Vite ile görev ekle, son tarih belirle, düzenle, tamamla veya sil. Arama, filtreler ve ilerleme yüzdesi tarayıcıda hesaplanır.

**Bu arayüz [Daily FastAPI backend’ine](https://github.com/muratmehmetcukur/to-do-api) bağımlıdır.** Backend deposu özeldir. Kurulum için önce hesabına erişim verilmesi gerekir.

## Yerelde çalıştırma

Git, Node.js 22.12+ veya 24, npm ve çalışan bir Docker Compose ortamı gerekir. İki depoyu aynı üst dizine indir.

```sh
git clone https://github.com/muratmehmetcukur/to-do-api.git
cd to-do-api
docker compose up -d --build
cd ..
git clone https://github.com/muratmehmetcukur/to-do-app.git
cd to-do-app
npm ci
npm run dev
```

[Arayüzü aç](http://localhost:5173). Port doluysa Vite terminalindeki adresi kullan. [Görev listesini](http://127.0.0.1:8000/api/tasks) açtığında yeni kurulumda boş bir JSON dizisi görmelisin. Bağlantı hatasında backend dizininde `docker compose logs api` çalıştır.

## Veri akışı

Vite, `/api` isteklerini `http://127.0.0.1:8000` adresine yönlendirir. Liste açılışta yüklenir. Değişiklikler sunucu onayından sonra görünür. Tarihler UTC olarak gönderilir ve cihazın saat diliminde gösterilir.

Eski sürümün `localStorage` içindeki `todo-tasks` kayıtları korunur. Otomatik aktarım yapılmaz. Yeni görevler backend’in SQLite dosyasında saklanır. Uygulamada oturum ayrımı yoktur.

## Kontrol ve derleme

- `npm run lint` kaynak kodu denetler.
- `npm run build` üretim dosyalarını `dist/` altında hazırlar.
- `npm run preview` derlemeyi yerelde sunar.

Üretimde web sunucusunun da `/api` yolunu backend’e iletmesi gerekir. Kimlik doğrulama eklemeden API’yi internete açma.
