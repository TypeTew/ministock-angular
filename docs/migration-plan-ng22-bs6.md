# แผนการ Migration โปรเจค `ministock-angular` สู่ Angular 22 และ Bootstrap 6

> [!IMPORTANT]
> **สรุปสถานะเวอร์ชันปลายทาง (ตรวจสอบล่าสุด ธ.ค. 2026):**
> - **Angular 22 (`22.3.x`)**: **Stable แล้ว** (เปิดตัว 3 มิ.ย. 2026) รองรับ Node.js `^22.22.3 || ^24.15.0 || ^26.0.0` (เครื่องนี้มี Node `v26.15.0` ใช้ได้ทันที), TypeScript `>=6.0.0 <6.1.0`, RxJS `^6.5.3 || ^7.4.0`
> - **Bootstrap 6 (`6.0.0-alpha.2`)**: **ยังอยู่ในสถานะ Alpha Pre-release (ยังไม่ Stable)** (`alpha.1` ต.ค. 2026, `alpha.2` 23 พ.ย. 2026) — เวอร์ชัน Stable ล่าสุดสำหรับ Production คือ **Bootstrap `5.3.9` (Active LTS)**

---

## 1. ภาพรวมสภาพโปรเจคปัจจุบัน (Audit Summary)

โปรเจคนี้เป็น Angular 9.0.6 แบบ Single NgModule ที่มีขนาดกะทัดรัด (18 components โดย 7 ตัวเป็น stub เปล่าๆ ยังไม่ถูกใช้งาน, 1 service, 1 model, 3 layouts) แต่มี Tech Debt จากยุค Webpack 4 / TSLint / Protractor / Bootstrap 4 + jQuery ค้างอยู่หลายจุด

| หมวดหมู่ | สถานะปัจจุบัน | เป้าหมายใหม่ | ผลกระทบ |
| :--- | :--- | :--- | :--- |
| **Angular Core & CLI** | `~9.0.6` (`@angular-devkit/build-angular`) | `^22.3.x` (`@angular/build:application` esbuild/Vite) | สูง (เปลี่ยน Builder, Standalone, Zoneless, OnPush default) |
| **TypeScript / RxJS** | TS `~3.7.5`, RxJS `~6.5.4`, `tslib ^1.10.0` | TS `~6.0.x`, RxJS `~7.8.x`, `tslib ^2.x` | สูง (Strict mode + typed models) |
| **Change Detection** | Zone.js `~0.10.2` (Eager/Default) | **Zoneless + `OnPush` default** (Angular 22) | สูง (ต้องเปลี่ยน `dashboard` ให้ใช้ Signals / `httpResource` / `async` pipe) |
| **Linting & Testing** | TSLint `~5.18`, Karma `~4.3`, Protractor `~5.4` | **ESLint (`angular-eslint`)**, **Vitest**, ลบ Protractor (หรือใช้ Playwright) | กลาง-สูง (ทุก `.spec.ts` ใช้ `async()` ที่ถูกลบแล้ว) |
| **Bootstrap & JS** | BS `4.4.1` (CDN + npm ไม่ใช้), jQuery `3.4.1`, Popper `1.16` | **BS `5.3.9` (แนะนำ)** หรือ **BS `6.0.0-alpha.2`** (ลบ jQuery) | สูง (BS5 เปลี่ยน `data-bs-*`/`ms-`/`me-`; BS6 เปลี่ยนเป็น prefix `.lg:col-6`, ESM-only, `@floating-ui/dom`) |
| **Font Awesome** | โหลดซ้ำ 2 เวอร์ชัน: FA `4.7.0` (CDN) + FA `5.13.0` (npm `~` import) | รวมเหลือเวอร์ชันเดียว (FA `6.x` หรือ `7.x` ผ่าน npm CSS) | กลาง (`~` import ใน Sass พังบน esbuild) |
| **Node.js / Scripts** | `cross-env NODE_OPTIONS=--openssl-legacy-provider` | ลบ `cross-env` ทิ้งได้เลย (เครื่องใช้ Node `v26.15.0`) | ต่ำ |

---

