# Toko Online dengan Integrasi Biteship + Google Maps

Aplikasi website toko online dengan fitur perhitungan ongkos kirim menggunakan:
- **Biteship API** untuk GoSend dan GrabExpress
- **Google Maps API** untuk kurir internal toko (biaya per km)

## Fitur Utama

### 1. Perhitungan Ongkos Kirim
- **GoSend/GrabExpress**: Menggunakan Biteship API untuk mendapatkan tarif real-time
- **Kurir Internal**: Menghitung jarak dengan Google Maps Distance Matrix API, kemudian dikalikan tarif per km (Rp 5.000/km)

### 2. Manajemen Order
- Auto-cancel order yang belum dibayar dalam 1 jam
- Tracking status order: Pending → Processing → Shipping → Delivered
- Admin dashboard untuk mengelola order dan pembayaran

### 3. Real-time Stock Management
- Stok otomatis berkurang saat checkout
- Update realtime setiap ada order baru

### 4. Customer Features
- Lacak pesanan secara realtime
- Pilih metode pengiriman sesuai budget
- Notifikasi waktu tersisa untuk pembayaran

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Routing**: React Router v6
- **API Integration**: Axios

## Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
Copy file `.env.example` ke `.env` dan isi dengan API key Anda:
```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_BITESHIP_API_KEY=your_biteship_api_key_here
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

### 3. Dapatkan API Keys

#### Biteship API
1. Daftar di https://biteship.com
2. Buat akun dan dapatkan API Key dari dashboard
3. Gunakan untuk integrasi GoSend/GrabExpress

#### Google Maps API
1. Buka https://console.cloud.google.com
2. Buat project baru
3. Enable APIs:
   - Distance Matrix API
   - Places API
   - Maps JavaScript API
4. Buat API Key dan batasi penggunaan sesuai kebutuhan

### 4. Run Development Server
```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

## Struktur Folder

```
src/
├── api/              # API configuration
├── components/       # Reusable components
│   ├── Navbar.tsx
│   └── ProductCard.tsx
├── contexts/         # React Context providers
│   └── CartContext.tsx
├── hooks/            # Custom React hooks
│   └── useProducts.ts
├── pages/            # Page components
│   ├── HomePage.tsx
│   ├── ProductsPage.tsx
│   ├── CartPage.tsx
│   ├── OrderSuccessPage.tsx
│   ├── TrackingPage.tsx
│   └── AdminPage.tsx
├── services/         # API services
│   └── shipping.ts
├── types/            # TypeScript types
│   └── index.ts
├── App.tsx
└── main.tsx
```

## Alur Kerja

### 1. Checkout Flow
1. User menambahkan produk ke keranjang
2. User mengisi alamat pengiriman
3. Sistem menghitung ongkir:
   - Panggil Google Maps API untuk jarak
   - Hitung tarif kurir internal (jarak × Rp 5.000)
   - Tampilkan opsi GoSend/Grab dari Biteship
4. User pilih metode pengiriman
5. User checkout → order dibuat dengan status "pending"
6. Timer 1 jam dimulai untuk pembayaran

### 2. Payment & Fulfillment
1. Admin menerima notifikasi order baru
2. Admin konfirmasi pembayaran (ubah status ke "paid")
3. Status berubah jadi "processing"
4. Admin proses pengiriman:
   - Jika ojek online: buat order di Biteship
   - Jika kurir internal: assign driver
5. Update status ke "shipping"
6. Setelah sampai, update ke "delivered"

### 3. Auto-Cancel
- Setiap order pending memiliki `expiresAt` (created + 1 jam)
- Sistem otomatis check expired orders
- Order expired diubah statusnya jadi "cancelled"
- Stok produk dikembalikan

## API Endpoints yang Digunakan

### Biteship
- `POST /v1/rates/couriers` - Cek ongkir GoSend/Grab
- `POST /v1/orders` - Buat order pengiriman
- `GET /v1/trackings/{waybill_id}` - Lacak pengiriman

### Google Maps
- `GET /maps/api/distancematrix/json` - Hitung jarak
- `GET /maps/api/place/autocomplete/json` - Autocomplete alamat
- `GET /maps/api/place/details/json` - Detail alamat

## Production Deployment

### Backend Requirements (untuk production)
Untuk production, Anda perlu membuat backend API untuk:
1. **Database**: PostgreSQL/MongoDB untuk menyimpan data
2. **Auth**: JWT authentication untuk admin
3. **Payment Gateway**: Midtrans/Xendit integration
4. **Job Queue**: Redis + BullMQ untuk auto-cancel scheduler
5. **Webhooks**: Handle Biteship webhook untuk tracking update

### Frontend Build
```bash
npm run build
npm run preview
```

## Next Steps untuk Production

1. **Backend API**: Buat REST API dengan Node.js/Express atau Next.js API routes
2. **Database**: Implementasi database schema untuk products, orders, users
3. **Payment Gateway**: Integrasi Midtrans/Xendit untuk pembayaran otomatis
4. **Real-time Updates**: WebSocket untuk live tracking update
5. **Email/SMS Notifications**: Kirim notifikasi ke customer
6. **Admin Authentication**: Login system untuk admin dashboard

## License

MIT License
