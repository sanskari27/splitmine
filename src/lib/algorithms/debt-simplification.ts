interface Debt {
	from: string;
	to: string;
	amount: number;
}

interface SimplifiedDebt {
	from: string;
	to: string;
	amount: number;
}

/**
 * Simplifies debts using a graph-based approach to minimize transactions
 * Implements minimum payment algorithm
 */
export function simplifyDebts(debts: Debt[]): SimplifiedDebt[] {
	if (debts.length === 0) {
		return [];
	}

	// Build net balance for each user
	const balances = new Map<string, number>();

	for (const debt of debts) {
		// Person who owes (from) has negative balance
		balances.set(debt.from, (balances.get(debt.from) || 0) - debt.amount);
		// Person who is owed (to) has positive balance
		balances.set(debt.to, (balances.get(debt.to) || 0) + debt.amount);
	}

	// Separate creditors (positive balance) and debtors (negative balance)
	const creditors: Array<[string, number]> = [];
	const debtors: Array<[string, number]> = [];

	for (const [user, balance] of balances.entries()) {
		if (balance > 0.01) {
			// Round to avoid floating point issues
			creditors.push([user, balance]);
		} else if (balance < -0.01) {
			debtors.push([user, Math.abs(balance)]);
		}
	}

	// Sort in descending order
	creditors.sort((a, b) => b[1] - a[1]);
	debtors.sort((a, b) => b[1] - a[1]);

	const simplified: SimplifiedDebt[] = [];
	let creditorIndex = 0;
	let debtorIndex = 0;

	// Greedy algorithm: match largest creditor with largest debtor
	while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
		const [creditor, creditorAmount] = creditors[creditorIndex];
		const [debtor, debtorAmount] = debtors[debtorIndex];

		const settlementAmount = Math.min(creditorAmount, debtorAmount);

		if (settlementAmount > 0.01) {
			simplified.push({
				from: debtor,
				to: creditor,
				amount: Math.round(settlementAmount * 100) / 100, // Round to 2 decimal places
			});
		}

		// Update balances
		creditors[creditorIndex][1] -= settlementAmount;
		debtors[debtorIndex][1] -= settlementAmount;

		// Move to next creditor/debtor if balance is settled
		if (creditors[creditorIndex][1] < 0.01) {
			creditorIndex++;
		}
		if (debtors[debtorIndex][1] < 0.01) {
			debtorIndex++;
		}
	}

	return simplified;
}

/**
 * Calculate debts from expenses and settlements
 */
export interface ExpenseData {
	paidBy: string;
	amount: number;
	splits: Array<{ user: string; amount: number }>;
}

export interface SettlementData {
	fromUser: string;
	toUser: string;
	amount: number;
}

export function calculateDebts(
	expenses: ExpenseData[],
	settlements: SettlementData[] = []
): Debt[] {
	// Build net balance for each user
	const balances = new Map<string, number>();

	// Process expenses
	for (const expense of expenses) {
		// Person who paid has positive balance (they're owed money)
		balances.set(expense.paidBy, (balances.get(expense.paidBy) || 0) + expense.amount);

		// People who owe have negative balance
		for (const split of expense.splits) {
			balances.set(split.user, (balances.get(split.user) || 0) - split.amount);
		}
	}

	// Process settlements (reduce debts)
	for (const settlement of settlements) {
		// Settlement reduces the debt
		balances.set(settlement.fromUser, (balances.get(settlement.fromUser) || 0) + settlement.amount);
		balances.set(settlement.toUser, (balances.get(settlement.toUser) || 0) - settlement.amount);
	}

	// Convert balances to debt list
	const debts: Debt[] = [];
	const users = Array.from(balances.keys());

	for (let i = 0; i < users.length; i++) {
		for (let j = i + 1; j < users.length; j++) {
			const user1 = users[i];
			const user2 = users[j];
			const balance1 = balances.get(user1) || 0;
			const balance2 = balances.get(user2) || 0;

			// If user1 owes user2
			if (balance1 < 0 && balance2 > 0) {
				const amount = Math.min(Math.abs(balance1), balance2);
				if (amount > 0.01) {
					debts.push({
						from: user1,
						to: user2,
						amount: Math.round(amount * 100) / 100,
					});
				}
			}
			// If user2 owes user1
			else if (balance2 < 0 && balance1 > 0) {
				const amount = Math.min(Math.abs(balance2), balance1);
				if (amount > 0.01) {
					debts.push({
						from: user2,
						to: user1,
						amount: Math.round(amount * 100) / 100,
					});
				}
			}
		}
	}

	return debts;
}