## 2. กลยุทธ์ที่แนะนำ (Strategic Decisions)

### 2.1 Angular 9 → 22: แนะนำ **Fresh Scaffold + Port Code** แทน `ng update` 13 ขั้น
- `ng update` รองรับทีละ 1 Major Version (`9→10→11→...→22` = **13 รอบ**) ต้องสลับ Node.js และ TypeScript หลายรอบ และสุดท้ายยังทิ้งซาก config เก่า (Webpack, Karma, TSLint, Protractor, NgModule) ไว้ต้องมาไล่ลบทีหลัง
- โปรเจคนี้มีไฟล์โค้ดจริงแค่ **11 components + 1 service + 1 model + 1 routing** การสร้างโครงสร้าง Angular 22 ใหม่สะอาดๆ (ได้ esbuild, Vitest, Standalone, Zoneless, TS 6.0 ทันที) แล้วย้าย/ปรับโค้ดเข้ามา จะเร็ว ปลอดภัย และสะอาดกว่ามาก

### 2.2 Bootstrap 4 → 6: เลือก 1 ใน 2 แนวทาง

> [!WARNING]
> **ข้อควรระวังของ Bootstrap 6 (`v6.0.0-alpha.2`):**
> 1. **ยังเป็น Alpha** — API และชื่อ class ยังอาจเปลี่ยนได้อีกก่อน stable
> 2. **Browser Support Floor สูงมาก (Zero Fallbacks)** — รองรับเฉพาะ **Chrome/Edge >= 138, Firefox >= 147, Safari >= 26** (ใช้ `oklch()`, `light-dark()`, `color-mix()`, native CSS `gap`)
> 3. **HTML Rewrite ครั้งใหญ่** — Responsive class เปลี่ยนเป็นแบบ Tailwind prefix-first เช่น `.col-lg-6` → `.lg:col-6`, `.d-md-none` → `.md:d-none`, `.mr-lg-2` → `.lg:me-2`
> 4. **ESM-Only JS** — ตัด UMD bundle และ `window.bootstrap` ออกทั้งหมด และเปลี่ยน Popper เป็น `@floating-ui/dom`

| แนวทาง | เวอร์ชัน | เหมาะสำหรับ |
| :--- | :--- | :--- |
| **Option A (แนะนำสำหรับ Production)** | **Bootstrap `5.3.9` (Stable LTS)** | งานจริงที่ต้องการความเสถียร, ลบ jQuery, รองรับเบราว์เซอร์กว้าง, และพร้อมไปต่อ BS6 เมื่อออก stable |
| **Option B (Bleeding-edge / ทดลอง)** | **Bootstrap `6.0.0-alpha.2` (`bootstrap@next`)** | ต้องการทดลองฟีเจอร์ใหม่ของ BS6 เต็มรูปแบบ (ESM, `@floating-ui/dom`, prefix utilities) และรับความเสี่ยงจาก Alpha ได้ |

---

## 3. แผนผังลำดับขั้นการ Migration (Roadmap)

```mermaid
flowchart TD
    P0["Phase 0: เตรียมการ & ตัดสินใจ<br/>(Git branch, เลือก BS 5.3 vs 6-alpha, จัดการ 7 Stubs)"]
    P1["Phase 1: โครงสร้าง Angular 22 & Tooling<br/>(package.json, angular.json esbuild, TS 6.0, ลบ TSLint/Protractor/Karma)"]
    P2["Phase 2: ปรับโค้ด Angular 22<br/>(Standalone, Zoneless + Signals, provideHttpClient, Strict TS, @for)"]
    P3["Phase 3: อัปเกรด Bootstrap & UI<br/>(ลบ jQuery/Popper, แก้ Templates & SB Admin SCSS, รวม Font Awesome)"]
    P4["Phase 4: แก้ Bugs เดิม + Tests + Verify<br/>(Vitest, ESLint, แก้ backend-layout router-outlet, Smoke Test)"]

    P0 --> P1 --> P2 --> P3 --> P4
```

---

## 4. รายละเอียดงานแต่ละ Phase (Step-by-Step Plan)

