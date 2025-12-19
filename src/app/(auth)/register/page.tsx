'use client';

import { AuthLayout } from '@/components/templates/AuthLayout/AuthLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initFirebaseClient } from '@/lib/auth/firebase-client';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RegisterPage() {
	const router = useRouter();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [name, setName] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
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

	const handleGoogleRegister = async () => {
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

			const response = await fetch('/api/auth/register', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ idToken }),
			});

			if (!response.ok) {
				throw new Error('Registration failed');
			}

			router.push('/dashboard');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Registration failed');
		} finally {
			setLoading(false);
		}
	};

	const handleEmailRegister = async (e: React.FormEvent) => {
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
			const result = await createUserWithEmailAndPassword(auth, email, password);
			const idToken = await result.user.getIdToken();

			const response = await fetch('/api/auth/register', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ idToken }),
			});

			if (!response.ok) {
				throw new Error('Registration failed');
			}

			router.push('/dashboard');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Registration failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<AuthLayout title='Create Account' subtitle='Sign up to start splitting expenses'>
			<Card>
				<CardHeader>
					<CardTitle>Sign Up</CardTitle>
				</CardHeader>
				<CardContent className='space-y-4'>
					<Button onClick={handleGoogleRegister} disabled={loading} className='w-full'>
						{loading ? 'Registering...' : 'Sign up with Google'}
					</Button>

					<div className='relative'>
						<div className='absolute inset-0 flex items-center'>
							<span className='w-full border-t' />
						</div>
						<div className='relative flex justify-center text-xs uppercase'>
							<span className='bg-background px-2 text-muted-foreground'>Or continue with</span>
						</div>
					</div>

					<form onSubmit={handleEmailRegister} className='space-y-4'>
						<div className='space-y-2'>
							<Label htmlFor='name'>Name</Label>
							<Input id='name' type='text' value={name} onChange={(e) => setName(e.target.value)} />
						</div>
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
							{loading ? 'Registering...' : 'Create Account'}
						</Button>
					</form>

					{error && <p className='text-sm text-destructive'>{error}</p>}

					<div className='text-center text-sm'>
						Already have an account?{' '}
						<a href='/login' className='text-primary hover:underline'>
							Login
						</a>
					</div>
				</CardContent>
			</Card>
		</AuthLayout>
	);
}
