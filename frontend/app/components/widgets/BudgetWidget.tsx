import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import type { DashboardWidgetSize } from '~/components/dashboard/shared';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCalculatedPaymentsOwed, selectGroupPurchases, selectTransactions } from '~/store/selectors/budgetSelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';
import type { CalculatedPaymentOwed } from '~/types/budgetTypes';
import { DollarSignIcon, ArrowUpIcon, ArrowDownIcon, TrendingUpIcon } from 'lucide-react';

export const budgetPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

interface BudgetSmallWidgetProps {
  totalOwedToYou: number;
  totalYouOwe: number;
}

interface BudgetLargeWidgetProps {
  youOwe: { user_id: string; amount: number }[];
  owesYou: { user_id: string; amount: number }[];
}

function calculateNetDebts(rawDebts: CalculatedPaymentOwed[], activeUserId: string) {
	const balances = new Map<string, number>();

	for (const debt of rawDebts) {
		const { sender_id, receiver_id, amount } = debt;

		if (sender_id === activeUserId) {
			balances.set(receiver_id, (balances.get(receiver_id) ?? 0) - amount);
		} else if (receiver_id === activeUserId) {
			balances.set(sender_id, (balances.get(sender_id) ?? 0) + amount);
		}
	}

	const youOwe: { user_id: string, amount: number }[] = [];
	const owesYou: { user_id: string, amount: number }[] = [];

	for (const [otherUserId, balance] of balances.entries()) {
		if (balance > 0) {
			owesYou.push({ user_id: otherUserId, amount: balance });
		} else if (balance < 0) {
			youOwe.push({ user_id: otherUserId, amount: -balance });
		}
	}

	return { youOwe, owesYou };
}

export default function BudgetWidget({ config }: DashboardWidgetProps) {
	
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const groupPurchases = useAppSelector(selectGroupPurchases);
	const dispatch = useAppDispatch();
	const calculatedPaymentOwed = useAppSelector(selectCalculatedPaymentsOwed);
	const transactions = useAppSelector(selectTransactions);

	// Payment calculation logic----------------------------
	useEffect(() => {
		if (users.length === 0) {
			// Clear the calculated payments when there are no users
			dispatch(setCalculatedPaymentsOwed([]));
			return;
		}

		if (groupPurchases.length === 0 && transactions.length === 0) {
			// Clear the calculated payments when there are no purchases AND no transactions
			dispatch(setCalculatedPaymentsOwed([]));
			return;
		}

		const numUsersInGroup = users.length;
		const debtsFromPurchases: CalculatedPaymentOwed[] = [];

		for (const purchase of groupPurchases) {
			if (purchase.split_type === 'Custom' && purchase.splits) {
				purchase.splits.forEach(s => {
					// Only create debt if the person who owes is not the same as who paid
					if (s.member_id !== purchase.purchase_id) {
						debtsFromPurchases.push({
							sender_id: s.member_id,
							receiver_id: purchase.purchase_id,
							amount: s.amount,
						});
					}
				});
			} else {
				const costPerPerson = purchase.cost / numUsersInGroup;
				for (const user of users) {
				if (user._id !== purchase.purchase_id) {
					debtsFromPurchases.push({
					sender_id: user._id,
					receiver_id: purchase.purchase_id,
					amount: costPerPerson,
					});
				}
				}
			}
		}
		const payments = transactions.map((t) => ({
			sender_id: t.sender_id,
			receiver_id: t.receiver_id,
			amount: -t.amount,
		}));
		const combinedDebts = [...debtsFromPurchases, ...payments];

		dispatch(setCalculatedPaymentsOwed(combinedDebts));
	}, [groupPurchases, users, dispatch, transactions]);
	// -------------------------------------------------------

	const { youOwe, owesYou: owesYouList } = calculateNetDebts(calculatedPaymentOwed ?? [], activeUserId ?? '');

	const totalOwedToYou = owesYouList.reduce((sum, entry) => sum + entry.amount, 0);
	const totalYouOwe = youOwe.reduce((sum, entry) => sum + entry.amount, 0);
	const netBalance = totalOwedToYou - totalYouOwe;

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUserId) {
			return `${user.firstName} ${user.lastName} (You)`;
		}
		return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
	}

	function getInitialsFromId(userId: string): string {
		const user = users.find((user) => user._id === userId);
		if (!user) return '??';
		const firstInitial = user.firstName?.[0] ?? '';
		const lastInitial = user.lastName?.[0] ?? '';
		return (firstInitial + lastInitial).toUpperCase();
	}

	const [logPaymentForm, setLogPaymentForm] = useState(false);
	const handleLogPayment = () => {
		setLogPaymentForm(true);
	};
	const cancelLogPayment = () => {
		setLogPaymentForm(false);
	};

	const [showOwesYou, setShowOwesYou] = useState(true);

	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <BudgetSmallWidget totalOwedToYou={totalOwedToYou} totalYouOwe={totalYouOwe} netBalance={netBalance} />;
			case 'medium':
				return <BudgetMediumWidget totalOwedToYou={totalOwedToYou} totalYouOwe={totalYouOwe} netBalance={netBalance} />;
			case 'large':
				return <BudgetLargeWidget youOwe={youOwe} owesYou={owesYouList} />;
		}
	}

	return (
		<motion.div className="flex-row-center space-x-4 size-full p-2 bg-white"
			initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

function BudgetSmallWidget({ totalOwedToYou, totalYouOwe, netBalance }: BudgetSmallWidgetProps & { netBalance: number }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="text-sm font-semibold text-gray-700 mb-2">Smart Split</div>
      
      <div className="space-y-2">
        <div>
          <div className="text-xs text-green-600 font-medium">Owed to you</div>
          <div className="text-sm font-bold text-green-600">
            ${formatNumber(totalOwedToYou)}
          </div>
        </div>
        
        <div>
          <div className="text-xs text-red-600 font-medium">You owe</div>
          <div className="text-sm font-bold text-red-600">
            ${formatNumber(totalYouOwe)}
          </div>
        </div>
      </div>
    </div>
  );
}

