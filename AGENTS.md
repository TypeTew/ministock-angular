# AGENTS.md

## โครงสร้างโปรเจค

Angular 22 แบบ **standalone + zoneless** — ไม่มี `NgModule` และไม่มี `zone.js` โค้ดทั้งหมดอยู่ใน `src/app`

```
ministock-angular/
├── e2e/                          # Playwright smoke tests
│   └── smoke.spec.ts
├── public/
│   ├── assets/                   # รูปภาพ (logo, carousel, background)
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── app.config.ts         # ApplicationConfig (provideRouter, provideHttpClient)
│   │   ├── app.routes.ts         # Routes ทั้งหมด
│   │   ├── app.component.*       # Root component (<router-outlet>)
│   │   ├── layouts/              # เลย์เอาต์หลักตามกลุ่มหน้า
│   │   │   ├── frontend-layout/
│   │   │   ├── backend-layout/       # SB Admin shell
│   │   │   └── login-register-layout/
│   │   ├── pages/                # หน้าจอ แยกตามพื้นที่
│   │   │   ├── frontend/             # home, about, contact
│   │   │   ├── backend/              # dashboard, product-detail, stock, report, users, setting
│   │   │   └── login-register/
│   │   ├── shared/               # component ที่ใช้ร่วมกัน
│   │   │   ├── frontend/             # header-front, footer-front
│   │   │   └── backend/              # header-backend, footer-backend, sidebar
│   │   ├── models/               # interface/type ของข้อมูล (product.model.ts)
│   │   └── services/             # service (product.service.ts)
│   ├── styles/
│   │   ├── _admin.scss           # SB Admin shell styles (scoped .backend-shell)
│   │   └── _compat.scss          # helper class ที่ Bootstrap 6 ไม่มีแล้ว
│   ├── styles.scss               # global styles
│   ├── index.html
│   └── main.ts                   # bootstrapApplication()
├── angular.json                  # @angular/build:application
├── eslint.config.js
├── playwright.config.ts
├── tsconfig*.json
└── package.json
```

### กติกาการวางไฟล์

- หน้าใหม่ → `pages/<frontend|backend>/<page-name>/`
- component ที่ใช้ร่วมหลายหน้า → `shared/<frontend|backend>/<name>/`
- เลย์เอาต์ → `layouts/<name>-layout/`
- service → `services/`, model → `models/`
- component เป็น **standalone** (Angular 19+ เป็น default ไม่ต้องใส่ `standalone: true`) และใส่ `imports: [...]` เฉพาะ directive/pipe/component ที่ใช้จริง
- **ห้ามสร้าง `NgModule`** — เพิ่ม route ใน `app.routes.ts` โดยใช้ layout เป็น parent และใส่ child route
  - path `''` = หน้าแรกของ layout, path อื่น = path ลูก
- component ทุกตัวมี 4 ไฟล์: `.component.ts`, `.component.html`, `.component.scss`, `.component.spec.ts`
  - โปรเจคนี้ยังใช้ suffix `.component` ตาม convention เดิม แม้ Angular CLI 22 จะ generate แบบไม่มี suffix
- interaction ทั้งหมด (carousel, navbar collapse, dropdown/menu, tabs, sidebar) ใช้ **Angular signals** — ห้ามเพิ่ม jQuery หรือ Bootstrap JS
- style ของ admin shell อยู่ใน `src/styles/_admin.scss` (global แต่ scope ด้วย `.backend-shell`) เพื่อให้ styles ไปถึง child ที่ routed เข้ามา
- class ที่ Bootstrap 6 ถอดออกไป (เช่น `btn-primary`, `dropdown-menu`, `text-white`) ให้เพิ่ม helper ใน `src/styles/_compat.scss` ไม่ใช่ก็อป CSS ซ้ำใน component

## Style โค้ด

### รูปแบบทั่วไป

- Prettier: `printWidth: 100`, single quotes, indent 2 spaces, UTF-8, final newline (`.prettierrc` / `.editorconfig`)
- TypeScript เปิด `strict`, `strictTemplates`, `strictInjectionParameters`, `strictInputAccessModifiers`
- ใช้ ESLint (`angular-eslint`) เป็นตัวตรวจหลัก — รัน `npm run lint` ก่อนปิดงาน
- ชื่อไฟล์/folder: kebab-case (`product.service.ts`, `login-register/`)
- ชื่อ class: PascalCase + suffix (`ProductService`, `HomeComponent`, `ProductModel`)
- selector: `app-` + kebab-case (`app-header-front`)
- ตัวแปร/เมธอด: camelCase (`dataProduct`, `getProducts`, `submitLogin`)
- คอมเมนต์ภาษาไทยได้ ใช้ `//` อธิบายสั้นๆ

