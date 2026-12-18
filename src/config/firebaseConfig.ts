import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const firebaseApp = getApps().find(app => app.name === "[DEFAULT]") ?? initializeApp();
export const db = getFirestore(firebaseApp);
