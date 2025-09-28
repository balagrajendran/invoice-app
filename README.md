# Invoice Pro – Full Stack (React TS + MUI/MRT/Bootstrap + Node/Express + Firestore)

This repo contains:
- `invoice-web/` – React + TypeScript + Vite frontend (MUI Drawer, Header, Footer, MRT tables, Firebase Auth)
- `invoice-api/` – Node + TypeScript + Express backend (Cloud Run ready), Firebase Admin (Auth verify) + Firestore

## 1) Prerequisites
- Node 20+, Git, Docker (for container build), gcloud CLI, Firebase CLI
- Google Cloud project with billing enabled (region: `asia-south1` recommended)

```bash
gcloud auth login
firebase login
gcloud config set project YOUR_PROJECT_ID
gcloud config set run/region asia-south1
gcloud services enable run.googleapis.com firestore.googleapis.com storage.googleapis.com secretmanager.googleapis.com iamcredentials.googleapis.com cloudbuild.googleapis.com
```

## 2) Firebase Setup (same GCP project)
- console.firebase.google.com → Add Firebase to your existing project
- Enable **Authentication**: Email/Password (and optionally Google)
- Create **Firestore** database (Native mode, region `asia-south1`)
- (Optional) Enable **Storage**

### Firestore Security Rules (backend owns data, block direct client access)
```
// Very strict: deny all from client; API will access via Admin SDK
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 3) Frontend – local run
```bash
cd invoice-web
cp .env.example .env
# Fill Firebase config + VITE_API_BASE with Cloud Run URL after you deploy backend
npm install
npm run dev
```

## 4) Backend – local run
```bash
cd invoice-api
npm install
npm run dev
# visit http://localhost:8080/health
```

> Local Firebase Admin credentials: for local dev, set `GOOGLE_APPLICATION_CREDENTIALS` to a service account JSON with Firestore access. On Cloud Run this is not needed.

## 5) Deploy Backend to Cloud Run
Create Artifact Registry and build image with Cloud Build:
```bash
gcloud artifacts repositories create invoice-repo --repository-format=docker --location=asia-south1

cd invoice-api
gcloud builds submit --tag asia-south1-docker.pkg.dev/YOUR_PROJECT_ID/invoice-repo/invoice-api:v1
gcloud run deploy invoice-api \
  --image=asia-south1-docker.pkg.dev/YOUR_PROJECT_ID/invoice-repo/invoice-api:v1 \
  --allow-unauthenticated \
  --region=asia-south1 \
  --memory=512Mi
```

Copy the Cloud Run **Service URL** (e.g., `https://invoice-api-xxxxx-asia-south1.run.app`).

## 6) Wire Frontend to Backend & Deploy Frontend
- Put the Cloud Run URL into `invoice-web/.env` → `VITE_API_BASE=`
- Add your Firebase web config in `.env`

### Deploy to Firebase Hosting
```bash
cd invoice-web
firebase init hosting   # Use existing project, set public dir to 'dist'
npm run build
firebase deploy --only hosting
```

## 7) IAM Roles
For the Cloud Run service account (default compute service account):
- roles/datastore.user
- roles/storage.objectAdmin (if using Storage)
- roles/secretmanager.secretAccessor (if using secrets)

```bash
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \  --member="serviceAccount:YOUR_PROJECT_NUMBER-compute@developer.gserviceaccount.com" \  --role="roles/datastore.user"
```

## 8) Data Model
- `companies/{uid}/clients/{clientId}` – clients per authenticated user
- `companies/{uid}/invoices/{invoiceId}` – invoices per user
The backend sets `uid` from Firebase token and scopes all CRUD to that `uid`.

## 9) API
- `GET /health` – health check
- `GET /clients` – list (auth required)
- `POST /clients` – create `{name,email,phone}`
- `GET /invoices` – list
- `POST /invoices` – create `{clientId, items:[{description,qty,rate}], taxPct, notes, dueDate}`

## 10) Cost & Tips
- Cloud Run scales to zero (₹0 when idle)
- Firestore pay-per-use (use batched reads, indexes only as needed)
- Add Billing Budget alerts in GCP → Billing → Budgets

## 11) Next Steps
- Add PDF generation endpoint (`/invoices/:id/pdf`) via headless Chromium or pdf-lib
- Email sending via SendGrid/Mailjet (store API key in Secret Manager)
- Multi-user companies (map users to a company doc)
- Role-based access, better error handling, validation
