'use client';

import { AuthLayout } from '@/components/templates/AuthLayout/AuthLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initFirebaseClient } from '@/lib/auth/firebase-client';
import {
	GoogleAuthProvider,
	RecaptchaVerifier,
	signInWithEmailAndPassword,
	signInWithPhoneNumber,
	signInWithPopup,
	type ConfirmationResult,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginPage() {
	const router = useRouter();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [phone, setPhone] = useState('');
	const [otp, setOtp] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [authMethod, setAuthMethod] = useState<'email' | 'phone' | 'google'>('email');
	const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
	const [firebaseInitialized, setFirebaseInitialized] = useState(false);

	useEffect(() => {
		// Initialize Firebase client
		async function initFirebase() {
			try {
				const response = await fetch('/api/config/firebase');
				const data = await response.json();
				if (data.config) {
					initFirebaseClient(data.config);
					setFirebaseInitialized(true);
				}
			} catch (err) {
				console.error('Failed to initialize Firebase:', err);
				setError('Failed to initialize authentication');
			}
		}
		initFirebase();
	}, []);

	const handleGoogleLogin = async () => {
		if (!firebaseInitialized) return;
		try {
			setLoading(true);
			setError('');
			const { getAuth } = await import('firebase/auth');
			const auth = getAuth();
			if (!auth) {
				throw new Error('Firebase not initialized');
			}
			const provider = new GoogleAuthProvider();
			const result = await signInWithPopup(auth, provider);
			const idToken = await result.user.getIdToken();

			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ idToken }),
			});

			if (!response.ok) {
				throw new Error('Login failed');
			}

			router.push('/dashboard');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Login failed');
		} finally {
			setLoading(false);
		}
	};

	const handleEmailLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!firebaseInitialized) return;
		try {
			setLoading(true);
			setError('');
			const { getAuth } = await import('firebase/auth');
			const auth = getAuth();
			if (!auth) {
				throw new Error('Firebase not initialized');
			}
			const result = await signInWithEmailAndPassword(auth, email, password);
			const idToken = await result.user.getIdToken();

			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ idToken }),
			});

			if (!response.ok) {
				throw new Error('Login failed');
			}

			router.push('/dashboard');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Login failed');
		} finally {
			setLoading(false);
		}
	};

	const handlePhoneLogin = async () => {
		if (!firebaseInitialized) return;
		try {
			setLoading(true);
			setError('');
			const { getAuth } = await import('firebase/auth');
			const auth = getAuth();
			if (!auth) {
				throw new Error('Firebase not initialized');
			}
			const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
				size: 'invisible',
			});
			const result = await signInWithPhoneNumber(auth, phone, recaptchaVerifier);
			setConfirmationResult(result);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Phone login failed');
		} finally {
			setLoading(false);
		}
	};

	const handleOTPVerification = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!confirmationResult) {
			setError('No confirmation result available');
			return;
		}
		try {
			setLoading(true);
			setError('');
			const result = await confirmationResult.confirm(otp);
			const idToken = await result.user.getIdToken();

			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ idToken }),
			});

			if (!response.ok) {
				throw new Error('Login failed');
			}

			router.push('/dashboard');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'OTP verification failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<AuthLayout title='Login to Splitmine' subtitle='Choose your preferred login method'>
			<Card>
				<CardHeader>
					<CardTitle>Login to Splitmine</CardTitle>
					<CardDescription>Choose your preferred login method</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					<div className='flex gap-2'>
						<Button
							variant={authMethod === 'google' ? 'default' : 'outline'}
							onClick={() => setAuthMethod('google')}
							className='flex-1'
						>
							Google
						</Button>
						<Button
							variant={authMethod === 'email' ? 'default' : 'outline'}
							onClick={() => setAuthMethod('email')}
							className='flex-1'
						>
							Email
						</Button>
						<Button
							variant={authMethod === 'phone' ? 'default' : 'outline'}
							onClick={() => setAuthMethod('phone')}
							className='flex-1'
						>
							Phone
						</Button>
					</div>

					{authMethod === 'google' && (
						<Button onClick={handleGoogleLogin} disabled={loading} className='w-full'>
							{loading ? 'Signing in...' : 'Sign in with Google'}
						</Button>
					)}

					{authMethod === 'email' && (
						<form onSubmit={handleEmailLogin} className='space-y-4'>
							<div className='space-y-2'>
								<Label htmlFor='email'>Email</Label>
								<Input
									id='email'
									type='email'
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='password'>Password</Label>
								<Input
									id='password'
									type='password'
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
								/>
							</div>
							<Button type='submit' disabled={loading} className='w-full'>
								{loading ? 'Signing in...' : 'Sign in'}
							</Button>
						</form>
					)}

					{authMethod === 'phone' && (
						<div className='space-y-4'>
							{!confirmationResult ? (
								<>
									<div className='space-y-2'>
										<Label htmlFor='phone'>Phone Number</Label>
										<Input
											id='phone'
											type='tel'
											value={phone}
											onChange={(e) => setPhone(e.target.value)}
											placeholder='+1234567890'
											required
										/>
									</div>
									<Button onClick={handlePhoneLogin} disabled={loading} className='w-full'>
										{loading ? 'Sending OTP...' : 'Send OTP'}
									</Button>
									<div id='recaptcha-container'></div>
								</>
							) : (
								<form onSubmit={handleOTPVerification} className='space-y-4'>
									<div className='space-y-2'>
										<Label htmlFor='otp'>Enter OTP</Label>
										<Input
											id='otp'
											type='text'
											value={otp}
											onChange={(e) => setOtp(e.target.value)}
											placeholder='******'
											required
										/>
									</div>
									<Button type='submit' disabled={loading} className='w-full'>
										{loading ? 'Verifying...' : 'Verify OTP'}
									</Button>
								</form>
							)}
						</div>
					)}

					{error && <p className='text-sm text-destructive'>{error}</p>}

					<div className='text-center text-sm'>
						Don't have an account?{' '}
						<a href='/register' className='text-primary hover:underline'>
							Register
						</a>
					</div>
				</CardContent>
			</Card>
		</AuthLayout>
	);
}