### Phase 0: เตรียมการก่อนเริ่ม (Preparation)
1. **Commit หรือสร้าง Branch แยก** (ปัจจุบันมีไฟล์ค้างแก้ไขใน `package.json`, `package-lock.json`, `README.md`, `AGENTS.md`) เช่น `git checkout -b feat/migrate-ng22-bs6`
2. **ตัดสินใจ 3 เรื่องสำคัญก่อนลงมือ:**
   - เลือก Bootstrap **Option A (`5.3.9` LTS)** หรือ **Option B (`6.0.0-alpha.2`)**
   - 7 Component ที่ยังเป็นแค่ stub (`<p>... works!</p>`): [`stock`](../src/app/pages/backend/stock/stock.component.ts), [`report`](../src/app/pages/backend/report/report.component.ts), [`users`](../src/app/pages/backend/users/users.component.ts), [`setting`](../src/app/pages/backend/setting/setting.component.ts), [`sidebar`](../src/app/shared/backend/sidebar/sidebar.component.ts), [`header-backend`](../src/app/shared/backend/header-backend/header-backend.component.ts), [`footer-backend`](../src/app/shared/backend/footer-backend/footer-backend.component.ts) — จะ **เก็บไว้และแปลงเป็น Standalone** หรือ **ลบทิ้ง**?
   - ต้องการเพิ่ม **Playwright** แทน Protractor หรือไม่ (หรือใช้แค่ Unit Test ด้วย Vitest)

---

### Phase 1: ยกระดับ Angular 22 Foundation & Build Tooling

#### 1.1 อัปเดต [package.json](../package.json)
- **อัปเกรด Dependencies:**
  - `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/router` → `^22.3.0`
  - `rxjs` → `~7.8.2`, `tslib` → `^2.8.0`
  - `@angular/cli`, `@angular/build`, `@angular/compiler-cli` → `^22.3.0`
  - `typescript` → `~6.0.0`
- **ลบออก (Removed / Unused):**
  - `@angular/animations` (ไม่ได้ใช้งานในโปรเจค และ deprecated แล้ว)
  - `@angular/platform-browser-dynamic` (ไม่จำเป็นเมื่อใช้ `bootstrapApplication`)
  - `@angular-devkit/build-angular` (แทนด้วย `@angular/build`)
  - `zone.js` (หากไป Zoneless เต็มรูปแบบ ซึ่งเป็นค่าเริ่มต้นใน Angular 21/22)
  - `cross-env` และลบ `NODE_OPTIONS=--openssl-legacy-provider` ออกจาก npm scripts (`start`, `build`, `test`, `e2e`)
  - TSLint stack: `tslint`, `codelyzer` → แทนด้วย `eslint`, `angular-eslint`, `typescript-eslint`
  - Protractor stack: `protractor`, `ts-node`, `@types/jasminewd2`, `jasmine-spec-reporter`
  - Karma stack: `karma`, `karma-chrome-launcher`, `karma-coverage-istanbul-reporter`, `karma-jasmine`, `karma-jasmine-html-reporter`, `jasmine-core`, `@types/jasmine` → แทนด้วย `vitest`, `jsdom` (ผ่าน `@angular/build:unit-test`)

