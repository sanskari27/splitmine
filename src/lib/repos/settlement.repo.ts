import { SettlementModel } from '@/lib/db/models/Settlement';
import { Types } from 'mongoose';

export interface CreateSettlementInput {
	group: Types.ObjectId;
	fromUser: Types.ObjectId;
	toUser: Types.ObjectId;
	amount: number;
	currency?: string;
	description?: string;
	settledAt?: Date;
}

export interface UpdateSettlementInput {
	amount?: number;
	currency?: string;
	description?: string;
	settledAt?: Date;
}

export async function getSettlementsByGroupId(groupId: string) {
	return SettlementModel.find({ group: groupId })
		.populate('fromUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('toUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ settledAt: -1 })
		.lean();
}

export async function getSettlementById(settlementId: string) {
	return SettlementModel.findById(settlementId)
		.populate('fromUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('toUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('group', 'name currency')
		.lean();
}

export async function createSettlement(settlementData: CreateSettlementInput) {
	return SettlementModel.create(settlementData);
}

export async function updateSettlement(settlementId: string, updates: UpdateSettlementInput) {
	return SettlementModel.findByIdAndUpdate(settlementId, updates, { new: true })
		.populate('fromUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('toUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function deleteSettlement(settlementId: string) {
	return SettlementModel.findByIdAndDelete(settlementId);
}

export async function getSettlementsByUserId(userId: string) {
	return SettlementModel.find({
		$or: [{ fromUser: userId }, { toUser: userId }],
	})
		.populate('fromUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('toUser', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('group', 'name currency')
		.sort({ settledAt: -1 })
		.lean();
}
