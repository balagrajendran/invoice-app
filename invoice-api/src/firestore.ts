import admin from 'firebase-admin';
import { Firestore } from '@google-cloud/firestore';

if (!admin.apps.length) {
  admin.initializeApp(); // uses service account from GOOGLE_APPLICATION_CREDENTIALS
}

// If you created a non-default DB, set it here (or via env)
const databaseId = process.env.FIRESTORE_DB_ID || '(default)';

// projectId is read from your service account JSON
const projectId = (admin.app().options.projectId as string) || process.env.GOOGLE_CLOUD_PROJECT;

export const db = new Firestore({ projectId, databaseId });
export const authAdmin = admin.auth();
