import { cert, getApps, initializeApp, ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getApps as getClientApps, initializeApp as initializeClientApp } from 'firebase/app';
import { getAuth as getClientAuth } from 'firebase/auth';
import { readFileSync } from 'fs';
import { join } from 'path';

// Firebase Service Account JSON file path
const FIREBASE_CONFIG_PATH = join(process.cwd(), 'firebase-service-account.json');

interface FirebaseConfig {
	// Admin SDK fields
	type?: string;
	project_id?: string;
	private_key_id?: string;
	private_key?: string;
	client_email?: string;
	// Client SDK fields
	apiKey?: string;
	authDomain?: string;
	storageBucket?: string;
	messagingSenderId?: string;
	appId?: string;
}

let firebaseConfig: FirebaseConfig | null = null;

// Load Firebase configuration from JSON file
function loadFirebaseConfig(): FirebaseConfig {
	if (firebaseConfig) {
		return firebaseConfig;
	}

	try {
		const configFile = readFileSync(FIREBASE_CONFIG_PATH, 'utf-8');
		firebaseConfig = JSON.parse(configFile);
		return firebaseConfig!;
	} catch (error) {
		throw new Error(
			`Failed to load Firebase configuration from ${FIREBASE_CONFIG_PATH}. ` +
				`Please ensure the file exists and contains valid Firebase configuration.`
		);
	}
}

// Initialize Firebase Admin SDK (server-side)
export function getFirebaseAdmin() {
	if (getApps().length > 0) {
		return getAuth();
	}

	const config = loadFirebaseConfig();

	if (!config.project_id || !config.private_key || !config.client_email) {
		throw new Error(
			'Firebase Admin SDK configuration is incomplete. Missing required fields: project_id, private_key, client_email'
		);
	}

	const serviceAccount: ServiceAccount = {
		projectId: config.project_id,
		privateKey: config.private_key.replace(/\\n/g, '\n'),
		clientEmail: config.client_email,
	};

	initializeApp({
		credential: cert(serviceAccount),
	});

	return getAuth();
}

// Initialize Firebase Client SDK (browser-side)
export function getFirebaseClient() {
	if (getClientApps().length > 0) {
		return getClientAuth();
	}

	const config = loadFirebaseConfig();

	if (!config.apiKey || !config.authDomain || !config.projectId) {
		throw new Error(
			'Firebase Client SDK configuration is incomplete. Missing required fields: apiKey, authDomain, projectId'
		);
	}

	const clientConfig = {
		apiKey: config.apiKey,
		authDomain: config.authDomain,
		projectId: config.projectId,
		storageBucket: config.storageBucket || `${config.projectId}.appspot.com`,
		messagingSenderId: config.messagingSenderId || '',
		appId: config.appId || '',
	};

	initializeClientApp(clientConfig);
	return getClientAuth();
}

// Export client config for use in browser
export function getFirebaseClientConfig() {
	const config = loadFirebaseConfig();

	return {
		apiKey: config.apiKey || '',
		authDomain: config.authDomain || '',
		projectId: config.projectId || '',
		storageBucket: config.storageBucket || `${config.projectId}.appspot.com`,
		messagingSenderId: config.messagingSenderId || '',
		appId: config.appId || '',
	};
}
