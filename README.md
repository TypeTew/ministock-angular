# MiniStock (Angular)

เว็บแอปตัวอย่างระบบจัดการสต็อกสินค้า พัฒนาด้วย **Angular 9** ใช้โครงสร้างแบบ 3 เลย์เอาต์ (Frontend / Backend / Login) ร่วมกับ Bootstrap 4 และ Font Awesome โดยข้อมูลสินค้าดึงจาก REST API ภายนอก

> โปรเจคนี้เป็นโปรเจคแนวเรียนรู้/เดโม ไม่ใช่ระบบ production จริง

## Tech Stack

| ส่วน | รายละเอียด |
|---|---|
| Framework | Angular 9.0.6 |
| Language | TypeScript ~3.7.5 |
| Reactive | RxJS ~6.5.4 |
| UI | Bootstrap 4.4.1 (CDN), Font Awesome 5 (npm) + 4.7 (CDN) |
| HTTP | `HttpClientModule` + `ProductService` |
| Unit Test | Karma + Jasmine |
| E2E Test | Protractor |
| Lint | TSLint + codelyzer |

## โครงสร้างโปรเจค

```
ministock-angular/
├── e2e/                          # เทสต์ end-to-end (Protractor)
│   ├── protractor.conf.js
│   └── src/
│       ├── app.e2e-spec.ts
│       └── app.po.ts
├── src/
│   ├── app/
│   │   ├── app.module.ts         # NgModule หลัก (รวมทุก component)
│   │   ├── app-routing.module.ts # Route ทั้งหมดของแอป
│   │   ├── app.component.ts/html # Root component (<router-outlet>)
│   │   ├── layouts/              # เลย์เอาต์หลัก 3 แบบ
│   │   │   ├── frontend-layout/      # header + router-outlet + footer
│   │   │   ├── backend-layout/       # navbar/sidebar แบบ SB Admin
│   │   │   └── login-register-layout/
│   │   ├── pages/                # หน้าจอต่างๆ
│   │   │   ├── frontend/             # home (carousel), about, contact
│   │   │   ├── backend/              # dashboard, stock, report, users, setting
│   │   │   └── login-register/       # ฟอร์ม login/register (tab)
│   │   ├── shared/               # component ที่ใช้ร่วมกัน
│   │   │   ├── frontend/             # header-front, footer-front
│   │   │   └── backend/              # header-backend, footer-backend, sidebar
│   │   ├── models/
│   │   │   └── product.model.ts      # Model ของสินค้า
│   │   └── services/
│   │       └── product.service.ts    # Service ดึงข้อมูลจาก API
│   ├── assets/                   # รูปภาพ (logo, carousel)
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   ├── index.html                # โหลด Bootstrap/jQuery/Popper ผ่าน CDN
│   ├── main.ts
│   ├── polyfills.ts
│   ├── styles.scss               # Global styles + Font Awesome
│   └── test.ts
├── angular.json
├── karma.conf.js
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
└── tslint.json
```

## Routes

| Path | Layout | หน้า |
|---|---|---|
| `/` | FrontendLayout | Home (carousel) |
| `/about` | FrontendLayout | About |
| `/contact` | FrontendLayout | Contact |
| `/backend` | BackendLayout | Dashboard (ตารางสินค้าจาก API) |
| `/login` | LoginRegisterLayout | Login / Register |

## วิธีรันเมื่อ clone โปรเจค

### สิ่งที่ต้องมี

- **Node.js 18 ขึ้นไป** (แนะนำ 20/22 LTS) — สคริปต์ npm ตั้งค่า `NODE_OPTIONS=--openssl-legacy-provider` ให้อัตโนมัติแล้ว เพื่อให้ Angular 9 ทำงานบน Node รุ่นใหม่ได้
- npm (ติดมากับ Node.js)

> โปรเจคนี้ใช้ Angular 9 ซึ่งเดิมรองรับแค่ Node รุ่นเก่า แต่ได้เพิ่ม workaround ไว้ในสคริปต์ npm แล้ว จึงรันบน Node 18+ ได้เลย

### ขั้นตอน

```bash
# 1. clone โปรเจค
git clone <repository-url>

# 2. เข้าไปในโฟลเดอร์โปรเจค
cd ministock-angular

# 3. ติดตั้ง dependencies
npm install

# 4. รัน dev server
npm start
```

จากนั้นเปิดเบราว์เซอร์ไปที่ **http://localhost:4200/** — แอปจะ reload อัตโนมัติเมื่อแก้ไขไฟล์

### ข้อมูลเข้าสู่ระบบ (เดโม)

หน้า `/login` ใช้ข้อมูลเช็คแบบ hardcode:

- Email: `admin@email.com`
- Password: `1234`

## คำสั่งที่ใช้บ่อย

| คำสั่ง | ความหมาย |
|---|---|
| `npm start` | รัน dev server ที่ `http://localhost:4200/` |
| `npm run build` | build ลงโฟลเดอร์ `dist/` |
| `npm run build -- --prod` | build แบบ production |
| `npm test` | รัน unit test ผ่าน Karma |
| `npm run lint` | ตรวจสอบโค้ดด้วย TSLint |
| `npm run e2e` | รัน e2e test ผ่าน Protractor |
| `ng generate component component-name` | สร้าง component ใหม่ |

## API ที่ใช้

ดึงรายการสินค้าจาก:

```
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products
```

เรียกผ่าน `ProductService.getProducts()` (ไฟล์ `src/app/services/product.service.ts`)

## หมายเหตุเรื่อง Node เวอร์ชันใหม่

Angular 9 ใช้ webpack 4 ซึ่งไม่รองรับ OpenSSL 3 ของ Node 17+ สคริปต์ `npm start`, `npm run build`, `npm test` และ `npm run e2e` ตั้งค่า `NODE_OPTIONS=--openssl-legacy-provider` ให้อัตโนมัติผ่าน `cross-env` แล้ว จึงรันได้เลยโดยไม่ต้องตั้งค่าอะไรเพิ่ม

ถ้ารัน Angular CLI ตรงๆ (เช่น `npx ng serve`) ให้ตั้งค่า environment variable เองก่อน:

**PowerShell (Windows):**

```powershell
$env:NODE_OPTIONS="--openssl-legacy-provider"
npx ng serve
```

**Command Prompt (Windows):**

```cmd
set NODE_OPTIONS=--openssl-legacy-provider
npx ng serve
```

**macOS / Linux:**

```bash
export NODE_OPTIONS=--openssl-legacy-provider
npx ng serve
```

## สถานะโปรเจค

- หน้า Frontend (home, about, contact) และหน้า Login/Register ใช้งานได้
- หน้า Backend Dashboard แสดงตารางสินค้าจาก API ได้
- หน้า Stock, Report, Users, Setting ยังเป็น placeholder
- ระบบ Login ยังเป็น mock ไม่มี AuthService / token / route guard
