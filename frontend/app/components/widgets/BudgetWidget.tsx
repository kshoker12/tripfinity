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
				return <BudgetSmallWidget totalOwedToYou={totalOwedToYou} totalYouOwe={totalYouOwe} />;
			case 'medium':
				return <BudgetMediumWidget totalOwedToYou={totalOwedToYou} totalYouOwe={totalYouOwe}/>;
			case 'large':
				return <BudgetLargeWidget youOwe={youOwe} owesYou={owesYouList}/>;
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

function BudgetSmallWidget({ totalOwedToYou, totalYouOwe }: BudgetSmallWidgetProps) {
  return (
    <div>
      <div className="mb-4">
        <div className="font-semibold text-gray-700 text-[1vw]">Owed to you:</div>
        <div className="text-green-600 text-[1.5vw] font-bold">
          ${formatNumber(totalOwedToYou)}
        </div>
      </div>
      <div>
        <div className="font-semibold text-gray-700 text-[1vw]">You owe:</div>
        <div className="text-red-600 text-[1.5vw] font-bold">
          ${formatNumber(totalYouOwe)}
        </div>
      </div>
    </div>
  );
}

function BudgetMediumWidget({totalOwedToYou, totalYouOwe}: BudgetSmallWidgetProps) {
  return (
	<div className="flex flex-row justify-start space-x-6">
		<div className="flex flex-col">
			<span className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-medium text-gray-500">Owed to you</span>
			<span className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-semibold text-green-600">
			${formatNumber(totalOwedToYou)}
			</span>
		</div>
		<div className="flex flex-col">
			<span className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-medium text-gray-500">You owe</span>
			<span className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-semibold text-red-600">
			${formatNumber(totalYouOwe)}
			</span>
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
    <div className="p-4 flex flex-col gap-6 h-full w-full">
      {/* Owes You */}
      <div className="flex flex-col">
        <h3 className="text-xl font-extrabold text-gray-700 mb-2 border-b border-gray-300 pb-1">
          Owes You
        </h3>
        {owesYou.length > 0 ? (
          owesYou.map(entry => (
            <div
              key={entry.user_id}
              className="flex items-center justify-between py-1"
            >
              <span className="font-medium text-gray-800 text-lg md:text-xl">
                {lookup(entry.user_id)}
              </span>
              <span
                className="font-bold text-green-600 leading-none
                           text-[clamp(1rem,2vw,1.7rem)]"
              >
                ${formatNumber(entry.amount)}
              </span>
            </div>
          ))
        ) : (
          <div className="italic text-base text-gray-500">
            No one owes you
          </div>
        )}
      </div>

      {/* You Owe */}
      <div className="flex flex-col">
        <h3 className="text-xl font-extrabold text-gray-700 mb-2 border-b border-gray-300 pb-1">
          You Owe
        </h3>
        {youOwe.length > 0 ? (
          youOwe.map(entry => (
            <div
              key={entry.user_id}
              className="flex items-center justify-between py-1"
            >
              <span className="font-medium text-gray-800 text-lg md:text-xl">
                {lookup(entry.user_id)}
              </span>
              <span
                className="font-bold text-red-600 leading-none
                           text-[clamp(1rem,2vw,1.7rem)]"
              >
                ${formatNumber(entry.amount)}
              </span>
            </div>
          ))
        ) : (
          <div className="italic text-base text-gray-500">
            You owe no one
          </div>
        )}
      </div>
    </div>
  );
}