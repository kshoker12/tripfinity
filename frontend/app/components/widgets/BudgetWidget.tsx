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
import { DollarSignIcon, ArrowUpIcon, ArrowDownIcon, TrendingUpIcon, WalletIcon } from 'lucide-react';

export const budgetPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

interface BudgetSmallWidgetProps {
  totalOwedToYou: number;
  totalYouOwe: number;
  netBalance: number;
}

interface BudgetLargeWidgetProps {
  youOwe: { user_id: string; amount: number }[];
  owesYou: { user_id: string; amount: number }[];
  totalOwedToYou: number;
  totalYouOwe: number;
  netBalance: number;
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
				return <BudgetLargeWidget youOwe={youOwe} owesYou={owesYouList} totalOwedToYou={totalOwedToYou} totalYouOwe={totalYouOwe} netBalance={netBalance} />;
		}
	}

	return (
		<motion.div className="flex-row-center space-x-4 size-full"
			initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

function BudgetSmallWidget({ totalOwedToYou, totalYouOwe, netBalance }: BudgetSmallWidgetProps) {
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-1.5 sm:p-2">
        <div className="flex items-center gap-1 mb-0.5 sm:mb-1">
          <WalletIcon size={10} className="sm:w-2.5 sm:h-2.5 text-white/90" />
          <h3 className="text-[8px] sm:text-[10px] font-bold">Smart Split</h3>
        </div>
        <p className="text-white/80 text-[6px] sm:text-[8px] font-medium">
          Split expenses & track payments
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-1.5 sm:p-2">
        <div className="space-y-1 sm:space-y-1.5">
          <div className="bg-green-50 border border-green-200 rounded-lg p-1.5 sm:p-2">
            <div className="flex items-center gap-0.5 sm:gap-1 mb-0.5">
              <ArrowDownIcon size={8} className="sm:w-2 sm:h-2 text-green-600" />
              <span className="text-[8px] sm:text-[10px] text-green-700 font-medium">Owed to you</span>
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-green-600">
              ${formatNumber(totalOwedToYou)}
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-1.5 sm:p-2">
            <div className="flex items-center gap-0.5 sm:gap-1 mb-0.5">
              <ArrowUpIcon size={8} className="sm:w-2 sm:h-2 text-red-600" />
              <span className="text-[8px] sm:text-[10px] text-red-700 font-medium">You owe</span>
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-red-600">
              ${formatNumber(totalYouOwe)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BudgetMediumWidget({totalOwedToYou, totalYouOwe, netBalance}: BudgetSmallWidgetProps) {
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-1.5 sm:p-2">
        <div className="flex items-center gap-1 mb-0.5 sm:mb-1">
          <WalletIcon size={12} className="sm:w-3 sm:h-3 text-white/90" />
          <h3 className="text-[10px] sm:text-xs font-bold">Smart Split</h3>
        </div>
        <p className="text-white/80 text-[8px] sm:text-[10px] font-medium">
          Split expenses & track payments
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-1.5 sm:p-2">
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mb-2 sm:mb-3">
          <div className="bg-green-50 border border-green-200 rounded-lg p-1.5 sm:p-2 text-center">
            <div className="flex items-center justify-center gap-0.5 sm:gap-1 mb-0.5 sm:mb-1">
              <ArrowDownIcon size={8} className="sm:w-2.5 sm:h-2.5 text-green-600" />
              <span className="text-[8px] sm:text-[10px] font-medium text-green-700">Owed to you</span>
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-green-600">
              ${formatNumber(totalOwedToYou)}
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-1.5 sm:p-2 text-center">
            <div className="flex items-center justify-center gap-0.5 sm:gap-1 mb-0.5 sm:mb-1">
              <ArrowUpIcon size={8} className="sm:w-2.5 sm:h-2.5 text-red-600" />
              <span className="text-[8px] sm:text-[10px] font-medium text-red-700">You owe</span>
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-red-600">
              ${formatNumber(totalYouOwe)}
            </div>
          </div>
        </div>
        
        <div className="text-center">
          <div className={`text-[8px] sm:text-[10px] font-medium px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg ${netBalance >= 0 ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
            Net: {netBalance >= 0 ? '' : '-'}${formatNumber(Math.abs(netBalance))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BudgetLargeWidget({
  youOwe,
  owesYou,
  totalOwedToYou,
  totalYouOwe,
  netBalance,
}: BudgetLargeWidgetProps) {
  const members = useAppSelector(selectTrip)!.members;
  const lookup = (id: string) =>
    members.find(m => m._id === id)?.firstName || 'Unknown';

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-2 sm:p-3">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
          <WalletIcon size={14} className="sm:w-4 sm:h-4 text-white/90" />
          <h3 className="text-sm font-bold">Smart Split</h3>
        </div>
        <p className="text-white/80 text-[10px] sm:text-xs font-medium">
          Split expenses & track payments
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto hide-scrollbar p-2 sm:p-3">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1 sm:mb-2">
              <ArrowDownIcon size={12} className="sm:w-4 sm:h-4 text-green-600" />
              <span className="text-[10px] sm:text-xs font-medium text-green-700">Owed to you</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-green-600">
              ${formatNumber(totalOwedToYou)}
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1 sm:mb-2">
              <ArrowUpIcon size={12} className="sm:w-4 sm:h-4 text-red-600" />
              <span className="text-[10px] sm:text-xs font-medium text-red-700">You owe</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-red-600">
              ${formatNumber(totalYouOwe)}
            </div>
          </div>
        </div>

        {/* Net Balance */}
        <div className="text-center mb-3 sm:mb-4">
          <div className={`text-[10px] sm:text-xs font-medium px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg ${netBalance >= 0 ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
            Net Balance: {netBalance >= 0 ? '' : '-'}${formatNumber(Math.abs(netBalance))}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 sm:space-y-3">
          {/* Owes You */}
          <div>
            <h4 className="text-[10px] sm:text-xs font-semibold text-gray-700 mb-1 sm:mb-2 flex items-center gap-1 sm:gap-2">
              <ArrowUpIcon size={10} className="sm:w-3 sm:h-3 text-green-600" />
              Owes You ({owesYou.length})
            </h4>
            <div className="space-y-1 sm:space-y-1.5">
              {owesYou.length > 0 ? (
                owesYou.map(entry => (
                  <div key={entry.user_id} className="flex items-center justify-between p-1.5 sm:p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-[10px] sm:text-xs font-medium text-gray-800">
                      {lookup(entry.user_id)}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-green-600">
                      ${formatNumber(entry.amount)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-[10px] sm:text-xs text-gray-500 text-center py-1.5 sm:py-2 bg-gray-50 rounded-lg">No one owes you</div>
              )}
            </div>
          </div>

          {/* You Owe */}
          <div>
            <h4 className="text-[10px] sm:text-xs font-semibold text-gray-700 mb-1 sm:mb-2 flex items-center gap-1 sm:gap-2">
              <ArrowDownIcon size={10} className="sm:w-3 sm:h-3 text-red-600" />
              You Owe ({youOwe.length})
            </h4>
            <div className="space-y-1 sm:space-y-1.5">
              {youOwe.length > 0 ? (
                youOwe.map(entry => (
                  <div key={entry.user_id} className="flex items-center justify-between p-1.5 sm:p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-[10px] sm:text-xs font-medium text-gray-800">
                      {lookup(entry.user_id)}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-red-600">
                      ${formatNumber(entry.amount)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-[10px] sm:text-xs text-gray-500 text-center py-1.5 sm:py-2 bg-gray-50 rounded-lg">You owe no one</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}