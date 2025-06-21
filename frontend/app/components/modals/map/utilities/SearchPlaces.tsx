import {type ChangeEvent, type FocusEvent, type JSX, type Ref, useContext, useRef, useState} from "react";
import {motion} from "motion/react";
import {v4 as uuid} from "uuid";
import {
    PlacesAutocompleteSuggestionList,
    getSuggestionPreviewInfo, type SearchPlacesAutocompleteOptions,
    usePlacesAutocompleteSuggestions, PlacesAutocompleteContext
} from "~/components/modals/map/utilities/Autocomplete";
import {useMapAPIContext} from "~/components/modals/map/Contexts";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";

type SearchPlacesComboboxProps = {
    placeholder?: string;
    inputRef?: Ref<HTMLInputElement>;
    inputFocused: boolean;
    onInputFocusChange: (focused: boolean) => void;
    featurePills?: SearchPlacesComboboxFeaturePill[];
    setFeaturePills?: (pills: SearchPlacesComboboxFeaturePill[]) => void;
    selectPlace: Parameters<typeof usePlacesAutocompleteSuggestions>[2];
    confirmSearch?: (keyword: string) => void;
} & SearchPlacesComboboxOptions;

export type SearchPlacesComboboxFeaturePill = {
    id: string;
    text: string;
};

export type SearchPlacesComboboxOptions = {
    hideSearchAction?: boolean;
    hideDefaultSuggestionList?: boolean;
    disableSearchText?: boolean;
    noContentShadow?: boolean;
    fullSizeInput?: boolean;
};

export function SearchPlacesCombobox(props: SearchPlacesComboboxProps) {
    const {
        placeholder, inputRef, inputFocused, onInputFocusChange,
        featurePills, setFeaturePills,
        confirmSearch, selectPlace,
        hideSearchAction, hideDefaultSuggestionList, disableSearchText, noContentShadow, fullSizeInput,
    } = props;
    const { searchString, setSearchString, fetchSuggestions, resetSession } = useContext(PlacesAutocompleteContext)!;

    function updateSearchString(newSearchString: string) {
        setSearchString(newSearchString);
        fetchSuggestions(newSearchString);
    }

    function handleLoseFocus(event: FocusEvent<HTMLInputElement>) {
        if (document.activeElement !== event.target) {
            onInputFocusChange(false);
            resetSession();
        }
    }

    function handleSearchAction() {
        if (!disableSearchText && confirmSearch) {
            confirmSearch(searchString);
        }
    }

    return (
        <motion.div
            className={`flex flex-col size-full z-10
            bg-white rounded-full ${noContentShadow ? "" : "control-shadow"}`}
            style={{ borderRadius: "25px" }}
            layout
        >
            <motion.div className={`flex flex-row items-center h-full justify-between ${fullSizeInput ? "" : "ml-6 mr-3"} my-2 overflow-hidden`} layout>
                <motion.div className="size-full" layout="size">
                    {(featurePills && featurePills.length > 0) ? (
                        <FeaturePillGallery featurePills={featurePills} setFeaturePills={setFeaturePills!} />
                    ) : (
                        <motion.input className="size-full text-inherit focus:outline-none"
                                      type="text" placeholder={placeholder ?? "Search..."}
                                      value={searchString}
                                      onChange={(event) => updateSearchString(event.target.value)}
                                      onFocus={() => onInputFocusChange(true)}
                                      onBlur={handleLoseFocus}
                                      ref={inputRef}
                                      layout="position"
                        />
                    )}
                </motion.div>
                <motion.div className="flex flex-row justify-center gap-2 text-gray-400" layout="position">
                    {searchString !== "" && (
                        <button className="flex items-center text-3xl"
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => updateSearchString("")}>
                            <CloseIcon fontSize="inherit" />
                        </button>
                    )}
                    {!hideSearchAction && (
                        <button onClick={handleSearchAction}>
                            <SearchIcon fontSize="large" />
                        </button>
                    )}
                </motion.div>
            </motion.div>
            {(!hideDefaultSuggestionList && inputFocused) && (
                <PlacesAutocompleteSuggestionList focused={inputFocused} />
            )}
        </motion.div>
    );
}

function FeaturePillGallery({ featurePills, setFeaturePills }: Pick<Required<SearchPlacesComboboxProps>, "featurePills" | "setFeaturePills">) {

    function removeFeaturePill(pill: SearchPlacesComboboxFeaturePill) {
        setFeaturePills(
            featurePills.filter((featurePill) => featurePill.id !== pill.id)
        );
    }

    return (
        <motion.div className="flex flex-row flex-wrap gap-1" layout>
            {featurePills.map((featurePill, index) => (
                <div className="flex flex-row w-fit">
                    <p>{featurePill.text}</p>
                    <button onClick={() => removeFeaturePill(featurePill)}>
                        <CloseIcon fontSize="small" />
                    </button>
                </div>
            ))}
        </motion.div>
    );
}