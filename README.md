# Bank Waktu

Aplikasi web pencatatan dan pertukaran waktu, dibangun dengan React + TypeScript + Vite + Convex.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Backend:** Convex (database + API + real-time)

## Struktur Folder

```
src/
  components/   # Komponen reusable (Layout, dll.)
  pages/        # Halaman per route
  App.tsx       # Routing
  main.tsx      # Entry point + ConvexProvider
convex/
  schema.ts     # Definisi tabel database
```

## Routes

| Path | Halaman |
|------|---------|
| `/` | Beranda |
| `/login` | Login (placeholder) |
| `/signup` | Daftar (placeholder) |
| `/dashboard` | Dashboard (placeholder) |

## Convex (Cloud)

Project terhubung ke akun **jinkaka-rayden**:

- **Dashboard:** https://dashboard.convex.dev/t/jinkaka-rayden/bank-waktu-27749
- **Deployment URL:** `https://sleek-seal-615.convex.cloud`

File `.env.local` sudah berisi `VITE_CONVEX_URL` untuk deployment cloud.


```bash
npm install
```

### 2. Hubungkan ke Convex (cloud)

Login ke akun Convex Anda (buka browser saat diminta):

```bash
npx convex login
```

Lalu jalankan backend Convex di terminal terpisah:

```bash
npm run dev:convex
```

Saat pertama kali, pilih **Create new project** atau **Link to existing project** (mis. `bank-waktu`). Perintah ini membuat `.env.local` berisi `VITE_CONVEX_URL`.

> **Catatan:** Jika belum login, Convex akan jalan dalam mode lokal (`http://127.0.0.1:3210`). Itu cukup untuk development awal, tapi untuk sync ke dashboard cloud jalankan `npx convex login` dulu.

### 3. Jalankan frontend

```bash
npm run dev
```

Buka http://localhost:5173

## Langkah Berikutnya

- Fase 2: Convex Auth (login/sign up) + tabel `profiles`
- Fase 3: Convert desain HTML ke komponen React
- Fase 4: Integrasi data real-time
