import {Button, InputAdornment, InputBase, inputBaseClasses, TextField} from '@mui/material';
import { useState } from 'react';
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ButtonGroup from "~/components/ButtonGroup";
import PrimaryTextButton from "~/components/PrimaryTextButton";

// const examplePeopleOweYou = [
//     { name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
//     { name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
// ];

// const examplePeopleYouOwe = [
//     { name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
//     { name: 'Elton John', firstName: 'Elton', lastName: 'John' },
// ];

enum SplitStrategy {
    Even = "even",
    Custom = "custom",
}

function ExpenseEditor() {

	const [amount, setAmount] = useState("");
	const [splitType, setSplitType] = useState(SplitStrategy.Even);
    const [description, setDescription] = useState("");

	const handleSubmit = () => {
		console.log(splitType, amount);
	};

	return (
        <div className="flex flex-col justify-between h-full">
            <div className="flex flex-col gap-4 text-lg whitespace-nowrap">
                <div className="flex flex-col gap-1">
                    <h1 className="font-bold text-2xl">Add Group Expense</h1>
                    <p>Enter amount to be split amongst group members.</p>
                </div>
                <div
                    className={`flex flex-row gap-2.5 items-center
                            size-full px-3 py-2
                            bg-white rounded-4xl control-shadow`}
                >
                    <AttachMoneyIcon color="inherit" />
                    <InputBase
                        placeholder="3.14"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        sx={{
                            width: '100%',
                            fontSize: '1rem',
                            [`& .${inputBaseClasses.input}`]: {
                                paddingBottom: 0.4,
                            },
                        }}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <p>How would you like to split the expense?</p>
                    <div className="flex flex-col gap-5 h-10">
                        <ButtonGroup titles={{
                            "Even": SplitStrategy.Even,
                            "Custom": SplitStrategy.Custom,
                        }}
                                     selectedItems={splitType}
                                     setSelectedItems={(items) => setSplitType(items[0])}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-1.5">
                    <p>Add a description:</p>
                    <textarea
                        cols={40}
                        rows={5}
                        placeholder="Enter a description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        className="h-30 min-h-30 p-3 mb-10 placeholder:text-gray-400 rounded-3xl control-shadow"
                    ></textarea>
                </div>
            </div>
            <div className="flex flex-row h-12">
                <PrimaryTextButton onClick={handleSubmit} text="Submit Expense" />
            </div>
        </div>
	);
}

export default ExpenseEditor;
