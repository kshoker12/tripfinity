import type {ViewType} from "~/components/modals/DocumentModal/DocumentModal";
import {useAppDispatch, useAppSelector} from "~/store/hooks";
import {selectPersonalCodes, selectSharedCodes} from "~/store/selectors/documentSelectors";
import {useState} from "react";
import AddCodeDialog from "~/components/modals/DocumentModal/AddCodeDialog";
import { v4 as uuidv4 } from 'uuid';
import {addPersonalCode, addSharedCode} from "~/store/slices/documentSlice";
import React from "react";

interface CodesViewProps {
	view: ViewType;
}

function Codes({view}: CodesViewProps) {
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const dispatch = useAppDispatch();

    const addCode = () => {
        setIsAddDialogOpen(true);
    };

    const handleSaveCode = (code: string, name: string) => {
        console.log('Saving code:', code, 'with name:', name);
        const newCode = {
            id: uuidv4(),
            value: code,
            name: name
        };

        if (view) {
            dispatch(addPersonalCode(newCode));
        } else {
            dispatch(addSharedCode(newCode));
        }

    };

    // Get correct codes for current view
    const codes = (view) ? useAppSelector(selectPersonalCodes) : useAppSelector(selectSharedCodes);

    return (
        <>
            <h1 className="font-sans font-bold text-white">Codes</h1>
            <div className="flex flex-col bg-[#121212] w-full h-full rounded-xl p-4 relative">
                <div className="overflow-y-auto flex-1 pr-2 mb-16">
                    {codes.map((code, index) => (
                        <React.Fragment key={code.id}>
                            <Code code={code.value} name={code.name}/>
                            {index < codes.length - 1 && (
                                <hr className="border-gray-600 border-0.5"/>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                    <button
                        className="bg-gray-700 hover:bg-gray-800 w-full rounded-xl font-bold text-white text-3xl p-3 transition-colors"
                        onClick={addCode}
                    >
                        +
                    </button>
                </div>
            </div>

            <AddCodeDialog
                open={isAddDialogOpen}
                onClose={() => setIsAddDialogOpen(false)}
                onSave={handleSaveCode}
            />
        </>
    );
}

interface CodeProps {
    code: string;
    name: string;
}

/** Individual code for AirBnB etc. **/
function Code({ code, name }: CodeProps) {
    return (
        <div className="flex flex-col w-full h-[50px] justify-between">
            <span className="text-gray-400 text-sm">{name}</span>
            <h2 className="font-bold text-2xl text-white">{code}</h2>
            {/*<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">Add/Remove People</button>*/}
        </div>
    );
}

export default Codes;
