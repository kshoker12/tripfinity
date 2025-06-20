import type {ViewType} from "~/components/modals/DocumentModal/DocumentModal";
import {useAppDispatch, useAppSelector} from "~/store/hooks";
import {selectPersonalCodes, selectSharedCodes} from "~/store/selectors/documentSelectors";
import {useState} from "react";
import AddCodeDialog from "~/components/modals/DocumentModal/AddCodeDialog";
import { v4 as uuidv4 } from 'uuid';
import {addPersonalCode, addSharedCode, removePersonalCode, removeSharedCode} from "~/store/slices/documentSlice";
import React from "react";
import {selectActiveUser } from "~/store/selectors/appSelectors";
import type {Code} from "~/types/documentTypes";

interface CodesViewProps {
    view: ViewType
}

function Codes({view}: CodesViewProps) {
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const dispatch = useAppDispatch();

    const activeUser: number = useAppSelector(selectActiveUser);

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
            dispatch(addPersonalCode({
                userID: activeUser,
                code: newCode
            }));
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
                            <Code code={code} view={view}/>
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
    code: Code
    view: ViewType;
}

/** Individual code for AirBnB etc. **/
function Code({ code, view }: CodeProps) {
    return (
        <div className="relative group flex flex-col w-full h-[50px] justify-between">
            <DeleteButton view={view} codeID={code.id}/>
            <span className="text-gray-400 text-sm">{code.name}</span>
            <h2 className="font-bold text-2xl text-white">{code.value}</h2>
            {/*<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">Add/Remove People</button>*/}
        </div>
    );
}

interface DeleteButtonProps {
    view: ViewType;
    codeID: string;
}

function DeleteButton({ view, codeID }: DeleteButtonProps) {
    const dispatch = useAppDispatch();
    const activeUser = useAppSelector(selectActiveUser);

    const handleDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        e.stopPropagation();

        if (view) {
            dispatch(removePersonalCode({
                userID: activeUser,
                codeID: codeID
            }));
        } else {
            dispatch(removeSharedCode(codeID));
        }
    };

    return <>
        <button
            onClick={handleDelete}
            className="absolute top-0 right-0 w-6 h-6 rounded-full bg-white opacity-0
                         group-hover:opacity-100 transition-opacity duration-200 ease-in-out
                         flex items-center justify-center shadow-md hover:bg-gray-100 z-10"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="red"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>

    </>
}

export default Codes;