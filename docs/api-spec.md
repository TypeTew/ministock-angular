# Ministock API Specification — รวมทุก API ในคอร์ส

**อัปเดตล่าสุด:** 2026-12-10  
**ขอบเขต:** Sandbox PHP API (ที่โปรเจคนี้ใช้), SlimMiniStock (PHP + JWT), DotnetStockAPI (.NET + JWT)

---

## สารบัญ

1. ภาพรวม API ทั้งหมด
2. Sandbox API — `ministockapi` (ใช้งานจริงในโปรเจคนี้)
3. SlimMiniStock — PHP + JWT
4. DotnetStockAPI — .NET + JWT
5. Test Data รวม
6. Test Cases
7. ข้อควรระวังและ Error Handling
8. การจัดการ Response ใน Angular HttpClient
9. References

---

## 1. ภาพรวม API ทั้งหมด

| API | Base URL | Auth | สถานะ | ใช้ในโปรเจคนี้ |
| :--- | :--- | :--- | :--- | :--- |
| **Sandbox API (`ministockapi`)** | `https://www.itgenius.co.th/sandbox_api/ministockapi/public/api` | ไม่มี token | Deployed & tested | ✅ ใช่ |
| **SlimMiniStock** | ต้องรัน/deploy เอง (PHP Slim) | JWT Bearer (HS256) | Source only | ❌ ไม่ได้ใช้ |
| **DotnetStockAPI** | `http://localhost:5124/api/` (dev) หรือ `http://localhost:8888/api/` (config ของแอปอาจารย์) | JWT Bearer | Source + local backend | ❌ ไม่ได้ใช้ |

> [!IMPORTANT]
> โปรเจค Angular นี้ผูกกับ **Sandbox API** เท่านั้น — `ProductService` ใช้ `apiUrl` ของ sandbox และหน้า login ยังเป็น mock/hardcoded  
> API อีก 2 ตัวเป็นคนละ backend และต้องรัน/deploy แยก

---

## 2. Sandbox API — `ministockapi` (ใช้งานจริงในโปรเจคนี้)

