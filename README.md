# PDF Editor (OSS-first)

This is a minimal, flexible PDF editor built on top of open-source blocks:
- `pdfme` for the in-browser template designer and PDF generation
- `pdfme` schemas for text, image, and QR-code placeholders

## What this delivers
- A browser-based template designer for layout, formatting, and fields
- Exportable template JSON that your backend can store
- A backend generation example that injects data into placeholders

## Getting started
```bash
npm install
npm run dev
```

## Run with Docker
```bash
docker compose up --build
```
Then open `http://localhost:5173`.

## Generate a PDF on the backend
```bash
npm run generate:pdf
```
This writes `output.pdf` in the project root using the same template and sample data.

## Placeholder strategy
- Each schema `name` becomes a placeholder key.
- Your backend receives `{ template, inputs }` and calls the PDF generator.

Example input payload:
```json
{
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex.morgan@example.com",
  "company": "Dommerce",
  "logo": "data:image/png;base64,...",
  "profileQr": "https://example.com/profile/alex-morgan"
}
```

## Where to extend next
- **Backend storage**: save template JSON in the database
- **Dynamic data**: generate inputs on the backend per request
- **Custom schemas**: add new field types for richer documents
- **PDF templates**: replace `BLANK_PDF` with an uploaded PDF

## Folder map
- `src/` UI + template defaults
- `server/` backend generation example
