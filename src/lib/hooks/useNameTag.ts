'use client';

import { useEffect, useState } from 'react';

interface User {
	id: string;
	nameTag?: string;
	nameTagName?: string;
	nameTagNumber?: number;
}

export function useNameTag() {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);

	useEffect(() => {
		checkNameTag();
	}, []);

	const checkNameTag = async () => {
		try {
			const response = await fetch('/api/auth/session');
			const data = await response.json();

			if (data.user) {
				setUser(data.user);
				// Show modal if name tag is missing
				if (!data.user.nameTag) {
					setShowModal(true);
				}
			}
		} catch (error) {
			console.error('Failed to check name tag:', error);
		} finally {
			setLoading(false);
		}
	};

	const createNameTag = async (nameTagName: string) => {
		try {
			const response = await fetch('/api/users/name-tag', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ nameTagName }),
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || 'Failed to create name tag');
			}

			const data = await response.json();

			// Update user state
			setUser((prev) => ({
				...prev!,
				nameTag: data.nameTag,
				nameTagName: data.nameTagName,
				nameTagNumber: data.nameTagNumber,
			}));

			setShowModal(false);
		} catch (error) {
			throw error;
		}
	};

	return {
		user,
		loading,
		showModal,
		createNameTag,
		hasNameTag: !!user?.nameTag,
	};
}
