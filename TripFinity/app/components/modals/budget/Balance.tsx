import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';
import ButtonGroup from "~/components/ButtonGroup";
import TextAvatar from "~/components/TextAvatar";

export default function Balance() {
	const activeUser = useAppSelector(selectActiveUser);
	// const users = useAppSelector(selectUsers);

	const users = useAppSelector(selectUsers);

	// console.log('activeUser', activeUser);
	// console.log('calculatedPaymentOwed', calculatedPaymentOwed);

	const paymentsOwedToYou: { senderId: number; receiverId: number; amount: number }[] = [
        {
            senderId: 9999,
            receiverId: 8888,
            amount: 3.14,
        }
    ];

	const paymentsYouOwe: { senderId: number; receiverId: number; amount: number }[] = [];

	calculatedPaymentOwed.map((payment) => {
		if (payment.senderId == activeUser) {
			paymentsYouOwe.push(payment);
		}
		if (payment.receiverId == activeUser) {
			paymentsOwedToYou.push(payment);
		}
	});

	// console.log('paymentsYouOwe', paymentsYouOwe);
	// console.log('paymentsOwedToYou', paymentsOwedToYou);

	const [owesYou, setOwesYou] = useState(true);

	return (
        <div className="grow flex flex-col gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl">
            <div className="flex flex-row gap-10 h-10">
                <ButtonGroup titles={{
                    "Owes You": true,
                    "You owe": false,
                }} selectedItems={owesYou} setSelectedItems={(items) => setOwesYou(items[0])} />
            </div>
            <div className="grow flex flex-col gap-5">
                {owesYou
                    ? paymentsOwedToYou.map((paymentOwedToYou) => (
                        <div className="flex flex-row gap-5 items-center">
                            <TextAvatar text="RS" color="lightcyan" additionalStyling="" />
                            <div className="px-4 py-2 rounded-2xl control-shadow">
                                {paymentOwedToYou.senderId} Owes you ${paymentOwedToYou.amount}
                            </div>
                        </div>
                    ))
                    : paymentsYouOwe.map((paymentYouOwe) => (
                        <div className="flex flex-row gap-5 items-center">
                            <TextAvatar text="RS" color="lightcyan" additionalStyling="" />
                            <div className="px-4 py-2 rounded-2xl control-shadow">
                                You owe {paymentYouOwe.receiverId} ${paymentYouOwe.amount}
                            </div>
                        </div>
                    ))}
            </div>
            <div>
                <div className="py-2 w-fit">
                    Balance: +$130.34 (owed to you)
                </div>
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
