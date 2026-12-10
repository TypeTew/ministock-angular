# Ministock Sandbox API Specification

**Base URL:** `https://www.itgenius.co.th/sandbox_api/ministockapi/public/api`  
**Framework (Observed):** PHP (Slim 3 + Pimple container, running on PHP 8.x — emits deprecation warnings)  
**Verified:** 2026-12-10  
**Source snapshot:** [`iamsamitdev/ministockapi` — `src/routes.php`](https://github.com/iamsamitdev/ministockapi/blob/master/src/routes.php)

> [!IMPORTANT]
> - Deployed API มี `GET /product/{id}` ซึ่ง **ไม่มีใน source repo** (snapshot ปี 2020) — น่าจะถูกเพิ่มภายหลัง
> - Path ที่ไม่มีอยู่จริงจะคืน **HTTP 200** พร้อม HTML หน้า “Page Not Found” ของ Slim — **ห้ามตัดสินจาก status code อย่างเดียว**
> - Source repo มีเฉพาะ products list/create, products/procedure และ user/login เท่านั้น

---

## 1. สรุป Endpoints (Base URL + path ด้านล่าง)

| Method | Path | สถานะ | ผลลัพธ์ |
| :--- | :--- | :--- | :--- |
| `GET` | `/` (มี trailing slash) | `200 OK` | HTML `<h1>Stock API</h1>` |
| `GET` | `/products` | `200 OK` | JSON Array สินค้าทั้งหมด (63 รายการ ณ วันที่ตรวจสอบ) |
| `GET` | `/product/{id}` | `200 OK` | JSON Array 0/1 รายการ (deployed extra route) |
| `POST` | `/products` | source เท่านั้น | เพิ่มสินค้า (ยังไม่ทดสอบเพื่อไม่ให้เขียนข้อมูลลง sandbox กลาง) |
| `POST` | `/user/login` | `200 OK` | Login ด้วย **form-urlencoded** → คืนข้อมูล user + status |
| `GET` | `/products/procedure` | deployed error | มีใน source แต่ deployed ตอบเป็น PHP exception page |
| อื่นๆ | `/users`, `/orders`, `/categories`, `/login`, `/register`, `/reports`, `/settings` ฯลฯ | `200 OK` | HTML “Page Not Found” (ไม่มี route จริง) |

**หมายเหตุ:** ไม่มี `PUT` / `DELETE` / `PATCH` ใน source ของ API ตัวนี้ และไม่มี JWT/token จาก login

---

## 2. `GET /products`

### Request

```http
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products
```

Query params เช่น `?category=...`, `?page=1`, `?limit=1`, `?search=...` **ถูกเมิน** — คืนสินค้าทั้ง 63 รายการเหมือนเดิม

### Response (`200 OK`)

- **เนื้อหาจริง:** PHP deprecation warnings ปนอยู่ **ก่อนและหลัง** JSON Array
- **ตัวอย่าง JSON Payload (หลังตัด warnings):**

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

### Schema (`ProductModel`)

| Field | Type | ตัวอย่างค่า | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| `id` | `number` | `68` | รหัสสินค้า |
| `product_detail` | `string` | `"prasan2"` | รายละเอียดสินค้า |
| `product_name` | `string` | `"prasan2"` | ชื่อสินค้า |
| `product_barcode` | `string` | `"1000"` | บาร์โค้ด |
| `product_qty` | `number` | `10` | จำนวนคงเหลือ |
| `product_price` | `string` | `"100.00"` | ราคา (API ส่งกลับมาเป็น string) |
| `product_date` | `string` | `"2023-07-29"` | วันที่ (`YYYY-MM-DD`) |
| `product_image` | `string` | `"noimg.jpg"` | ชื่อไฟล์รูปภาพ |
| `product_category` | `string` | `"electronic"` | หมวดหมู่ |
| `product_status` | `number` | `1` | สถานะสินค้า |

---

## 3. `GET /product/{id}` (deployed extra route)

### Request

```http
GET https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/product/68
```

### Response (`200 OK`)

คืน JSON Array ที่มีสมาชิก 0 หรือ 1 รายการ (ไม่ใช่ object เดี่ยว):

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

- `id` ที่มีอยู่ เช่น `65`, `68` → คืนสินค้านั้น
- `id` ที่ไม่มี เช่น `1`, `999`, `abc` → คืน `[]`
- Path คูณ `/products/{id}` (plural) **ไม่มี** — จะเป็นหน้า Page Not Found
- Angular page: `/backend/product/:id` → `ProductDetailComponent` เรียกผ่าน `ProductService.getProductById()`

---

## 4. `POST /user/login`

### Request

ต้องส่งแบบ **`application/x-www-form-urlencoded`** — JSON body จะไม่ถูก parse โดย Slim (`getParsedBody()`)，ทำให้ได้ `status: "fail"`

```http
POST https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/user/login
Content-Type: application/x-www-form-urlencoded

username=admin&password=123456
```

### Response (`200 OK`)

สำเร็จ:

```json
{
  "userid": 2,
  "fullname": "Administrators",
  "img_profile": "admin.jpg",
  "status": "success"
}
```

ผิด:

```json
{
  "userid": "",
  "fullname": "",
  "img_profile": "",
  "status": "fail"
}
```

### Demo credentials (จาก seed SQL ของ source repo)

| Username | Password | ผลลัพธ์ |
| :--- | :--- | :--- |
| `admin` | `123456` | `userid: 2`, `Administrators`, `admin.jpg` |
| `user` | `123456` | `userid: 1`, `Guest for test`, `guest.jpg` |

> [!NOTE]
> - ไม่มี token/JWT คืนกลับ — ได้แค่ข้อมูล user
> - หน้า login ปัจจุบันของ Angular ยัง hardcode `admin@email.com` / `1234` และไม่ได้เรียก API นี้

---

## 5. `POST /products` (source เท่านั้น — ยังไม่ทดสอบ)

จาก source `src/routes.php`:

```http
POST /api/products
Content-Type: application/x-www-form-urlencoded

product_name=...
product_barcode=...
product_price=...
product_qty=...
```

- `product_image` ถูก hardcode เป็น `noimg.jpg`
- Response: `{ "id": <lastInsertId>, "status": "success" | "fail" }`
- **ไม่ได้ทดสอบยิงจริง** เพื่อไม่ให้เพิ่มข้อมูลลง sandbox กลาง

---

## 6. `GET /products/procedure` (มีใน source แต่ deployed พัง)

- Source เรียก stored procedure `getProductByCode(:code)` ด้วย barcode hardcode `98390389304894`
- Deployed ตอบเป็น **PHP exception page** (HTTP 200) — ไม่ควรนำไปใช้

---

## 7. ข้อควรระวัง

1. **404 ปลอม:** ทุก path ที่ไม่มีจริงคืน HTTP `200` พร้อม HTML “Page Not Found” (~7.5 KB) — ต้องเช็ค content/รูปแบบ response
2. **PHP warnings + `[` ในข้อความ:** warnings มี `#[\ReturnTypeWillChange]` จึงต้องหา JSON array จาก `[{` แล้วจับคู่ bracket ก่อน `JSON.parse()` — ห้ามใช้ `responseType: 'json'` ตรงๆ
3. **OPTIONS ไม่มี `Allow` header:** `OPTIONS` คืน `200` body ว่าง ไม่สามารถใช้ discover method ได้
4. **CORS:** พบ `Access-Control-Allow-Origin: *` และเมื่อส่ง `Origin: http://localhost:4200` จะ echo origin กลับมา
5. **ไม่มี auth middleware / JWT** ใน API ตัวนี้ — login เป็นเพียงการเช็ค username/password ในตาราง `users`
6. Source repo เป็น snapshot เก่า; deployed API มี route `GET /product/{id}` เพิ่มมา และอาจมีรายละเอียดอื่นต่างจาก repo

---

## 8. API อื่นในคอร์ส (คนละ URL — ไม่ใช่ sandbox นี้)

### 8.1 `SlimMiniStock` (PHP + JWT)

Source: [`iamsamitdev/SlimMiniStock`](https://github.com/iamsamitdev/SlimMiniStock/blob/master/src/routes.php)

| Method | Path | หมายเหตุ |
| :--- | :--- | :--- |
| `POST` | `/login` | คืน `{ token }` JWT (HS256) |
| `GET` | `/api/products` | list (โค้ดใน repo มี debug `print_r(); exit();`) |
| `GET` | `/api/products/{id}` | ดูสินค้า 1 ชิ้น |
| `POST` | `/api/products` | เพิ่ม |
| `PUT` | `/api/products/{id}` | แก้ไข |
| `DELETE` | `/api/products/{id}` | ลบ |

### 8.2 `DotnetStockAPI` (.NET + JWT + Identity)

Source: [`iamsamitdev/DotnetStockAPI`](https://github.com/iamsamitdev/DotnetStockAPI)  
แอป Angular รุ่นใหม่ (`angular-stock-finished`) เรียก API นี้ที่ `http://localhost:5124/api/` (dev) หรือ `http://localhost:8888/api/` (prod config)

| Method | Path | หมายเหตุ |
| :--- | :--- | :--- |
| `GET` | `/api/Authenticate/testconnectdb` | ทดสอบ DB |
| `POST` | `/api/Authenticate/register-user` | สมัครสมาชิก |
| `POST` | `/api/Authenticate/login` | คืน JWT + `userData` |
| `GET` | `/api/Product?page=&limit=&selectedCategory=&searchQuery=` | list + filter |
| `GET` | `/api/Product/{id}` | ดูสินค้า |
| `POST` | `/api/Product` | เพิ่ม |
| `PUT` | `/api/Product/{id}` | แก้ไข |
| `DELETE` | `/api/Product/{id}` | ลบ |
| `GET` | `/api/Category` | list หมวดหมู่ |

> Route ของ Product/Category อ้างอิงจาก service ฝั่ง Angular ของโปรเจค `angular-stock-finished` (controller เหล่านี้ไม่ได้อยู่ใน snapshot ของ `DotnetStockAPI` ที่ตรวจ)

---

## 9. การจัดการ Response ใน Angular `HttpClient`

เนื่องจาก API ส่ง PHP deprecation warnings ปนมากับ response (ซึ่งมีอักขระ `[` อยู่ในข้อความ warning ด้วย เช่น `#[\ReturnTypeWillChange]`):

- **ห้ามใช้ `responseType: 'json'` ตรงๆ** เพราะ `JSON.parse()` จะพังทันที
- ให้ใช้ `responseType: 'text'` แล้วตัดเฉพาะส่วน JSON (`[{ ... }]` หรือ `{ ... }`) ด้วยการหา `[{` / `{` และจับคู่ bracket ก่อน `JSON.parse()`
- ตัวอย่าง implementation: [`ProductService`](../src/app/services/product.service.ts)
- ถ้านำ login/detail ไปใช้ใน Angular ต้องใช้วิธี extract JSON แบบเดียวกัน

---

## 10. References

- Routes ของ sandbox: [`iamsamitdev/ministockapi/src/routes.php`](https://github.com/iamsamitdev/ministockapi/blob/master/src/routes.php)
- Angular รุ่นใหม่ + .NET API: [`iamsamitdev/angular-stock-finished`](https://github.com/iamsamitdev/angular-stock-finished)
- SlimMiniStock (PHP + JWT): [`iamsamitdev/SlimMiniStock`](https://github.com/iamsamitdev/SlimMiniStock)
- DotnetStockAPI: [`iamsamitdev/DotnetStockAPI`](https://github.com/iamsamitdev/DotnetStockAPI)
