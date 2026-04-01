# Browserless PDF Service

Standalone Express microservice for PDF generation via Browserless.

## 1) Setup

```bash
npm install
```

Copy env template:

```bash
cp .env.example .env
```

Set your values in `.env`:

- `BROWSERLESS_TOKEN` (required)
- `SERVICE_AUTH_TOKEN` (optional but recommended)
- `CORS_ORIGIN` (frontend URL)

## 2) Run

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Health check:

```bash
GET /health
```

## 3) Generate PDF

Endpoint:

```bash
POST /pdf/generate
```

Headers:

- `Content-Type: application/json`
- `x-service-token: <SERVICE_AUTH_TOKEN>` (if configured)

Body:

```json
{
  "url": "https://your-admin-console-url/invoice2",
  "html": "<html><body>Optional inline HTML instead of URL</body></html>",
  "options": {
    "format": "A4",
    "printBackground": true
  },
  "fileName": "invoice.pdf"
}
```

Notes:

- Send either `url` or `html`.
- If both are sent, Browserless will use the provided payload as supported by its API.

Response:

- `application/pdf` file stream

## 4) Example from admin-console (Next.js route)

```ts
const PDF_SERVICE_URL = process.env.PDF_SERVICE_URL!;
const PDF_SERVICE_TOKEN = process.env.PDF_SERVICE_TOKEN;

const response = await fetch(`${PDF_SERVICE_URL}/pdf/generate`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(PDF_SERVICE_TOKEN ? { "x-service-token": PDF_SERVICE_TOKEN } : {}),
  },
  body: JSON.stringify({
    url: "https://fluxworks-admin-invoice.vercel.app/invoice2",
    options: {
      format: "A4",
      printBackground: true,
    },
    fileName: "invoice.pdf",
  }),
});
```

## Deploy Notes

- Deploy this service separately (Render, Railway, Fly.io, Azure App Service, etc.).
- Keep `BROWSERLESS_TOKEN` only in the service environment variables.
- Do not expose Browserless token in the frontend.