function BudgetMediumWidget({totalOwedToYou, totalYouOwe, netBalance}: BudgetSmallWidgetProps & { netBalance: number }) {
  return (
    <div className="flex flex-col h-full justify-center">
      <div className="text-center mb-4">
        <div className="text-sm font-semibold text-gray-700">Smart Split</div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="text-center">
          <div className="text-xs font-medium text-green-700 mb-1">Owed to you</div>
          <div className="text-base font-bold text-green-600">
            ${formatNumber(totalOwedToYou)}
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-xs font-medium text-red-700 mb-1">You owe</div>
          <div className="text-base font-bold text-red-600">
            ${formatNumber(totalYouOwe)}
          </div>
        </div>
      </div>
      
      <div className="mt-3 text-center">
        <div className={`text-xs font-medium ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          Net: ${formatNumber(Math.abs(netBalance))}
        </div>
      </div>
    </div>
  );
}

function BudgetLargeWidget({
  youOwe,
  owesYou,
}: BudgetLargeWidgetProps) {
  const members = useAppSelector(selectTrip)!.members;
  const lookup = (id: string) =>
    members.find(m => m._id === id)?.firstName || 'Unknown';

  return (
    <div className="flex flex-col h-full p-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-base font-bold text-gray-900">Smart Split</h3>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <ArrowUpIcon size={12} className="text-green-600" />
            <span className="text-xs font-medium text-green-700">Owed to you</span>
          </div>
          <div className="text-sm font-bold text-green-600">
            ${formatNumber(owesYou.reduce((sum, entry) => sum + entry.amount, 0))}
          </div>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-2 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <ArrowDownIcon size={12} className="text-red-600" />
            <span className="text-xs font-medium text-red-700">You owe</span>
          </div>
          <div className="text-sm font-bold text-red-600">
            ${formatNumber(youOwe.reduce((sum, entry) => sum + entry.amount, 0))}
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 space-y-2">
        {/* Owes You */}
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-1 flex items-center justify-center gap-1">
            <ArrowUpIcon size={12} className="text-green-600" />
            Owes You ({owesYou.length})
          </h4>
          <div className="space-y-1">
            {owesYou.length > 0 ? (
              owesYou.map(entry => (
                <div key={entry.user_id} className="flex items-center justify-between p-1.5 bg-gray-50 rounded-md">
                  <span className="text-xs font-medium text-gray-800">
                    {lookup(entry.user_id)}
                  </span>
                  <span className="text-xs font-bold text-green-600">
                    ${formatNumber(entry.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-xs text-gray-500 text-center py-1">No one owes you</div>
            )}
          </div>
        </div>

        {/* You Owe */}
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-1 flex items-center justify-center gap-1">
            <ArrowDownIcon size={12} className="text-red-600" />
            You Owe ({youOwe.length})
          </h4>
          <div className="space-y-1">
            {youOwe.length > 0 ? (
              youOwe.map(entry => (
                <div key={entry.user_id} className="flex items-center justify-between p-1.5 bg-gray-50 rounded-md">
                  <span className="text-xs font-medium text-gray-800">
                    {lookup(entry.user_id)}
                  </span>
                  <span className="text-xs font-bold text-red-600">
                    ${formatNumber(entry.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-xs text-gray-500 text-center py-1">You owe no one</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}