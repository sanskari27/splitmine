'use client';

import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export interface FirebaseClientConfig {
	apiKey: string;
	authDomain: string;
	projectId: string;
	storageBucket: string;
	messagingSenderId: string;
	appId: string;
}

// This will be set from the server-side config
let firebaseConfig: FirebaseClientConfig | null = null;

export function initFirebaseClient(config: FirebaseClientConfig) {
	if (getApps().length > 0) {
		return getAuth();
	}

	firebaseConfig = config;
	const app = initializeApp(config);
	return getAuth(app);
}

export function getFirebaseClientAuth() {
	if (!firebaseConfig) {
		throw new Error('Firebase client not initialized. Call initFirebaseClient first.');
	}
	return getAuth();
}
