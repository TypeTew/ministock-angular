# AGENTS.md

## โครงสร้างโปรเจค

Angular 9 SPA แบบ single module — โค้ดทั้งหมดอยู่ใน `src/app`

```
ministock-angular/
├── e2e/                          # e2e test (Protractor)
├── src/
│   ├── app/
│   │   ├── app.module.ts         # NgModule เดียวของแอป (declarations ทั้งหมด)
│   │   ├── app-routing.module.ts # route ทั้งหมด
│   │   ├── app.component.*       # root component (<router-outlet>)
│   │   ├── layouts/              # เลย์เอาต์หลักตามกลุ่มหน้า
│   │   │   ├── frontend-layout/      # header-front + router-outlet + footer-front
│   │   │   ├── backend-layout/       # navbar/sidebar admin (Bootstrap SB Admin)
│   │   │   └── login-register-layout/
│   │   ├── pages/                # หน้าจอ แยกตามพื้นที่
│   │   │   ├── frontend/             # home, about, contact
│   │   │   ├── backend/              # dashboard, stock, report, users, setting
│   │   │   └── login-register/       # ฟอร์ม login/register
│   │   ├── shared/               # component ที่ใช้ร่วมกัน
│   │   │   ├── frontend/             # header-front, footer-front
│   │   │   └── backend/              # header-backend, footer-backend, sidebar
│   │   ├── models/               # class model (product.model.ts)
│   │   └── services/             # service (product.service.ts)
│   ├── assets/                   # รูปภาพ (logo, carousel)
│   ├── environments/             # environment.ts / environment.prod.ts
│   ├── index.html                # โหลด Bootstrap 4 + jQuery/Popper ผ่าน CDN
│   ├── styles.scss               # global style + Font Awesome (npm)
│   └── main.ts, polyfills.ts, test.ts
├── angular.json                  # CLI config (prefix: app, style: scss)
├── tsconfig*.json
├── tslint.json
└── package.json
```

### กติกาการวางไฟล์

- หน้าใหม่ → `pages/<frontend|backend>/<page-name>/`
- component ที่ใช้ร่วมหลายหน้า → `shared/<frontend|backend>/<name>/`
- เลย์เอาต์ → `layouts/<name>-layout/`
- service → `services/`, model → `models/`
- component/service/model ใหม่ ต้องเพิ่มใน `declarations` ของ `app.module.ts`
- route ใหม่เพิ่มใน `app-routing.module.ts` โดยใช้ layout เป็น parent และใส่ child route
  - path `''` = หน้าแรกของ layout, path อื่น = path ลูก
- component ทุกตัวมี 4 ไฟล์: `.component.ts`, `.component.html`, `.component.scss`, `.component.spec.ts`

> หมายเหตุ: `backend-layout` ยัง hardcode `<app-dashboard>` แทน `<router-outlet>` — ถ้าจะเพิ่มหน้า backend ใหม่ ต้องเปลี่ยนเป็น `<router-outlet>` ก่อน

## Style โค้ด

### รูปแบบทั่วไป

- UTF-8, indent 2 spaces, semicolon, final newline, trim trailing whitespace (`.editorconfig`)
- TypeScript ใช้ single quotes, max line 140 (TSLint)
- ชื่อไฟล์/folder: kebab-case (`product.service.ts`, `login-register/`)
- ชื่อ class: PascalCase + suffix (`ProductService`, `HomeComponent`, `ProductModel`)
- selector: `app-` + kebab-case (`app-header-front`)
- ตัวแปร/เมธอด: camelCase (`dataProduct`, `getProducts`, `submitLogin`)
- คอมเมนต์ภาษาไทยได้ ใช้ `//` อธิบายสั้นๆ

### TypeScript / Angular

- component ใช้ `implements OnInit` และมี `ngOnInit()`
- inject dependency ผ่าน constructor (`constructor(private router: Router)`)
- service ใช้ `@Injectable({ providedIn: 'root' })` + `HttpClient`
- method ที่เรียก API return `Observable<T>` โดยระบุ type ให้ตรงกับ response จริง (array → `Observable<ProductModel[]>`)
- ตัวแปรรับข้อมูลจาก API ใช้ camelCase และประกาศ type ให้ชัด เลี่ยง `any` ในโค้ดใหม่
- model เป็น class ประกาศ property ตาม field ของ API
- import เรียงเป็น: `@angular/*` → ไลบรารีอื่น → local (relative path)
- ใช้ `const`/`let` เท่านั้น ไม่ใช้ `var`
- จัดเรียง member ใน class: fields ก่อน methods (TSLint member-ordering)
- TSLint ห้าม `console.debug/info/time/timeEnd/trace`; `console.log` ใช้ได้ตอน debug

### Template (HTML)

- ใช้ Bootstrap 4 utility classes เป็นหลัก
- ผูกข้อมูลด้วย `{{ }}`, `[(ngModel)]`, `(click)`, `*ngFor`, `*ngIf`
- นำทางด้วย `routerLink` ไม่ใช้ `href` (ยกเว้น anchor ที่เป็น behavior ของ Bootstrap เช่น carousel/tab/collapse)
- ใช้ pipe ที่มีอยู่ เช่น `| json`, `| slice:0:50`
- รักษา indentation เดิมของไฟล์นั้นๆ (template ที่มีอยู่ใช้ 4 spaces) ห้าม reformat ทั้งไฟล์

### Style (SCSS)

- global style → `src/styles.scss`
- style เฉพาะ component → `<name>.component.scss`
- Bootstrap โหลดจาก CDN ใน `index.html` ไม่ต้อง import ใน SCSS หรือ `angular.json`
- Font Awesome import ผ่าน `styles.scss` (`~@fortawesome/fontawesome-free/...`)
