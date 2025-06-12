import type {ViewType} from "~/components/modals/DocumentModal/DocumentModal";
import {useAppSelector} from "~/store/hooks";
import {selectPersonalCodes, selectSharedCodes} from "~/store/selectors/documentSelectors";

interface CodesViewProps {
    view: ViewType
}

function Codes({view}: CodesViewProps) {
    const addCode = () => {
        //TODO open dialog to add a new code
    };

    // Get correct codes for current view
    const codes = (view) ? useAppSelector(selectPersonalCodes) : useAppSelector(selectSharedCodes);

    return (
        <>
            <h1 className="font-sans font-bold text-white">Codes</h1>
            <div className="flex flex-col bg-[#121212] w-full h-full rounded-xl justify-start p-4">
                <div className="flex flex-col justify-between w-full h-full">
                    <div>
                        {codes.map((code) => <Code code={code.value} />)}
                    </div>

                    <div className="flex justify-center w-full mb-2">
                        <button className="bg-gray-800 text-white w-19/20 rounded-xl font-bold text-3xl p-3" onClick={addCode}>
                            +
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

interface CodeProps {
    code: string;
}

/** Individual code for AirBnB etc. **/
function Code({ code }: CodeProps) {
    //TODO
    return (
        <div className="flex w-full h-[50px] justify-between">
            <h2 className="font-bold text-2xl text-white">{code}</h2>
            {/*<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">Add/Remove People</button>*/}
        </div>
    );
}

export default Codes;