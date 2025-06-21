import {createContext, type JSX, useContext, useEffect, useRef, useState} from "react";
import {motion} from "motion/react";
import {
    createMapGooglePlace, createNewPlace,
    type MapGooglePlace,
    placeCompleteFieldMask, placeEssentialsFieldMask,
    type PlacePreviewInfo
} from "~/components/modals/map/utilities/Places";
import {useMapAPIContext} from "~/components/modals/map/Contexts";
import {debugLog, type Optional} from "~/components/modals/map/shared";

export type PlacesAutocompleteSuggestionsState = {
    fetchSuggestions: (searchString: string) => void;
    isLoading: boolean;
    confirmSuggestion: (suggestion: google.maps.places.AutocompleteSuggestion) => void;
    resetSession: () => void;
};

export type SearchPlacesAutocompleteOptions = {
    fetchEssentialsOnly?: boolean;
    requestOptions?: Partial<google.maps.places.AutocompleteRequest>;
};

export const PlacesAutocompleteContext = createContext<Optional<{
    searchString: string;
    setSearchString: (searchString: string) => void;
    suggestions: google.maps.places.AutocompleteSuggestion[];
    setSuggestions: (suggestions: google.maps.places.AutocompleteSuggestion[]) => void;
} & PlacesAutocompleteSuggestionsState>>(null);


export function usePlacesAutocompleteSuggestions(
    suggestions: google.maps.places.AutocompleteSuggestion[],
    setSuggestions: (suggestions: google.maps.places.AutocompleteSuggestion[]) => void,
    selectPlace: (place: Optional<MapGooglePlace>) => void,
    searchOptions: SearchPlacesAutocompleteOptions = {},
): PlacesAutocompleteSuggestionsState {
    const { map, placesLibrary } = useMapAPIContext();

    const sessionToken = useRef<google.maps.places.AutocompleteSessionToken>(null);
    const [isLoading, setIsLoading] = useState(false);

    const {fetchEssentialsOnly, requestOptions} = searchOptions;

    function resetSession() {
        if (!isLoading && sessionToken.current) {
            debugLog("End Places Autocomplete session", sessionToken.current);
            sessionToken.current = null;
        }
    }

    return {
        fetchSuggestions: (searchString: string) => {
            if (!placesLibrary || isLoading) return;

            if (searchString === "") {
                if (suggestions.length > 0) {
                    setSuggestions([]);
                }
                return;
            }

            const {AutocompleteSessionToken, AutocompleteSuggestion} = placesLibrary;

            if (!sessionToken.current) {
                sessionToken.current = new AutocompleteSessionToken();
                debugLog("Begin Places Autocomplete session", sessionToken.current);
            }

            const request: google.maps.places.AutocompleteRequest = {
                locationBias: map?.getCenter(),
                ...requestOptions,
                input: searchString,
                sessionToken: sessionToken.current,
            };
            setIsLoading(true);
            AutocompleteSuggestion.fetchAutocompleteSuggestions(request).then((result) => {
                setIsLoading(false);
                setSuggestions(result.suggestions);
            });
        },
        isLoading,
        confirmSuggestion: (suggestion: google.maps.places.AutocompleteSuggestion) => {
            const previewInfo = getSuggestionPreviewInfo(suggestion);
            if (!placesLibrary || !previewInfo) return;

            const googlePlace = suggestion.placePrediction!.toPlace();

            debugLog(`Fetching Places details for ID ${googlePlace.id}...`);

            const fieldMask = fetchEssentialsOnly ? placeEssentialsFieldMask : placeCompleteFieldMask;
            googlePlace.fetchFields({fields: fieldMask}).then(() => {
                resetSession();

                const mapGooglePlace = createMapGooglePlace(googlePlace, previewInfo);
                selectPlace(mapGooglePlace);
            });
        },
        resetSession,
    };
}

export function getSuggestionPreviewInfo(suggestion: google.maps.places.AutocompleteSuggestion): Optional<PlacePreviewInfo> {
    const prediction = suggestion.placePrediction;
    if (!prediction) return null;
    return {
        id: prediction.placeId,
        name: prediction.mainText!.text,
        address: prediction.secondaryText!.text,
        types: prediction.types,
    };
}

export type AutocompleteSuggestionListProps = {
    focused: boolean
};

export function PlacesAutocompleteSuggestionList({ focused }: AutocompleteSuggestionListProps) {
    const { suggestions, confirmSuggestion } = useContext(PlacesAutocompleteContext)!;

    return (
        <motion.div className={`flex flex-col px-3 ${suggestions.length > 0 ? "pt-6 pb-3" : ""}`}
                    onMouseDown={(event) => event.preventDefault()} layout="size">
            {suggestions.map((suggestion) => {
                const placePreview = suggestion.placePrediction;
                if (!placePreview) return <></>;
                return (
                    <div key={placePreview.placeId}
                         className="flex flex-col px-3 py-1 rounded-xl cursor-pointer
                             hover:bg-light-sage/75 transition-all"
                         onClick={() => confirmSuggestion(suggestion)}>
                        <p>{formatAutocompleteText(placePreview.mainText)}</p>
                        <p>{formatAutocompleteText(placePreview.secondaryText)}</p>
                    </div>
                );
            })}
        </motion.div>
    );
}

function formatAutocompleteText(text: google.maps.places.FormattableText | null) {
    if (!text) return <></>;
    const rawString = text.text;

    let lastEndOffset = 0;

    const elements: JSX.Element[] = [];
    for (const range of text.matches) {
        const element = (
            <>
                <span>{rawString.substring(lastEndOffset, range.startOffset)}</span>
                <span className="font-bold">
                        {rawString.substring(range.startOffset, range.endOffset)}
                    </span>
            </>
        );
        lastEndOffset = range.endOffset;
        elements.push(element);
    }
    if (lastEndOffset < rawString.length) {
        elements.push((
            <span>{rawString.substring(lastEndOffset, rawString.length)}</span>
        ));
    }
    return elements;
}