**Base URL:** `https://www.itgenius.co.th/sandbox_api/ministockapi/public/api`  
**Framework:** PHP Slim 3 + Pimple (PHP 8.x — มี deprecation warnings ปนใน response)  
**Source snapshot:** [`iamsamitdev/ministockapi/src/routes.php`](https://github.com/iamsamitdev/ministockapi/blob/master/src/routes.php)

> [!IMPORTANT]
> - Deployed API มี `GET /product/{id}` ซึ่ง **ไม่มีใน source repo** (snapshot ปี 2020)
> - Path ที่ไม่มีจริงคืน **HTTP 200** พร้อม HTML “Page Not Found” ของ Slim — ห้ามดูแค่ status code
> - Source repo มีเฉพาะ products list/create, products/procedure และ user/login

### 2.1 สรุป Endpoints

Path ด้านล่างต่อจาก Base URL:

| Method | Path | สถานะ | ผลลัพธ์ |
| :--- | :--- | :--- | :--- |
| `GET` | `/` (มี trailing slash) | `200 OK` | HTML `<h1>Stock API</h1>` |
| `GET` | `/products` | `200 OK` | JSON Array สินค้าทั้งหมด (63 รายการ ณ วันที่ตรวจ) |
| `GET` | `/product/{id}` | `200 OK` | JSON Array 0/1 รายการ (deployed extra route) |
| `POST` | `/products` | source เท่านั้น | เพิ่มสินค้า (ยังไม่ทดสอบเพื่อไม่เขียนข้อมูลลง sandbox กลาง) |
| `POST` | `/user/login` | `200 OK` | Login ด้วย **form-urlencoded** → ข้อมูล user + status |
| `GET` | `/products/procedure` | deployed error | มีใน source แต่ deployed ตอบเป็น PHP exception page |
| อื่นๆ | `/users`, `/orders`, `/categories`, `/login`, `/register`, `/reports`, `/settings` ฯลฯ | `200 OK` | HTML “Page Not Found” (ไม่มี route จริง) |

**หมายเหตุ:** ไม่มี `PUT` / `DELETE` / `PATCH` ใน source ของ API ตัวนี้ และ login ไม่คืน token

### 2.2 `GET /products`

```http
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products
```

- Query params (`?category=`, `?page=`, `?limit=`, `?search=`) **ถูกเมิน** — คืนสินค้าทั้ง 63 รายการเหมือนเดิม
- Response เป็น JSON Array ปน PHP deprecation warnings ก่อน/หลัง

**ตัวอย่าง JSON (หลังตัด warnings):**

```json
[
  {
    "id": 68,
    "product_detail": "prasan2",
    "product_name": "prasan2",
    "product_barcode": "1000",
    "product_qty": 10,
    "product_price": "100.00",
    "product_date": "2023-07-29",
    "product_image": "noimg.jpg",
    "product_category": "electronic",
    "product_status": 1
  }
]
```

**Schema (`ProductModel`):**

| Field | Type | ตัวอย่าง | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| `id` | `number` | `68` | รหัสสินค้า |
| `product_detail` | `string` | `"prasan2"` | รายละเอียด |
| `product_name` | `string` | `"prasan2"` | ชื่อสินค้า |
| `product_barcode` | `string` | `"1000"` | บาร์โค้ด |
| `product_qty` | `number` | `10` | จำนวนคงเหลือ |
| `product_price` | `string` | `"100.00"` | ราคา (string) |
| `product_date` | `string` | `"2023-07-29"` | วันที่ `YYYY-MM-DD` |
| `product_image` | `string` | `"noimg.jpg"` | ชื่อไฟล์รูป |
| `product_category` | `string` | `"electronic"` | หมวดหมู่ |
| `product_status` | `number` | `1` | สถานะ |

### 2.3 `GET /product/{id}` (deployed extra route)

```http
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/product/68
```

- คืน JSON Array ที่มี 0 หรือ 1 รายการ (ไม่ใช่ object เดี่ยว)
- `id` ที่มีอยู่ `65`, `68` → คืนสินค้านั้น
- `id` ที่ไม่มี `1`, `4`, `6`, `999`, `abc` → คืน `[]`
- `/products/{id}` (plural) **ไม่มี** → Page Not Found

**ตัวอย่าง response:**

```json
[
  {
    "id": 68,
    "product_detail": "prasan2",
    "product_name": "prasan2",
    "product_barcode": "1000",
    "product_qty": 10,
    "product_price": "100.00",
    "product_date": "2023-07-29",
    "product_image": "noimg.jpg",
    "product_category": "electronic",
    "product_status": 1
  }
]
```

### 2.4 `POST /user/login`

ต้องส่งแบบ **`application/x-www-form-urlencoded`** — JSON body จะ fail เพราะ Slim ไม่อ่าน JSON

```http
POST https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/user/login
Content-Type: application/x-www-form-urlencoded

username=admin&password=123456
```

**Response สำเร็จ:**

```json
{
  "userid": 2,
  "fullname": "Administrators",
  "img_profile": "admin.jpg",
  "status": "success"
}
```

**Response ผิด:**

```json
{
  "userid": "",
  "fullname": "",
  "img_profile": "",
  "status": "fail"
}
```

> [!NOTE]
> - ไม่มี token/JWT คืนกลับ — ได้แค่ข้อมูล user
> - หน้า login ปัจจุบันของ Angular ยัง hardcode `admin@email.com` / `1234` และไม่ได้เรียก API นี้

### 2.5 `POST /products` (source เท่านั้น — ยังไม่ทดสอบ)

จาก source `src/routes.php`:

```http
POST /api/products
Content-Type: application/x-www-form-urlencoded

product_name=Test Product
product_barcode=9999999999999
product_price=99.00
product_qty=5
```

- `product_image` ถูก hardcode เป็น `noimg.jpg`
- Response: `{ "id": <lastInsertId>, "status": "success" | "fail" }`
- **ไม่ได้ทดสอบยิงจริง** เพื่อไม่ให้เพิ่มข้อมูลลง sandbox กลาง

### 2.6 `GET /products/procedure` (มีใน source แต่ deployed พัง)

- Source เรียก stored procedure `getProductByCode(:code)` ด้วย barcode hardcode `98390389304894`
- Deployed ตอบเป็น **PHP exception page** (HTTP 200) — ไม่ควรใช้

### 2.7 รูปภาพสินค้า

Base path ของรูป:

```text
https://www.itgenius.co.th/sandbox_api/ministockapi/public/images/stock/{product_image}
```

ตัวอย่างที่ตรวจแล้ว:

- `noimg.jpg` (200 OK)
- `epson.jpg`, `huawei_p30.jpg`, `oppo_reno.jpg`, `starbuck_coffee.jpg`, `sprite.jpg`

---

## 3. SlimMiniStock — PHP + JWT

**Source:** [`iamsamitdev/SlimMiniStock`](https://github.com/iamsamitdev/SlimMiniStock)  
**Base URL:** ต้องรัน/deploy เอง (ไม่มี public sandbox ให้ทดสอบ)  
**Framework:** PHP Slim 3 + `tuupola/slim-jwt-auth`  
**Database config ใน source:** MySQL database `stockrestdb` (รันเอง)

> [!WARNING]
> - Middleware JWT ถูกผูกกับ path `/api` เท่านั้น — `/login` (root) ไม่ต้องใช้ token
> - Source ของ `GET /api/products` มี debug `print_r($decoded); exit();` ค้างอยู่ — ต้องลบก่อนใช้งานจริง
> - Secret JWT และรหัส DB อยู่ใน `src/middleware.php` / `src/settings.php` (ไม่คัดลอกมาในเอกสารนี้)

### 3.1 Endpoints

| Method | Path | Auth | รายละเอียด |
| :--- | :--- | :--- | :--- |
| `POST` | `/login` | ไม่ต้อง | form-urlencoded `username`/`password` → `{ token }` (HS256) |
| `GET` | `/api/products` | Bearer | list สินค้า (source มี debug ค้าง) |
| `GET` | `/api/products/{id}` | Bearer | ดูสินค้า 1 ชิ้น |
| `POST` | `/api/products` | Bearer | เพิ่มสินค้า |
| `PUT` | `/api/products/{id}` | Bearer | แก้ไขสินค้า |
| `DELETE` | `/api/products/{id}` | Bearer | ลบสินค้า |

### 3.2 Login

```http
POST {slim-base-url}/login
Content-Type: application/x-www-form-urlencoded

username=admin&password=123456
```

**Response:**

```json
{
  "token": "<JWT_HS256>"
}
```

### 3.3 Protected request

```http
GET {slim-base-url}/api/products
Authorization: Bearer <JWT_HS256>
```

- ถ้าไม่แนบ token / token ผิด → middleware คืน JSON `{ "status": "error", "message": "..." }`
- ต้องลบ debug `print_r($decoded); exit();` ออกจาก source ก่อน ไม่งั้น response จะมี debug แล้วจบ process

### 3.4 Create product

```http
POST {slim-base-url}/api/products
Authorization: Bearer <JWT_HS256>
Content-Type: application/x-www-form-urlencoded

product_name=Test Product
product_detail=Test detail
product_barcode=9999999999999
product_price=99.00
product_qty=5
```

- `product_image` ถูก hardcode เป็น `noimg.jpg`
- Response: `{ "id": <lastInsertId>, "status": "success" | "fail" }`

### 3.5 Update / Delete product

```http
PUT {slim-base-url}/api/products/{id}
Authorization: Bearer <JWT_HS256>
Content-Type: application/x-www-form-urlencoded

product_name=Updated Product
product_detail=Updated detail
product_barcode=9999999999999
product_price=109.00
product_qty=7
```

```http
DELETE {slim-base-url}/api/products/{id}
Authorization: Bearer <JWT_HS256>
```

Response ทั้งคู่: `{ "id": "<id>", "status": "success" | "fail" }`

### 3.6 Test data (SlimMiniStock)

- Source ใช้ตาราง `users` แบบเดียวกับ sandbox (SHA1 password)
- ถ้า seed ข้อมูลเดียวกับ sandbox:
  - `admin` / `123456`
  - `user` / `123456`
- **ยังไม่ยืนยันกับ instance ที่รัน** — ถ้า DB ใหม่ ให้ seed เอง:

```sql
INSERT INTO users (username, password, fullname, img_profile, status)
VALUES ('testuser', SHA1('123456'), 'Test User', 'guest.jpg', 1);
```

- Product test: ใช้ payload ด้านบน แล้วนำ `id` ที่ได้ไปใช้กับ GET/PUT/DELETE

---

## 4. DotnetStockAPI — .NET + JWT

**Source:** [`iamsamitdev/DotnetStockAPI`](https://github.com/iamsamitdev/DotnetStockAPI)  
**Base URL (ตาม config ของแอปอาจารย์):**
- Development: `http://localhost:5124/api/`
- Production config: `http://localhost:8888/api/`

**Framework:** ASP.NET Core + Entity Framework Core + Identity + JWT Bearer + PostgreSQL

> [!WARNING]
> - Repo snapshot มี `AuthenticateController` เท่านั้น — route ของ `Product`/`Category` อ้างอิงจาก service ของแอป Angular รุ่นใหม่ (`angular-stock-finished`) และต้องมี backend เวอร์ชันที่มี controller เหล่านั้น
> - `Program.cs` ไม่ได้ตั้ง CORS — ถ้า Angular รันที่ `localhost:4200` ต้องเปิด CORS หรือใช้ dev proxy
> - `appsettings.json` มี connection string/JWT secret สำหรับเครื่อง-local (ไม่คัดลอก secret มาในเอกสารนี้)

### 4.1 Auth endpoints

| Method | Path | Auth | รายละเอียด |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/Authenticate/testconnectdb` | ไม่ต้อง | คืน `Connected` / `Not Connected` |
| `POST` | `/api/Authenticate/register-user` | ไม่ต้อง | สมัครสมาชิก |
| `POST` | `/api/Authenticate/login` | ไม่ต้อง | login → JWT + userData |

#### Register

```http
POST {dotnet-base-url}Authenticate/register-user
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test@1234"
}
```

- Validation: username 3–50 ตัว, email ต้องถูกต้อง, password ≥ 6 ตัว
- Response สำเร็จ: `{ "status": "Success", "message": "User registered successfully" }`
- Username/email ซ้ำ → HTTP 500 + `{ "status": "Error", "message": "..." }`

#### Login

```http
POST {dotnet-base-url}Authenticate/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "Test@1234"
}
```

**Response สำเร็จ:**

```json
{
  "token": "<JWT>",
  "expiration": "2026-12-11T08:00:00Z",
  "userData": {
    "userName": "testuser",
    "email": "test@example.com",
    "roles": ["User"]
  }
}
```

- ผิด → `401 Unauthorized`
- Token อายุ 24 ชั่วโมง (ตาม `GetToken`)

#### Protected request

```http
GET {dotnet-base-url}Product
Authorization: Bearer <JWT>
```

### 4.2 Product endpoints (อ้างอิงจาก Angular service)

| Method | Path | รายละเอียด |
| :--- | :--- | :--- |
| `GET` | `/api/Product?page=1&limit=10&selectedCategory=&searchQuery=` | list + pagination/filter |
| `GET` | `/api/Product/{id}` | ดูสินค้า 1 ชิ้น |
| `POST` | `/api/Product` | เพิ่มสินค้า |
| `PUT` | `/api/Product/{id}` | แก้ไข |
| `DELETE` | `/api/Product/{id}` | ลบ |

**Model (`product`):**

| Field | Type | หมายเหตุ |
| :--- | :--- | :--- |
| `productid` | `number` | generated |
| `productname` | `string` | ชื่อสินค้า |
| `unitprice` | `number` | ราคา |
| `unitinstock` | `number` | จำนวนคงเหลือ |
| `productpicture` | `string` | ชื่อไฟล์รูป |
| `categoryid` | `number` | FK ไป category |
| `createddate` | `datetime` | |
| `modifieddate` | `datetime?` | |

**Create/Update payload:**

```json
{
  "productname": "Test Product",
  "unitprice": 99.99,
  "unitinstock": 5,
  "productpicture": "noimg.jpg",
  "categoryid": 1,
  "createddate": "2026-12-10T00:00:00",
  "modifieddate": "2026-12-10T00:00:00"
}
```

- Response ที่คาดหวัง: product ที่สร้าง/แก้ไข (หรือ status ตาม controller)
- `productid` ถูก generate โดย DB

### 4.3 Category endpoint

```http
GET {dotnet-base-url}Category
Authorization: Bearer <JWT>
```

**Model (`category`):**

| Field | Type |
| :--- | :--- |
| `categoryid` | `number` |
| `categoryname` | `string` |
| `categorystatus` | `number` |

**ตัวอย่าง response:**

```json
[
  {
    "categoryid": 1,
    "categoryname": "electronic",
    "categorystatus": 1
  }
]
```

### 4.4 Test data (DotnetStockAPI)

- Repo **ไม่มี seed user** ใน migration → ต้องสมัครก่อนแล้วค่อย login
- Test flow:
  1. `POST /api/Authenticate/register-user` ด้วย `testuser` / `test@example.com` / `Test@1234`
  2. `POST /api/Authenticate/login` ด้วย `testuser` / `Test@1234`
  3. เอา `token` ไปแนบ `Authorization: Bearer <token>`
- Category/Product ต้องมีข้อมูลใน PostgreSQL (`storedb`) หรือสร้างผ่าน API/DB ก่อน
- Swagger (Development): `http://localhost:5124/swagger` — ใช้ดู route จริงของ backend ที่รัน

---

## 5. Test Data รวม

### 5.1 Sandbox login accounts (ทดสอบจริงแล้ว)

| Username | Password | ผลลัพธ์ |
| :--- | :--- | :--- |
| `admin` | `123456` | `userid: 2`, `Administrators`, `admin.jpg`, `status: success` |
| `user` | `123456` | `userid: 1`, `Guest for test`, `guest.jpg`, `status: success` |
| `admin` | `wrong` | `status: fail` |

### 5.2 Sandbox product IDs (ทดสอบจริงแล้ว)

| ID | Product Name | Barcode | Price | Qty | Category | Image |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 68 | prasan2 | 1000 | 100.00 | 10 | electronic | noimg.jpg |
| 67 | prasan1 | 100 | 100.00 | 20 | electronic | noimg.jpg |
| 66 | prasan | 1100 | 100.00 | 20 | electronic | noimg.jpg |
| 65 | Microlab Sound bar | 93729339273802 | 1899.00 | 20 | electronic | noimg.jpg |
| 8 | Starbuck Coffee | 989389893893893 | 300.00 | 20 | drink | starbuck_coffee.jpg |
| 7 | Sprite | 8851959135365 | 8.00 | 30 | drink | sprite.jpg |
| 5 | Epson EP30 | 986585889885 | 15000.00 | 10 | electronic | epson.jpg |
| 3 | Oppo Reno 10R | 98654878578895 | 38500.00 | 15 | electronic | oppo_reno.jpg |
| 2 | Huawei P30 Pro | 88649752659757 | 32500.00 | 25 | electronic | huawei_p30.jpg |

- ทั้งหมดมี 63 รายการ
- `id` ที่ไม่มีใน deployed data: `1`, `4`, `6`, `999`, `abc` → `GET /product/{id}` คืน `[]`
- รูปภาพดูได้ที่ `.../public/images/stock/{product_image}`

### 5.3 Sample product create (sandbox — ยังไม่ยิงจริง)

```http
POST /products
Content-Type: application/x-www-form-urlencoded

product_name=Test Product
product_barcode=9999999999999
product_price=99.00
product_qty=5
```

Expected: `{ "id": "<new-id>", "status": "success" }`

### 5.4 SlimMiniStock test flow

```text
1) POST /login (form) username=admin&password=123456
   → { "token": "<jwt>" }

2) GET /api/products
   Authorization: Bearer <jwt>
   → list products

3) POST /api/products (form)
   product_name=Test Product
   product_detail=Test detail
   product_barcode=9999999999999
   product_price=99.00
   product_qty=5
   → { "id": "<new-id>", "status": "success" }

4) GET /api/products/<new-id> → product
5) PUT /api/products/<new-id> → update
6) DELETE /api/products/<new-id> → delete
```

> ต้องลบ debug `print_r($decoded); exit();` ใน `GET /api/products` ก่อน

### 5.5 DotnetStockAPI test flow

```text
1) POST /api/Authenticate/register-user
   { "username": "testuser", "email": "test@example.com", "password": "Test@1234" }

2) POST /api/Authenticate/login
   { "username": "testuser", "password": "Test@1234" }
   → { token, expiration, userData }

3) GET /api/Product?page=1&limit=10
   Authorization: Bearer <token>

4) GET /api/Category
   Authorization: Bearer <token>

5) POST /api/Product
   {
     "productname": "Test Product",
     "unitprice": 99.99,
     "unitinstock": 5,
     "productpicture": "noimg.jpg",
     "categoryid": 1,
     "createddate": "2026-12-10T00:00:00",
     "modifieddate": "2026-12-10T00:00:00"
   }
```

---

## 6. Test Cases

### 6.1 Sandbox API

| # | Method | Path | Input | Expected |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `GET` | `/products` | – | 200, JSON array 63 รายการ |
| 2 | `GET` | `/product/68` | – | 200, array 1 รายการ (`id=68`) |
| 3 | `GET` | `/product/65` | – | 200, array 1 รายการ (`id=65`) |
| 4 | `GET` | `/product/999` | – | 200, `[]` |
| 5 | `POST` | `/user/login` | `admin` / `123456` (form) | 200, `status: success`, `userid: 2` |
| 6 | `POST` | `/user/login` | `admin` / `wrong` (form) | 200, `status: fail` |
| 7 | `POST` | `/user/login` | JSON body | 200, `status: fail` (Slim ไม่อ่าน JSON) |
| 8 | `GET` | `/users` | – | 200, HTML “Page Not Found” (ไม่ใช่ JSON) |

### 6.2 SlimMiniStock

| # | Method | Path | Input | Expected |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/login` | `admin` / `123456` | 200, `{ token }` |
| 2 | `GET` | `/api/products` | ไม่มี token | 401 / JSON error จาก middleware |
| 3 | `GET` | `/api/products` | Bearer token | 200, list |
| 4 | `POST` | `/api/products` | form + token | 200, `{ id, status: success }` |
| 5 | `PUT` | `/api/products/{id}` | form + token | 200, `status: success` |
| 6 | `DELETE` | `/api/products/{id}` | Bearer token | 200, `status: success` |

### 6.3 DotnetStockAPI

| # | Method | Path | Input | Expected |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/api/Authenticate/register-user` | testuser / test@example.com / Test@1234 | 200, `status: Success` |
| 2 | `POST` | `/api/Authenticate/login` | testuser / Test@1234 | 200, `token` + `userData` |
| 3 | `POST` | `/api/Authenticate/login` | testuser / wrong | 401 Unauthorized |
| 4 | `GET` | `/api/Product` | Bearer token | 200, list |
| 5 | `GET` | `/api/Category` | Bearer token | 200, list |
| 6 | `POST` | `/api/Product` | payload ด้านบน + token | 200/201, product created |
| 7 | `PUT` | `/api/Product/{id}` | payload + token | 200, product updated |
| 8 | `DELETE` | `/api/Product/{id}` | Bearer token | 200/204, deleted |

---

## 7. ข้อควรระวังและ Error Handling

### 7.1 Sandbox API

1. **404 ปลอม:** path ที่ไม่มีจริงคืน HTTP `200` พร้อม HTML “Page Not Found” (~7.5 KB) — ต้องเช็ค content
2. **PHP warnings + `[`:** warnings มี `#[\ReturnTypeWillChange]` จึงต้องหา JSON จาก `[{` แล้วจับคู่ bracket ก่อน `JSON.parse()`
3. **OPTIONS ไม่มี `Allow` header:** `OPTIONS` คืน 200 body ว่าง — ใช้ discover method ไม่ได้
4. **CORS:** พบ `Access-Control-Allow-Origin: *`; เมื่อส่ง `Origin` จะ echo origin กลับมา
5. **ไม่มี auth middleware/JWT:** login เป็นแค่การเช็ค username/password ในตาราง `users`
6. **Source เก่า:** deployed มี `GET /product/{id}` เพิ่มมาและข้อมูลอาจต่างจาก repo

### 7.2 SlimMiniStock

- JWT secret/DB config อยู่ใน source — อย่า commit secret ลง repo จริง
- `GET /api/products` ใน source มี debug `print_r(); exit();` — ต้องลบ
- Middleware ผูกกับ `/api` เท่านั้น; `/login` ไม่ต้อง token

### 7.3 DotnetStockAPI

- ต้องรัน backend เอง; ไม่มี public URL
- ต้องตั้ง CORS หรือ dev proxy สำหรับ Angular (`localhost:4200`)
- Product/Category controller ไม่อยู่ใน snapshot ของ repo — ตรวจ route จริงผ่าน Swagger/backend ที่รัน
- JWT secret/connection string อยู่ใน `appsettings.json` (local) — อย่าใช้ค่าเหล่านี้ใน production

---

## 8. การจัดการ Response ใน Angular HttpClient

Sandbox API ส่ง PHP deprecation warnings ปนมากับ response (มี `[` ในข้อความ warning เช่น `#[\ReturnTypeWillChange]`):

- **ห้ามใช้ `responseType: 'json'` ตรงๆ** — `JSON.parse()` จะพัง
- ใช้ `responseType: 'text'` แล้วหา `[{` / `{` และจับคู่ bracket ก่อน `JSON.parse()`
- ตัวอย่าง implementation: [`ProductService`](../src/app/services/product.service.ts)
- ใช้วิธีเดียวกันกับ login/product detail หากจะเชื่อม API

---

## 9. References

- Sandbox routes: [`iamsamitdev/ministockapi/src/routes.php`](https://github.com/iamsamitdev/ministockapi/blob/master/src/routes.php)
- Sandbox DB seed: [`iamsamitdev/ministockapi/db/stockappdb.sql`](https://github.com/iamsamitdev/ministockapi/blob/master/db/stockappdb.sql)
- SlimMiniStock: [`iamsamitdev/SlimMiniStock`](https://github.com/iamsamitdev/SlimMiniStock)
- SlimMiniStock JWT middleware: [`src/middleware.php`](https://github.com/iamsamitdev/SlimMiniStock/blob/master/src/middleware.php)
- DotnetStockAPI: [`iamsamitdev/DotnetStockAPI`](https://github.com/iamsamitdev/DotnetStockAPI)
- DotnetStockAPI AuthenticateController: [`Controllers/AuthenticateController.cs`](https://github.com/iamsamitdev/DotnetStockAPI/blob/main/Controllers/AuthenticateController.cs)
- Angular รุ่นใหม่ + .NET API: [`iamsamitdev/angular-stock-finished`](https://github.com/iamsamitdev/angular-stock-finished)
- Product service ของแอปอาจารย์: [`src/app/services/product.service.ts`](https://github.com/iamsamitdev/angular-stock-finished/blob/main/src/app/services/product.service.ts)