#### 1.2 ปรับปรุง [angular.json](../angular.json)
- **แก้จุดพังก่อนอื่น:** ลบ JSON block comment ที่ไม่ถูกต้องตามมาตรฐานใน [`angular.json:31`](../angular.json#L31) (`/*"node_modules/bootstrap/dist/css/bootstrap.min.css",*/`)
- เปลี่ยน Builder จาก `@angular-devkit/build-angular:browser` → **`@angular/build:application`**
  - เปลี่ยน `main` → `browser`, ลบ `aot`, `vendorChunk`, `buildOptimizer`, `extractCss`
  - เพิ่ม `development` configuration และ `defaultConfiguration`
  - เปลี่ยน `browserTarget` → `buildTarget` ใน `serve` และ `extract-i18n`
- ลบ target `lint` (tslint), `e2e` (protractor) และ property `"defaultProject"`
- เปลี่ยน target `test` เป็น `@angular/build:unit-test` (Vitest)
- **Style Budget Warning:** [`backend-layout.component.scss`](../src/app/layouts/backend-layout/backend-layout.component.scss) มีขนาด **13.6 KB (512 บรรทัด)** ซึ่งจะเกิน budget เริ่มต้น (`4kB`/`8kB`) → ควรย้าย SB Admin layout styles ไปไฟล์ global stylesheet (ซึ่งช่วยแก้บั๊ก ViewEncapsulation ไปพร้อมกันด้วย!) หรือปรับ budget

#### 1.3 ลบไฟล์ config โบราณและอัปเดต TypeScript Config
- **ลบไฟล์:** [`src/polyfills.ts`](../src/polyfills.ts), [`src/test.ts`](../src/test.ts), [`karma.conf.js`](../karma.conf.js), [`tslint.json`](../tslint.json), `browserslist`, และโฟลเดอร์ `e2e/` ทั้งหมด
- **อัปเดต [`tsconfig.json`](../tsconfig.json), [`tsconfig.app.json`](../tsconfig.app.json), [`tsconfig.spec.json`](../tsconfig.spec.json):**
  - เปิด `"strict": true`, `"strictTemplates": true`, `"strictInjectionParameters": true`, `"strictInputAccessModifiers": true`
  - อัปเดต `target: "ES2022"`, `module: "preserve"`, `moduleResolution: "bundler"` (ค่ามาตรฐาน Angular 22 / esbuild)
  - ลบ `"src/polyfills.ts"` ออกจาก `files` ใน `tsconfig.app.json` และ `tsconfig.spec.json`

---

### Phase 2: ปรับสถาปัตยกรรมโค้ดเป็น Angular 22 (Modernization)

#### 2.1 ย้ายจาก `AppModule` → Standalone + `bootstrapApplication()`
- สร้าง `src/app/app.config.ts` ใช้ `ApplicationConfig` พร้อม:
  - `provideRouter(routes)` (แทน `RouterModule.forRoot`)
  - `provideHttpClient(withFetch())` (แทน `HttpClientModule` ที่ deprecated)
  - Zoneless change detection (default ใน Angular 22; ไม่ต้องโหลด `zone.js`)
- อัปเดต [`src/main.ts`](../src/main.ts) ให้ใช้ `bootstrapApplication(AppComponent, appConfig)` และลบ `enableProdMode()` (CLI จัดการให้อัตโนมัติ)
- เปลี่ยน [`app-routing.module.ts`](../src/app/app-routing.module.ts) → `src/app/app.routes.ts` (export `const routes: Routes = [...]`) และสามารถลบ [`src/app/app.module.ts`](../src/app/app.module.ts) ได้เลย
- แปลงทุก Component ให้เป็น **Standalone** (ใน Angular 19+ `standalone: true` เป็น default) โดยใส่ `imports: [...]` เฉพาะที่ใช้จริง:
  - [`AppComponent`](../src/app/app.component.ts): `imports: [RouterOutlet]`
  - [`FrontendLayoutComponent`](../src/app/layouts/frontend-layout/frontend-layout.component.ts): `imports: [HeaderFrontComponent, RouterOutlet, FooterFrontComponent]`
  - [`BackendLayoutComponent`](../src/app/layouts/backend-layout/backend-layout.component.ts): `imports: [RouterOutlet, RouterLink]` (แก้จากการ hardcode `<app-dashboard>`)
  - [`LoginRegisterLayoutComponent`](../src/app/layouts/login-register-layout/login-register-layout.component.ts): `imports: [RouterOutlet]`
  - [`HeaderFrontComponent`](../src/app/shared/frontend/header-front/header-front.component.ts): `imports: [RouterLink, RouterLinkActive]`
  - [`DashboardComponent`](../src/app/pages/backend/dashboard/dashboard.component.ts): `imports: [RouterLink, SlicePipe]`
  - [`LoginRegisterComponent`](../src/app/pages/login-register/login-register.component.ts): `imports: [FormsModule, RouterLink, JsonPipe]` (และลบ debug binding ที่ไม่จำเป็น)

#### 2.2 แก้ TypeScript Strict Mode & Zoneless/OnPush Reactivity (จุดสำคัญมาก!)
> [!CAUTION]
> ใน Angular 22 ค่าเริ่มต้นคือ **Zoneless + `ChangeDetectionStrategy.OnPush`**
> โค้ดเดิมใน [`dashboard.component.ts:18-21`](../src/app/pages/backend/dashboard/dashboard.component.ts#L18-L21) ที่เขียน `this.api.getProducts().subscribe((data) => { this.dataProduct = data; })` จะ **ไม่ re-render ตารางสินค้า** บน Zoneless/OnPush หากไม่เปลี่ยนเป็น Signal!

รายการที่ต้องแก้ในไฟล์ TS:
1. **[`src/app/models/product.model.ts`](../src/app/models/product.model.ts#L1-L12):**
   - เปลี่ยนเป็น `export interface ProductModel` (หรือใส่ค่าเริ่มต้นทุก property เพื่อผ่าน `strictPropertyInitialization`) และเติม semicolon บรรทัด 11
2. **[`src/app/services/product.service.ts`](../src/app/services/product.service.ts#L1-L28):**
   - แก้ return type ของ `getProducts()` จาก `Observable<ProductModel>` → **`Observable<ProductModel[]>`** (และ `this.http.get<ProductModel[]>(...)`)
   - ลบ `httpOptions` ที่ไม่ได้ใช้ (หรือเก็บไว้ใช้กับ POST/PUT ในอนาคต) และใช้ `inject(HttpClient)` หรือ constructor injection
3. **[`src/app/pages/backend/dashboard/dashboard.component.ts`](../src/app/pages/backend/dashboard/dashboard.component.ts#L1-L24):**
   - เปลี่ยน `dataProduct: any = []` เป็น Signal เช่น `dataProduct = signal<ProductModel[]>([])` หรือใช้ `toSignal(this.api.getProducts(), { initialValue: [] })` หรือ `httpResource<ProductModel[]>(...)` (stable ใน Angular 22!) เพื่อให้ทำงานสมบูรณ์กับ Zoneless + `OnPush`
   - ลบ `console.log(data)` ออก
4. **[`src/app/pages/login-register/login-register.component.ts`](../src/app/pages/login-register/login-register.component.ts#L34):**
   - แก้ `==` → `===` ใน `submitLogin()` และระบุ type ชัดเจนให้ `userData`

#### 2.3 ปรับ Template Syntax สำหรับ Angular 22
- **[`dashboard.component.html:89`](../src/app/pages/backend/dashboard/dashboard.component.html#L89):** เปลี่ยน `*ngFor="let p of dataProduct"` (deprecated ใน v20) → Control Flow ใหม่:
  ```html
  @for (p of dataProduct(); track p.id) {
    <tr>...</tr>
  }
  ```
- **[`footer-front.component.html:10,71`](../src/app/shared/frontend/footer-front/footer-front.component.html#L10):** Escape เครื่องหมาย `@` ในข้อความธรรมดา (`info&#64;example.com`, `Copyright &#64;2017`) เพื่อไม่ให้ชนกับ Angular Control Flow parser (`@if`/`@for`)
- **[`backend-layout.component.html:175`](../src/app/layouts/backend-layout/backend-layout.component.html#L175):** เปลี่ยน `<app-dashboard></app-dashboard>` → `<router-outlet></router-outlet>` (และแก้ `routerLink ="/login"` บรรทัด 167 เอาช่องว่างออก)
- **[`home.component.html:12`](../src/app/pages/frontend/home/home.component.html#L12):** เติมช่องว่างระหว่าง `src="assets/food2.png"` กับ `alt="Second slide"`
- **[`login-register.component.html:30,57,61,76`](../src/app/pages/login-register/login-register.component.html#L24-L76):**
  - ลบ duplicate `id="password" id="password"` (บรรทัด 30) และแยก id ของฟอร์ม Register (`regEmail`, `regPassword`) ไม่ให้ซ้ำกับ Login
  - แก้ `routerLink=""` บรรทัด 76 → `routerLink="/"` (เดิมเป็น relative path ใต้ `/login`)

---

### Phase 3: ยกระดับ Bootstrap 4 → Bootstrap 5.3.9 หรือ Bootstrap 6 (Alpha)

#### 3.1 จัดการ Assets & ลบ jQuery / Popper v1 / Font Awesome ซ้ำซ้อน
1. **[`src/index.html`](../src/index.html#L9-L16):**
   - **ลบ CDN เก่าทั้งหมดออก:** Bootstrap 4.4.1 CSS/JS, jQuery 3.4.1 slim, Popper 1.16.0, Font Awesome 4.7.0
   - **หากเลือก Option A (Bootstrap `5.3.9`):** ติดตั้ง `bootstrap@^5.3.9` ผ่าน npm และเพิ่ม `node_modules/bootstrap/dist/css/bootstrap.min.css` ใน `angular.json` `styles` + `node_modules/bootstrap/dist/js/bootstrap.bundle.min.js` ใน `scripts` (รวม Popper v2 แล้ว ไม่ต้องใช้ jQuery)
   - **หากเลือก Option B (Bootstrap `6.0.0-alpha.2`):** ติดตั้ง `bootstrap@next` และ `@floating-ui/dom` ผ่าน npm; โหลด CSS ผ่าน `angular.json` หรือ Sass `@use 'bootstrap';` และ **import JS component แบบ ESM ใน TypeScript** (เช่น `import { Collapse, Dropdown, Carousel, Tab } from 'bootstrap';`) เพราะ BS6 ตัด UMD bundle และ `window.bootstrap` ออกแล้ว
2. **[`src/styles.scss`](../src/styles.scss#L1-L5) & Font Awesome:**
   - ลบ tilde `~` imports (`~@fortawesome/fontawesome-free/...`) ซึ่ง **ไม่ทำงานบน esbuild**
   - อัปเกรด `@fortawesome/fontawesome-free` เป็นเวอร์ชันล่าสุด (`^6.7.x` หรือ `^7.x`) แล้ว import CSS โดยตรงใน `angular.json` (`node_modules/@fortawesome/fontawesome-free/css/all.min.css`)
   - แก้ชื่อไอคอน FA 4 ที่พังใน templates:
     - [`backend-layout.component.html:18`](../src/app/layouts/backend-layout/backend-layout.component.html#L18): `fa-area-chart` → `fa-chart-area`
     - [`dashboard.component.html:63`](../src/app/pages/backend/dashboard/dashboard.component.html#L63): `fa-support` → `fa-life-ring`
     - [`footer-front.component.html:8-10`](../src/app/shared/frontend/footer-front/footer-front.component.html#L8-L10): `fa fa-*` (และ typo `fa fa fa-envelope`) → `fas fa-*`
     - [`backend-layout.component.scss:80,126`](../src/app/layouts/backend-layout/backend-layout.component.scss#L80): อัปเดต `font-family: 'FontAwesome'` → `'Font Awesome 6 Free'` + `font-weight: 900`

#### 3.2 ตารางเปลี่ยน Class & Data Attributes รายไฟล์ (BS4 → BS5.3 และ BS6)

| ไฟล์ | ของเดิม (Bootstrap 4) | Option A: Bootstrap 5.3.9 | Option B: เพิ่มเติมสำหรับ Bootstrap 6 |
| :--- | :--- | :--- | :--- |
| **[`header-front.component.html`](../src/app/shared/frontend/header-front/header-front.component.html)** | `data-toggle="collapse"` `data-target="#collapsibleNavId"` (`:4`)<br>`mr-auto` (`:9`), `ml-auto` (`:20`)<br>`d-lg-none`, `mt-lg-0` (ไม่ตรงกับ `navbar-expand-md`) | `data-bs-toggle="collapse"` `data-bs-target="#collapsibleNavId"`<br>`me-auto`, `ms-auto`<br>แก้เป็น `d-md-none`, `mt-md-0` | เปลี่ยน responsive prefix:<br>`md:d-none`, `md:mt-0` (และ init `Collapse` แบบ ESM) |
| **[`home.component.html`](../src/app/pages/frontend/home/home.component.html)** | `data-ride="carousel"` `data-interval="3000"` (`:1`)<br>`<ol>` + `<li data-target data-slide-to>` (`:2-6`)<br>`<a href="#carouselId" data-slide="prev\|next">` (`:18,22`)<br>`sr-only` (`:20,24`) | `data-bs-ride="carousel"` `data-bs-interval="3000"`<br>`<div class="carousel-indicators">` + `<button data-bs-target data-bs-slide-to>`<br>`<button data-bs-target="#carouselId" data-bs-slide="prev\|next">`<br>`visually-hidden` + เพิ่ม `d-block w-100` บน `<img>` | Init `Carousel` แบบ ESM (ใน Angular component `afterNextRender`) |
| **[`about.component.html`](../src/app/pages/frontend/about/about.component.html)** & **[`contact.component.html`](../src/app/pages/frontend/contact/contact.component.html)** | `<div class="jumbotron">` (ถูกลบใน BS5) | `<div class="p-5 mb-4 bg-body-tertiary rounded-3">` (หรือ `mb-0` ใน contact) | ใช้ utility + CSS tokens ของ BS6 |
| **[`login-register.component.html`](../src/app/pages/login-register/login-register.component.html)** | `data-toggle="pill"` (`:9,14`, บน `nav-tabs`)<br>`form-group` ×6 (`:24,29,52,56,60,64`) | `data-bs-toggle="tab"` (หรือทำ tab state ด้วย Angular Signal แทน Bootstrap JS!)<br>`mb-3` ×6 | หากจัดการ Tab state ด้วย Angular Signal จะไม่ต้องพึ่ง BS JS plugin เลย (รองรับทั้ง BS5/BS6) |
| **[`dashboard.component.html`](../src/app/pages/backend/dashboard/dashboard.component.html)** | `mr-5` ×4 (`:17,33,49,65`)<br>`float-left` ×4 / `float-right` ×4 (`:20-69`)<br>`o-hidden` ×4 (`:12,28,44,60`)<br>`<ol class="breadcrumb">` (BS5 เอาพื้นหลัง/padding ออก)<br>`col-xl-3 col-sm-6` | `me-5` ×4<br>`float-start` / `float-end`<br>`overflow-hidden` ×4<br>`breadcrumb bg-body-tertiary p-3 rounded`<br>`col-xl-3 col-sm-6` | เปลี่ยน grid prefix:<br>`xl:col-3 sm:col-6` |
| **[`backend-layout.component.html`](../src/app/layouts/backend-layout/backend-layout.component.html)** | `data-toggle` / `data-target` / `data-placement` / `data-parent` (collapse, dropdown, tooltip, modal)<br>`navbar-toggler-right` (`:5`), `ml-auto` (`:76`), `mr-lg-2` (`:78,112,155`)<br>`badge-pill badge-primary\|warning` (`:81,115`)<br>`float-right` ×6, `form-inline` (`:155`)<br>`<span class="input-group-append">` (`:158`) | เปลี่ยนเป็น `data-bs-*` (ย้าย `data-bs-parent` ไปใส่ที่ `<ul class="collapse">` แทน `<a>`)<br>ลบ `navbar-toggler-right`, ใช้ `ms-auto`, `me-lg-2`<br>`rounded-pill text-bg-primary\|warning`<br>`float-end` ×6, `d-flex`<br>ลบ wrapper `.input-group-append` (วาง `<button>` ใน `.input-group` ตรงๆ)<br>ลบ `data-toggle="modal" data-target="#exampleModal"` ที่ไม่มี modal จริงออก | เปลี่ยน responsive prefix:<br>`lg:me-2`, `lg:d-none` ฯลฯ และ init `Dropdown`/`Collapse` ด้วย ESM หรือ Angular Signal state |
| **[`backend-layout.component.scss`](../src/app/layouts/backend-layout/backend-layout.component.scss)** | `:136` `.nav-item.dropdown.show > .nav-link:after` (BS5 ย้าย `.show` ไปอยู่บน `.nav-link.show`)<br>`:466-482` `.card-columns` (ถูกลบ)<br>ViewEncapsulation บล็อก styles สำหรับ child `dashboard` & `body.sidenav-toggled` | อัปเดต selector เป็น `.nav-item.dropdown > .nav-link.show:after`<br>ลบ `.card-columns`<br>ย้าย SB Admin layout styles ไป global SCSS หรือแยกเฉพาะส่วน (และแก้ปุ่ม `#sidenavToggler` ด้วย Angular Signal แทน `body` class) | อัปเดต `@use` แทน `@import` หากอ้างอิง Bootstrap Sass และเช็ค `data-bs-theme="dark"` แทน `.navbar-dark` |
| **[`footer-front.component.html`](../src/app/shared/frontend/footer-front/footer-front.component.html)** | Grid class ซ้ำซ้อน (`col-sm-4 col-md col-sm-4 col-12 col`) | ทำความสะอาดเป็น `col-12 col-sm-6 col-md-3` | เปลี่ยนเป็น `col-12 sm:col-6 md:col-3` |

---

### Phase 4: แก้ไข Tests, Linting และตรวจสอบความถูกต้อง (Verification)

1. **ย้าย Unit Tests ทั้งหมด (18 ไฟล์ + เพิ่ม `product.service.spec.ts`) สู่ Angular 22 + Vitest:**
   - ลบ `async()` จาก `@angular/core/testing` (ถูกลบตั้งแต่ Angular 12) ในทุกไฟล์ `*.spec.ts` → ใช้ native `async () => { await TestBed.configureTestingModule(...).compileComponents(); }`
   - แทนที่ `RouterTestingModule` ใน [`app.component.spec.ts`](../src/app/app.component.spec.ts) ด้วย `provideRouter([])`
   - ซ่อม Unit Tests ทั้ง 7 ไฟล์ที่พังอยู่เดิม:
     - [`app.component.spec.ts`](../src/app/app.component.spec.ts): ลบ test เช็ค `.content span` เก่าของ CLI template
     - [`dashboard.component.spec.ts`](../src/app/pages/backend/dashboard/dashboard.component.spec.ts): เพิ่ม `provideHttpClient()`, `provideHttpClientTesting()`, `provideRouter([])`
     - [`login-register.component.spec.ts`](../src/app/pages/login-register/login-register.component.spec.ts): เพิ่ม `provideRouter([])`
     - [`frontend-layout.component.spec.ts`](../src/app/layouts/frontend-layout/frontend-layout.component.spec.ts), [`backend-layout.component.spec.ts`](../src/app/layouts/backend-layout/backend-layout.component.spec.ts), [`login-register-layout.component.spec.ts`](../src/app/layouts/login-register-layout/login-register-layout.component.spec.ts), [`header-front.component.spec.ts`](../src/app/shared/frontend/header-front/header-front.component.spec.ts): เพิ่ม `provideRouter([])` (และ mock HTTP เมื่อจำเป็น)
   - สร้าง `src/app/services/product.service.spec.ts` ทดสอบ `getProducts()`
2. **ติดตั้ง ESLint (`angular-eslint`)** แทน `tslint.json`
3. **อัปเดต [`AGENTS.md`](../AGENTS.md)** ให้สอดคล้องกับโครงสร้าง Angular 22 + Bootstrap ใหม่
4. **Checklist การตรวจสอบก่อนปิดงาน:**
   - [ ] `npm run build` (Production build) ผ่านโดยไม่มี Error และไม่เกิน Style Budgets
   - [ ] `npm test` (Vitest) ผ่าน 100% ทุกไฟล์
   - [ ] `npm run lint` (ESLint) ผ่านโดยไม่มี Error
   - [ ] ทดสอบหน้าเว็บจริงทุก Route: `/` (Carousel เลื่อนได้, Navbar collapse ทำงาน), `/about`, `/contact`, `/login` (สลับ Tab Login/Register ได้, ล็อกอิน `admin@email.com` / `1234` พาไป `/backend` ได้, Back to Home กลับ `/` ได้), `/backend` (Dashboard โหลดผ่าน `<router-outlet>`, เรียก API แสดงตารางสินค้าได้ภายใต้ Zoneless + OnPush, Dropdown & Sidebar collapse ทำงานได้โดยไม่มี jQuery/Console Error)
