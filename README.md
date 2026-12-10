# MiniStock (Angular 22)

เว็บแอปตัวอย่างระบบจัดการสต็อกสินค้า พัฒนาด้วย **Angular 22** แบบ standalone + zoneless ใช้ **Bootstrap 6 (alpha)** และ **Font Awesome 7** โดยข้อมูลสินค้าดึงจาก REST API ภายนอก

> โปรเจคนี้ได้รับการ migration จาก Angular 9 + Bootstrap 4 + jQuery ตามแผนใน [`docs/migration-plan-ng22-bs6.md`](docs/migration-plan-ng22-bs6.md)

## Tech Stack

| ส่วน | รายละเอียด |
|---|---|
| Framework | Angular 22.3.x (standalone components, zoneless, signals) |
| Language | TypeScript 6.0.x (strict mode + strictTemplates) |
| Reactive | RxJS 7.8.x + Angular signals (`toSignal`) |
| UI | Bootstrap 6.0.0-alpha.2 (CSS only), Font Awesome 7.3.x |
| Build | `@angular/build:application` (esbuild/Vite) |
| Unit Test | Vitest + jsdom |
| E2E Test | Playwright (Chromium) |
| Lint | ESLint + angular-eslint |
| Format | Prettier |

## โครงสร้างโปรเจค

```
ministock-angular/
├── e2e/
│   └── smoke.spec.ts             # Playwright smoke tests
├── public/
│   ├── assets/                   # รูปภาพ (logo, carousel, background)
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── app.config.ts         # ApplicationConfig (router, HttpClient)
│   │   ├── app.routes.ts         # Routes ทั้งหมด
│   │   ├── app.component.*       # Root component (<router-outlet>)
│   │   ├── layouts/              # เลย์เอาต์หลัก 3 แบบ
│   │   │   ├── frontend-layout/
│   │   │   ├── backend-layout/       # navbar + sidebar + router-outlet (admin shell)
│   │   │   └── login-register-layout/
│   │   ├── pages/                # หน้าจอต่างๆ
│   │   │   ├── frontend/             # home, about, contact
│   │   │   ├── backend/              # dashboard, product-detail, stock, report, users, setting
│   │   │   └── login-register/
│   │   ├── shared/               # component ที่ใช้ร่วมกัน
│   │   │   ├── frontend/             # header-front, footer-front
│   │   │   └── backend/              # header-backend, footer-backend, sidebar (stub)
│   │   ├── models/
│   │   │   └── product.model.ts
│   │   └── services/
│   │       └── product.service.ts
│   ├── styles/
│   │   ├── _admin.scss           # SB Admin shell styles (scoped .backend-shell)
│   │   └── _compat.scss          # helper classes ที่ Bootstrap 6 ไม่มีแล้ว
│   ├── styles.scss               # global styles
│   ├── index.html
│   └── main.ts                   # bootstrapApplication()
├── angular.json
├── eslint.config.js
├── playwright.config.ts
├── tsconfig*.json
└── package.json
```

## Routes

| Path | Layout | หน้า |
|---|---|---|
| `/` | FrontendLayout | Home (carousel) |
| `/about` | FrontendLayout | About |
| `/contact` | FrontendLayout | Contact |
| `/backend` | BackendLayout | Dashboard (ตารางสินค้าจาก API) |
| `/backend/product/:id` | BackendLayout | Product Detail (เรียก `GET /product/{id}`) |
| `/backend/stock` | BackendLayout | Stock (placeholder) |
| `/backend/report` | BackendLayout | Report (placeholder) |
| `/backend/users` | BackendLayout | Users (placeholder) |
| `/backend/setting` | BackendLayout | Setting (placeholder) |
| `/login` | LoginRegisterLayout | Login / Register |

## Backend Layout (Admin)

navbar/sidebar ของ `/backend` **ไม่ได้อยู่ใน `shared/backend/`** แต่รวมอยู่ใน layout เดียว:

| ส่วน | ไฟล์ / ตำแหน่ง |
|---|---|
| Navbar ด้านบน (brand + ปุ่ม toggle) | `src/app/layouts/backend-layout/backend-layout.component.html` → `<nav id="mainNav">` |
| Sidebar (Dashboard, Charts, Components, ...) | ไฟล์เดียวกัน → `<ul class="navbar-nav navbar-sidenav">` |
| เมนูขวา (Messages, Alerts, Search, Logout) | ไฟล์เดียวกัน → `<ul class="navbar-nav ms-auto">` |
| เนื้อหาที่ route เข้ามา | ไฟล์เดียวกัน → `<router-outlet>` |
| Logic เปิด/ปิด sidebar, dropdown, submenu | `backend-layout.component.ts` (Angular signals) |
| Style | `src/styles/_admin.scss` (global แต่ scope ด้วย `.backend-shell`) |

### Header / Sidebar sizing

- Header สูง **64px** ผ่าน CSS variable `--admin-header-height` ใน `src/styles/_admin.scss`
- Sidebar และ content ใช้ค่า offset เดียวกัน จึงไม่ทับกับ header
- Desktop: header เป็นแถวเดียว, sidebar เริ่มใต้ header, submenu อยู่ใต้เมนูแม่
- Mobile (< 992px): hamburger อยู่ซ้าย กดแล้วเปิด `navbar-collapse`
- `shared/backend/header-backend`, `footer-backend`, `sidebar` เป็น **stub เปล่าๆ ที่ยังไม่ถูกเรียกใช้**

