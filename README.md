# FormCraft — MERN Dynamic Form Builder

A full-stack **MongoDB, Express.js, React.js, and Node.js (MERN)** web application that lets users build custom forms without writing code, share them via unique public URLs, collect validated responses, view response analytics, and export submissions to CSV.

---

## Key Features

### Mandatory Requirements
- **Form Management**: Create, view, search, edit, and delete multiple forms with title and description.
- **Dynamic Form Builder**:
  - Add, remove, and reorder fields.
  - Supports **Text**, **Number**, **Dropdown**, **Radio Buttons**, **Checkboxes**, and **Date** fields.
  - Configure field labels, placeholder text, dynamic options, and required/optional rules.
  - **Live Interactive Preview** with Desktop and Mobile viewport toggles and live validation testing.
- **Public Form & Submission (`/f/:shareId`)**:
  - Generates a unique URL-safe `shareId` per form with one-click Copy Link.
  - Dynamically renders fields from the stored schema.
  - Dual validation on both **frontend** (`fieldValidation.js`) and **backend** (`validationService.js`) before persisting to MongoDB.
- **Response Management (`/forms/:id/responses`)**:
  - Displays all collected submissions in a responsive table aligned to form fields.
  - **CSV Export** (`GET /api/forms/:id/responses/export`) generating RFC 4180 compliant CSV with formula-injection protection and UTF-8 BOM.

### Bonus Features Implemented
- **Drag-and-Drop Field Ordering** (plus accessible Up/Down reorder controls).
- **Form Response Analytics**: Field-level completion rates, option distribution breakdown bars (dropdown/radio/checkbox), and min/average/max summary cards for numeric fields.

---

## Folder Structure

```text
.
├── package.json                  # Root orchestration scripts (dev, build, seed, test)
├── README.md
├── .gitignore
├── server/                       # Express + MongoDB REST API
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/               # Centralized env config & Mongoose connection
│       ├── models/               # Mongoose schemas (Form, Response)
│       ├── repositories/         # Data access layer
│       ├── services/             # Business logic, dynamic validation, CSV export
│       ├── controllers/          # HTTP request/response coordination
│       ├── validators/           # Zod request payload schemas
│       ├── routes/               # Express route definitions (/api/forms, /api/public)
│       ├── middleware/           # Zod body validator, 404 & centralized error handler
│       ├── utils/                # AppError, asyncHandler, CSV builder, ID generator
│       ├── seed/                 # Sample forms & responses seeder
│       ├── tests/                # Unit & API integration tests (node:test + supertest)
│       ├── app.js                # Express app factory
│       └── server.js             # Server entry point
└── client/                       # React + Vite frontend
    ├── .env.example
    ├── index.html
    ├── vite.config.js            # Dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── api/                  # Fetch API client & resource wrappers
        ├── components/
        │   ├── builder/          # FieldPalette, FieldEditorCard, LivePreviewPanel
        │   ├── dashboard/        # FormCard, ConfirmDeleteModal
        │   ├── layout/           # AppShell, ToastProvider
        │   ├── renderer/         # Shared DynamicFormRenderer & client validation
        │   └── responses/        # ResponsesTable, ResponseAnalytics
        ├── pages/                # DashboardPage, FormBuilderPage, PublicFormPage, ResponsesPage
        ├── styles/               # Editorial Studio CSS design system
        └── utils/                # Field metadata & formatters
```

---

## Environment Variables

Do **not** commit `.env` files or credentials. Copy the provided `.env.example` templates before running locally if you want custom values.

### `server/.env.example`
| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `5000` | Port for the Express API server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/dynamic_form_builder` | MongoDB connection URI (local MongoDB or Atlas) |
| `CLIENT_URL` | `http://localhost:5173` | Comma-separated allowed CORS origin(s) |

### `client/.env.example`
| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` (proxied to `http://localhost:5000/api`) | Optional explicit API base URL for production builds |

---

## Setup & Running Locally

### Prerequisites
- **Node.js** v18+ (tested on Node v22)
- **MongoDB** running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI in `server/.env`)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment (Optional for local defaults)
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Seed Sample Data (Recommended for Demo)
```bash
npm run seed
```
This seeds 3 sample forms (`demo-feedback`, `demo-workshop`, `demo-bug-report`) and 6 realistic responses so you can immediately explore the dashboard, live preview, public URLs (`/f/demo-feedback`), response table, analytics, and CSV export.

### 4. Start Both Backend & Frontend
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### 5. Run Automated Tests & Production Build
```bash
npm test
npm run build
```

---

## Database Design

### `Form` Collection (`forms`)
- `title` (`String`, required): Display name of the form.
- `description` (`String`): Instructions shown above the fields.
- `shareId` (`String`, unique, indexed): URL-safe identifier used in `/f/:shareId`.
- `fields` (`Array<Field>`): Ordered array of field definitions:
  - `fieldId` (`String`): Stable unique ID (`fld_...`) so renaming a field label preserves existing response mappings.
  - `type` (`'text' | 'number' | 'dropdown' | 'radio' | 'checkbox' | 'date'`)
  - `label` (`String`, required)
  - `placeholder` (`String`)
  - `required` (`Boolean`)
  - `options` (`[String]`): Non-empty unique options for `dropdown`, `radio`, and `checkbox`.
- `responseCount` (`Number`): Cached submission counter incremented atomically on submission.
- `createdAt`, `updatedAt` (`Date`)

### `Response` Collection (`responses`)
- `formId` (`ObjectId`, ref `'Form'`, indexed): Parent form reference.
- `answers` (`Mixed` key-value map): Stores `{ [fieldId]: value }` where `value` is a string (`text`, `dropdown`, `radio`, `date`), number (`number`), or string array (`checkbox`).
- `submittedAt` (`Date`, indexed): Timestamp of submission (compound index `{ formId: 1, submittedAt: -1 }`).

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/forms` | List all forms sorted by `updatedAt` descending |
| `POST` | `/api/forms` | Create a new form and generate a unique `shareId` |
| `GET` | `/api/forms/:id` | Get a single form definition by MongoDB `_id` |
| `PUT` | `/api/forms/:id` | Update form metadata, fields, and field ordering |
| `DELETE` | `/api/forms/:id` | Delete a form and cascade-delete all its responses |
| `GET` | `/api/public/forms/:shareId` | Fetch a form definition for public rendering |
| `POST` | `/api/public/forms/:shareId/responses` | Validate and store a public form response |
| `GET` | `/api/forms/:id/responses` | Fetch responses and computed field analytics |
| `GET` | `/api/forms/:id/responses/export` | Download all responses for a form as CSV |

---

## Application Flow

1. **Creation & Editing**: The user creates or edits a form in `FormBuilderPage`, adding/reordering fields and verifying behavior in `LivePreviewPanel`. Saving sends a Zod-validated payload to `POST /api/forms` or `PUT /api/forms/:id`.
2. **Sharing**: The backend generates a unique `shareId`, exposing the public URL `/f/:shareId`.
3. **Public Submission**: Respondents open `/f/:shareId`. `PublicFormPage` fetches the form schema via `GET /api/public/forms/:shareId` and renders it using `DynamicFormRenderer`. Client-side validation runs before `POST /api/public/forms/:shareId/responses`; the backend runs `validateSubmissionAnswers` to enforce required fields, data types, and option membership before saving to MongoDB.
4. **Inspection & Export**: Form owners open `/forms/:id/responses` to inspect submissions in `ResponsesTable`, review breakdowns in `ResponseAnalytics`, or download a CSV via `/api/forms/:id/responses/export`.
