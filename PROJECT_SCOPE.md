# PDF Editor Project Scope

## Vision
Deliver an OSS-first, web-based PDF editor that allows users to design templates, place placeholders, and generate PDFs with dynamic backend data.

## Primary goals
- In-browser template designer for layout and formatting
- Placeholder-driven data model (schema `name` keys map to backend inputs)
- Exportable template JSON for backend storage and reuse
- Backend generation flow that injects data and outputs PDFs

## Non-goals (initial phase)
- Full collaborative editing or real-time multi-user presence
- Complex approval workflows
- Advanced document management system (folders, permissions, versioning)

## Core user flows
1. Open the editor and design a PDF template.
2. Add placeholders for dynamic data fields (text, image, QR).
3. Save/export the template JSON.
4. Backend injects data and generates PDFs for distribution.

## Architecture (OSS-first)
- **UI editor**: `@pdfme/ui` Designer
- **Schemas**: `@pdfme/schemas` (text, image, qrcode, table)
- **PDF generation**: `@pdfme/generator`
- **Template model**: `@pdfme/common` `Template`

## Placeholder strategy
- Each schema `name` becomes a placeholder key.
- Backend payload is `{ template, inputs }`.
- Inputs are arrays to allow batch generation.

## Data model (template)
- `basePdf`: blank or uploaded PDF
- `schemas`: layout elements with positions, types, and dimensions
- `name`: placeholder key for each schema

## Current deliverables
- Minimal Vite + React UI with a designer canvas
- Sample template + inputs with text, image, QR fields
- Backend script that generates `output.pdf`
- README with usage and extension paths

## Extension points
- **Storage**: persist templates to DB
- **Uploads**: allow PDF upload for `basePdf`
- **Custom schemas**: add bespoke placeholder types
- **Roles/permissions**: restrict edit vs. view
- **Rendering API**: expose a generation endpoint

## Risks & mitigations
- **Font handling**: ensure fonts are loaded and available in backend
- **Large templates**: optimize UI performance and memory
- **Schema compatibility**: validate template JSON before generation

## Open questions
- Where should templates be stored (DB vs. object storage)?
- Is there a need for versioning and rollback?
- What auth/roles are required?
- Should users be able to upload base PDFs?

## Milestones
1. Editor prototype + template export
2. Backend generation endpoint
3. Template storage + retrieval
4. Custom fields and validation

