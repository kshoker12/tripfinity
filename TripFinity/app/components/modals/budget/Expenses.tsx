import { Button } from '@mui/material';
import { useState } from 'react';
import groupPurchase from '../../../data/groupPurchase2.json';
import transactions from '../../../data/transaction2.json';
import { useAppSelector } from '~/store/hooks';
import { selectActiveUser } from '~/store/selectors/appSelectors';
import ButtonGroup from "~/components/ButtonGroup";

export default function Expenses() {
	const [historyView, setHistoryView] = useState('personalPaymentHistory');

	const activeUser = useAppSelector(selectActiveUser);

	const personalPaymentHistory: { senderId: number; receiverId: number; amount: number; date: string; method: string }[] = [];

	// console.log('transactions', transactions);

	transactions.map((transaction) => {
		if (transaction.receiverId === activeUser || transaction.senderId === activeUser) {
			personalPaymentHistory.push(transaction);
		}
	});

	// console.log('personalPaymentHistory', personalPaymentHistory);

	return (
        <div className="grow flex flex-col gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl whitespace-nowrap">
            <div className="flex flex-col gap-5 h-10">
                <ButtonGroup titles={{
                    "Your Payment History": "personalPaymentHistory",
                    "Group Expenses": "groupExpenses"
                }}
                             selectedItems={historyView}
                             setSelectedItems={(items) => setHistoryView(items[0] ?? null)} />
            </div>
            <div className="flex flex-col gap-5">
                {historyView === 'personalPaymentHistory' &&
                    personalPaymentHistory.map((payment) => (
                        <div className="flex flex-row rounded-4xl control-shadow">
                            <div className="flex flex-col w-1/3 items-center justify-center text-lg overflow-hidden">
                                <p>{payment.date}</p>
                            </div>
                            <div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
                                {payment.receiverId === activeUser && (
                                    <p>You paid {payment.receiverId} ${payment.amount} via {payment.method}</p>
                                )}
                                {payment.receiverId !== activeUser && (
                                    <p>{payment.senderId} paid you ${payment.amount} via {payment.method}</p>
                                )}
                            </div>
                        </div>
                    ))
                }
                {historyView === 'groupExpenses' &&
                    groupPurchase.map((purchase) => (
                        <div className="flex flex-row rounded-4xl control-shadow">
                            <div className="flex flex-col w-1/3 items-center justify-center text-lg overflow-hidden">
                                <p>{purchase.date}</p>
                            </div>
                            <div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
                                <p>{purchase.purchaserId} paid ${purchase.cost} for {purchase.description}</p>
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
	);
}

// const examplePeopleOweYou = [
// 	{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
// 	{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
// ];
// const examplePeopleYouOwe = [
// 	{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
// 	{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
// ];
// const self = {
// 	name: 'John Doe (You)',
// 	firstName: 'John',
// 	lastName: 'Doe',
// };

// const transactions = [
// 	{ sender: examplePeopleOweYou[0], receiver: self, amount: 10.54, date: 'June 5, 2025' },
// 	{ sender: examplePeopleOweYou[1], receiver: self, amount: 20.23, date: 'June 3, 2025' },
// 	{ sender: self, receiver: examplePeopleYouOwe[0], amount: 100.57, date: 'June 1, 2025' },
// 	{ sender: self, receiver: examplePeopleOweYou[1], amount: 2.23, date: 'May 30, 2025' },
// ];

// const groupExpenses = [
// 	{ purchaser: examplePeopleOweYou[0], date: 'May 20, 2025', amount: 1060.54, description: 'Plane tickets' },
// 	{ purchaser: examplePeopleOweYou[1], date: 'May 22, 2025', amount: 67.54, description: 'Dinner at Taco Bell' },
// ];