### TypeScript / Angular

- ใช้ `inject()` แทน constructor injection (ESLint rule `prefer-inject`)
- service ใช้ `@Injectable({ providedIn: 'root' })`
- state ที่แสดงผลใน template ใช้ `signal()` / `computed()`; Observable ให้แปลงด้วย `toSignal()` หรือใช้ `async` pipe
- member ที่ใช้แค่ใน template ประกาศเป็น `protected`
- component ใช้ `styleUrl` (singular) และ `templateUrl`
- method ที่เรียก API return `Observable<T>` โดยระบุ type ให้ตรงกับ response จริง (array → `ProductModel[]`)
- model ใช้ `interface`/type ที่ตรงกับ field ของ API
- import เรียงเป็น: `@angular/*` → ไลบรารีอื่น → local (relative path)
- ใช้ `const`/`let` เท่านั้น ไม่ใช้ `var`
- อย่าพึ่ง `NgZone` หรือ `zone.js` — เขียนให้ทำงานภายใต้ zoneless (signals/events)

### Template (HTML)

- ใช้ Bootstrap 6 class แบบ **prefix-first** สำหรับ responsive: `md:col-4`, `md:mt-0`, `lg:d-none`, `xl:col-3`
- ใช้ control flow ใหม่: `@for (item of items(); track item.id) { ... } @empty { ... }`, `@if`
- ผูกข้อมูลด้วย `{{ }}`, `[(ngModel)]`, `(click)`, `[class.*]`, `[attr.*]`
- นำทางด้วย `routerLink` ไม่ใช้ `href` (ยกเว้นลิงก์ภายนอก)
- หลีกเลี่ยง `autofocus` (ESLint a11y rule)
- ปุ่มที่ทำ interaction ต้องเป็น `<button type="button">` ไม่ใช่ `<a>` เพื่อให้ keyboard accessible
- escape `@` ในข้อความธรรมดาเป็น `&#64;` เพื่อไม่ชนกับ control flow parser

### Style (SCSS)

- global style → `src/styles.scss` (import `_compat.scss` และ `_admin.scss`)
- style เฉพาะ component → `<name>.component.scss`
- Bootstrap 6 CSS และ Font Awesome โหลดผ่าน `angular.json` (`styles`) — ไม่ต้อง import ใน SCSS
- อย่าใช้ `~` import (esbuild ไม่รองรับ); ถ้าต้อง import จาก `node_modules` ให้ใช้ path ที่ถูกต้องหรือเพิ่มใน `angular.json`
- Font Awesome 7 family คือ `'Font Awesome 7 Free'` (solid ใช้ `font-weight: 900`)

## Tests

- **Unit test**: Vitest globals (`describe`, `it`, `expect`, `vi`) + `TestBed`
  - component ที่ใช้ router: เพิ่ม `provideRouter([])`
  - component ที่ใช้ HTTP: stub service ด้วย `{ provide: ProductService, useValue: { getProducts: () => of([...]) } }`
  - service ที่ใช้ HTTP: `provideHttpClient()` + `provideHttpClientTesting()` และ `HttpTestingController`
- **E2E**: Playwright ใน `e2e/` — ติดตั้ง browser ครั้งแรกด้วย `npx playwright install chromium`
- ก่อนปิดงานให้รัน: `npm run build`, `npm test`, `npm run lint`, `npm run e2e`

## API

`ProductService` เรียก `GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products`

API มี PHP deprecation warnings ปนก่อน/หลัง JSON และ warnings อาจมี `[` (เช่น `#[\ReturnTypeWillChange]`) — parser จึงหา `[{` แล้วจับคู่ bracket ก่อน `JSON.parse` อย่าเปลี่ยนไปใช้ `responseType: 'json'` ตรงๆ

## คำสั่งที่ใช้บ่อย

| คำสั่ง | ความหมาย |
|---|---|
| `npm start` | dev server ที่ `http://localhost:4200/` |
| `npm run build` | production build |
| `npm test` | unit test (Vitest) |
| `npm run lint` | ESLint |
| `npm run e2e` | Playwright e2e |
| `npm run format` | Prettier |

Node ที่ใช้: **22.22.3+ / 24.15+ / 26+** (Angular 22) — ไม่ต้องตั้ง `NODE_OPTIONS=--openssl-legacy-provider` แล้ว
