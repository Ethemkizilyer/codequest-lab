# CodeQuest Lab

CodeQuest Lab, gerçek ürün geliştirirken full-stack geliştirme kavramlarını
küçük ve ölçülebilir görevlerle öğreten bir monorepodur. Proje; kullanıcı
kimlik doğrulaması, öğrenme path'leri, quest'ler, XP ve ilerleme takibini
birlikte sunar.

## Teknoloji

- Node.js 22 LTS ve npm workspaces
- Express 5, TypeScript strict mode, Zod
- Next.js 16 App Router ve React 19
- PostgreSQL ve Prisma
- JWT access token + HttpOnly refresh token cookie
- Vitest, ESLint ve Supertest

## Proje Yapısı

```text
apps/
  api/       Express API, Prisma ve iş kuralları
  web/       Next.js frontend
packages/
  shared/    API input/output schema'ları ve ortak tipler
```

Backend modülleri şu katmanları izler:

```text
routes -> controllers -> services -> Prisma
```

HTTP doğrulaması controller katmanında, iş kuralları service katmanında,
veri erişimi ise Prisma üzerinden tutulur.

## Gereksinimler

- Node.js `>= 22.14.0`
- npm `11`
- Docker Desktop

## Kurulum

1. Bağımlılıkları yükle:

   ```bash
   npm install
   ```

2. Ortam dosyasını oluştur:

   ```bash
   copy .env.example .env
   ```

   macOS/Linux için:

   ```bash
   cp .env.example .env
   ```

3. PostgreSQL'i başlat:

   ```bash
   docker compose up -d postgres
   ```

   Compose PostgreSQL'i host üzerinde `5433` portundan yayınlar. Bu nedenle
   `.env` içindeki `DATABASE_URL` değerini aşağıdaki gibi ayarla:

   ```env
   DATABASE_URL=postgresql://codequest:codequest-password@localhost:5433/codequest
   ```

4. Prisma client'ı oluştur ve migration'ları çalıştır:

   ```bash
   npm run db:generate -w @codequest/api
   npm run db:migrate -w @codequest/api
   ```

5. Frontend API adresini kontrol et. `apps/web/.env.local` dosyası:

   ```env
   NEXT_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1
   ```

## Geliştirme

API ve frontend'i birlikte başlat:

```bash
npm run dev
```

Servisler:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Health check: `http://localhost:4000/api/v1/health`

Sadece tek workspace'i çalıştırmak için:

```bash
npm run dev -w @codequest/api
npm run dev -w @codequest/web
```

## Kullanıcı Akışı

1. `/register` üzerinden hesap oluştur.
2. `/login` üzerinden giriş yap.
3. `/learning-paths` üzerinden yayınlanmış bir öğrenme path'i seç.
4. Path içindeki quest'lerden birini aç ve tamamla.
5. `/dashboard` üzerinden XP ve genel ilerlemeyi gör.
6. `/progress` üzerinden tamamlanan quest'leri incele.

Admin işlemleri `/admin` sayfasından yapılabilir. Bu endpoint'ler yalnızca
`ADMIN` rolüne sahip access token ile çalışır.

## API Endpoint'leri

Tüm endpoint'ler `/api/v1` prefix'ini kullanır.

| Method | Endpoint | Açıklama | Auth |
| --- | --- | --- | --- |
| `GET` | `/health` | API durumunu kontrol eder | Hayır |
| `POST` | `/users` | Kullanıcı oluşturur | Hayır |
| `POST` | `/auth/login` | Giriş yapar ve token döner | Hayır |
| `GET` | `/auth/me` | Mevcut kullanıcıyı getirir | Evet |
| `POST` | `/auth/refresh` | Access token yeniler | Cookie |
| `POST` | `/auth/logout` | Refresh token'ı iptal eder | Hayır |
| `GET` | `/learning-paths` | Yayınlanmış path'leri listeler | Hayır |
| `GET` | `/learning-paths/:slug` | Path ve quest özetini getirir | Hayır |
| `GET` | `/learning-paths/:id/quests` | Path quest'lerini listeler | Hayır |
| `POST` | `/learning-paths` | Path oluşturur | Admin |
| `POST` | `/learning-paths/:id/quests` | Quest oluşturur | Admin |
| `GET` | `/quests/:questId` | Quest detayını ve içeriğini getirir | Hayır |
| `POST` | `/quests/:questId/complete` | Quest'i tamamlar | Evet |
| `GET` | `/me/dashboard` | Dashboard özetini getirir | Evet |
| `GET` | `/me/progress` | Kullanıcının ilerlemesini getirir | Evet |

Başarılı cevaplar `{ "data": ... }`, hatalar ise aşağıdaki formatı kullanır:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Readable error message"
  }
}
```

## Kontroller

Commit öncesi tüm kontrolleri çalıştır:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Sadece API testlerini çalıştırmak için:

```bash
npm test
```

Prisma Studio:

```bash
npm run db:studio -w @codequest/api
```

## Öğrenme Notları

- Dışarıdan gelen body ve route parametreleri Zod ile doğrulanır.
- Frontend response'ları da shared Zod schema'larıyla parse edilir.
- Password hash, refresh token hash ve access token API response'larında
  gösterilmez.
- Mevcut kullanıcının kimliği request body'den değil access token'dan alınır.
- Quest tamamlama ve XP güncellemesi tek Prisma transaction'ı içinde yapılır.