## สิ่งที่ต้องมี

- **Node.js 22.22.3+ / 24.15+ / 26+** ตามข้อกำหนดของ Angular 22 (เครื่องที่พัฒนาใช้ Node 26)
- npm
- Chromium สำหรับ Playwright (เฉพาะการรัน e2e)

> ไม่ต้องใช้ `NODE_OPTIONS=--openssl-legacy-provider` แล้ว เพราะ Angular 22 ใช้ esbuild/Vite ไม่ใช่ webpack 4 แบบ Angular 9

## วิธีรันเมื่อ clone โปรเจค

```bash
# 1. clone โปรเจค
git clone <repository-url>

# 2. เข้าไปในโฟลเดอร์โปรเจค
cd ministock-angular

# 3. ติดตั้ง dependencies
npm install

# 4. (ครั้งแรกเท่านั้น) ติดตั้ง Chromium สำหรับ Playwright
npx playwright install chromium

# 5. รัน dev server
npm start
```

จากนั้นเปิดเบราว์เซอร์ไปที่ **http://localhost:4200/**

### ข้อมูลเข้าสู่ระบบ (เดโม)

- Email: `admin@email.com`
- Password: `1234`

> หน้า `/login` มี debug panel `One Binding` / `Two Binding` แสดงค่าจาก template และ `userData | json` สำหรับการเรียนรู้ — panel นี้จะแสดง password ที่พิมพ์ด้วย จึงไม่ควรใช้ใน production

## คำสั่งที่ใช้บ่อย

| คำสั่ง | ความหมาย |
|---|---|
| `npm start` | รัน dev server ที่ `http://localhost:4200/` |
| `npm run build` | production build (esbuild) |
| `npm run watch` | build แบบ watch (development) |
| `npm test` | รัน unit test ด้วย Vitest |
| `npm run lint` | ตรวจสอบโค้ดด้วย ESLint |
| `npm run e2e` | รัน Playwright e2e (จะเริ่ม dev server ให้อัตโนมัติ) |
| `npm run format` | format โค้ดใน `src/` ด้วย Prettier |

## API ที่ใช้

```
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products
```

เรียกผ่าน `ProductService` ซึ่ง:

- `getProducts()` → `GET /products`
- `getProductById(id)` → `GET /product/{id}` สำหรับหน้า Product Detail
- ขอ response เป็น `text` แล้วดึงเฉพาะ JSON array ออกมา เนื่องจาก API มี PHP deprecation warnings ปนมาก่อน/หลัง JSON
- คืนค่า `Observable<ProductModel[]>` / `Observable<ProductModel | null>` และคืน array ว่างหรือ `null` หาก request หรือ parse ล้มเหลว

> หน้า Product Detail ใช้ `GET /product/{id}` ของ sandbox นี้ (ตัวพิมพ์เล็ก) — ส่วน `GET /api/Product/{id}` (พิมพ์ใหญ่) เป็น route ของ .NET API ในคอร์สใหม่ ซึ่งเป็นคนละ backend
>
> รายละเอียด endpoint, payload, test data และ test cases ของทุก API ดูได้ที่ [`docs/api-spec.md`](docs/api-spec.md)

## หมายเหตุ Bootstrap 6 (alpha)

- Bootstrap 6 ยังเป็น **pre-release** (`6.0.0-alpha.2`) — class/API อาจเปลี่ยนก่อน stable
- ใช้ **CSS อย่างเดียว** ไม่โหลด Bootstrap JS หรือ jQuery; interaction ทั้งหมด (carousel, navbar collapse, dropdown, tabs, sidebar) ทำด้วย Angular signals
- Responsive classes ใช้ prefix-first เช่น `md:col-4`, `md:mt-0`, `lg:d-none`
- Class ที่ถูกถอด/เปลี่ยนใน BS6 (เช่น `btn-primary`, `dropdown-menu`, `text-white`) มี helper รองรับใน `src/styles/_compat.scss`
- Sidebar ต้องมี `#mainNav .navbar-sidenav > .nav-item { display: block; }` เพราะ BS6 ตั้ง `.nav-item { display: flex; }` ซึ่งจะทำให้ submenu ไปลอยข้างๆ แทนที่จะอยู่ใต้เมนูแม่

## Testing

- **Unit test (Vitest):** อยู่ในไฟล์ `*.spec.ts` ข้าง component/service — ใช้ `TestBed` + `provideRouter([])` และ Vitest globals (`describe`, `it`, `expect`, `vi`)
- **E2E (Playwright):** อยู่ใน `e2e/` — ครอบคลุม storefront, carousel (ปุ่ม/indicator), tabs, login (สำเร็จ/ผิด), debug binding, Back to Home, backend shell, admin navbar responsive, header/sidebar layout, submenu ใต้เมนูแม่, placeholder routes, wildcard redirect, Product Detail (โหลด/ไม่พบ/กด View จาก Dashboard), การโหลดสินค้าจาก API จริง และ mocked API ที่มี PHP warnings ปน JSON
