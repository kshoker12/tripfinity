import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectModalState, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';

function Balance(props) {
	const { pageTitle } = props;

    const activeUser = useAppSelector(selectActiveUser);
    // const users = useAppSelector(selectUsers);

    const users =  useAppSelector(selectUsers);

    console.log("activeUser", activeUser);

    console.log("calculatedPaymentOwed", calculatedPaymentOwed);

    const paymentsOwedToYou: { senderId: number; receiverId: number; amount: number; }[] = [];

	const paymentsYouOwe: { senderId: number; receiverId: number; amount: number; }[] = [];

    calculatedPaymentOwed.map((payment) => {
        if (payment.senderId == activeUser) {
            paymentsYouOwe.push(payment);
        }
        if (payment.receiverId == activeUser) {
            paymentsOwedToYou.push(payment);
        }
    })

    console.log("paymentsYouOwe", paymentsYouOwe);
    console.log("paymentsOwedToYou", paymentsOwedToYou);

	const [owesYou, setOwesYou] = useState(true);

	// const examplePeopleOweYou = [
	// 	{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
	// 	{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
	// ];
	// const examplePeopleYouOwe = [
	// 	{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
	// 	{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
	// ];

	const buttonClass = (key: boolean) => {
		return `px-4 py-2 rounded-2xl border border-gray-400 px-4 py-2 cursor-pointer transition ${owesYou === key ? 'bg-gray-400 text white' : 'bg-transparent hover:bg-gray-200'}`;
	};

	return (
		<div className="rounded">
			<div className="inline-block border border-gray-400 px-4 py-2 rounded-2xl">Balance: +$130.34 (owed to you)</div>
			<div className="border rounded-2xl px-4 py-2">
				<div className="flex space-x-2">
					<div className={buttonClass(true)} onClick={() => setOwesYou(true)}>
						Owes You
					</div>
					<div className={buttonClass(false)} onClick={() => setOwesYou(false)}>
						You Owe
					</div>
				</div>
				{owesYou
					? paymentsOwedToYou.map((paymentOwedToYou) => (
							<div className="flex space-x-2 mb-2">
								<div className="w-10 h-10 border rounded-full flex items-center justify-center text-sm font-medium">
									RS
								</div>
								<div className="border rounded-2xl px-4 py-2">{paymentOwedToYou.senderId} Owes you ${paymentOwedToYou.amount}</div>
							</div>
					  ))
					: paymentsYouOwe.map((paymentYouOwe) => (
							<div className="flex space-x-2 mb-2">
								<div className="w-10 h-10 border rounded-full flex items-center justify-center text-sm font-medium">
									RS
								</div>
								<div className="border rounded-2xl px-4 py-2">You owe {paymentYouOwe.receiverId} ${paymentYouOwe.amount}</div>
							</div>
					  ))}
			</div>
		</div>
	);
}

export default Balance;
