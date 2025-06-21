import {Fragment, type JSX, useEffect, useState} from "react";
import {LayoutGroup, motion} from "motion/react";
import {useMapAPIContext, useMapPlaceSelectionContext, useMapSidePanelContext} from "~/components/modals/map/Contexts";
import {debugLog, type Optional, sidePanelContentLayoutId} from "../shared";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import {SidePanelMode} from "~/components/modals/map/SidePanel";
import ContentCarousel from "~/components/ContentCarousel";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarHalfIcon from "@mui/icons-material/StarHalf";
import StarIcon from "@mui/icons-material/Star";
import LocationPinIcon from "@mui/icons-material/LocationPin";
import LinkIcon from "@mui/icons-material/Link";
import PhoneIcon from "@mui/icons-material/Phone";
import PushPinIcon from "@mui/icons-material/PushPin";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PaidIcon from "@mui/icons-material/Paid";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import InfoOutlineIcon from "@mui/icons-material/InfoOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import BlockIcon from "@mui/icons-material/Block";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import ScheduleIcon from "@mui/icons-material/Schedule";

import {
    createMapGooglePlace, createNewPlace,
    type MapGooglePlace,
    placeCompleteFieldMask,
} from "~/components/modals/map/utilities/Places";

import mockGooglePlace from "../data/MockPlaceObject1.json";
import {useAppDispatch, useAppSelector} from "~/store/hooks";
import {selectedSavedPlaces} from "~/store/selectors/mapSelectors";
import {savePlace, unsavePlace, updatePlace} from "~/store/slices/mapSlice";
import {Accordion} from "~/components/Accordion";

type Props = {};

export default function PlaceDetails(props: Props) {
    const dispatch = useAppDispatch();
    const savedPlaces = useAppSelector(selectedSavedPlaces);

    const { map, placesLibrary } = useMapAPIContext();
    const { selectedPlace: place, setSelectedPlace, selectedGooglePlace, setSelectedGooglePlace } = useMapPlaceSelectionContext();
    const selectedPlace = place!;

    const isSaved = !!savedPlaces.find((place) => place.id === selectedPlace.id);

    function toggleSavePlace() {
        if (isSaved) {
            dispatch(unsavePlace(selectedPlace));
        } else {
            dispatch(savePlace(selectedPlace));
        }
    }

    function syncGooglePlace(googlePlace: Optional<MapGooglePlace>) {
        setSelectedGooglePlace(googlePlace);
        if (googlePlace) {
            // update cached info by creating a new MapPlace object
            const newSelectedPlace = createNewPlace(googlePlace, selectedPlace);
            setSelectedPlace(newSelectedPlace);
            // update Redux store
            dispatch(updatePlace(newSelectedPlace));
        }
        // update viewport
        if (googlePlace?.viewport) {
            map?.fitBounds(googlePlace.viewport, { left: 550, });
        }
    }

    useEffect(() => {
        if (!placesLibrary || selectedGooglePlace) return;
        debugLog(`Place with ID '${selectedPlace.googlePlaceId}' missing details, fetching...`);

        if (import.meta.env.DEV) {
            return syncGooglePlace(mockGooglePlace as MapGooglePlace);
        }

        const { Place } = placesLibrary;
        const googlePlace = new Place({
            id: selectedPlace.googlePlaceId,
            requestedLanguage: "en",
        });

        googlePlace.fetchFields({ fields: placeCompleteFieldMask }).then(() => {
            const mapGooglePlace = createMapGooglePlace(googlePlace, selectedPlace);
            syncGooglePlace(mapGooglePlace);
        });
    }, [placesLibrary]);

    const images = selectedGooglePlace?.photos.map((photoInfo) => photoInfo.uri) ?? selectedPlace.images;

    return (
        <motion.div className="relative flex flex-col size-full" exit={{ opacity: 0 }} layoutId={sidePanelContentLayoutId}>
            <TopActionBar isSaved={isSaved} toggleSave={toggleSavePlace} />
            <motion.div className="w-full h-1/3 min-h-1/3" layout="position">
                <ContentCarousel>
                    {images.map((imageUrl, index) => (
                        <img src={imageUrl} alt={`Image-${index}: ${selectedPlace.name}`} key={imageUrl}
                                    className="size-full object-cover" />
                    ))}
                </ContentCarousel>
            </motion.div>
            <motion.div className="flex flex-col gap-5 px-6 pt-5 pb-10" layout="position">
                <div className="flex flex-col gap-0.5">
                    <h3 className="font-bold text-xl">{selectedGooglePlace?.displayName ?? selectedPlace.name}</h3>
                    <div className="flex flex-row items-start gap-2">
                        <span>
                            <LocationPinIcon fontSize="inherit" />
                        </span>
                        <p>{selectedGooglePlace?.formattedAddress ?? selectedPlace.address}</p>
                    </div>
                    {selectedGooglePlace?.primaryTypeDisplayName && (
                        <p>{selectedGooglePlace.primaryTypeDisplayName}</p>
                    )}
                    {selectedGooglePlace?.rating && (
                        <RatingStars rating={selectedGooglePlace.rating} />
                    )}
                    {selectedGooglePlace?.editorialSummary && (
                        <>
                            <div />
                            <p>{selectedGooglePlace.editorialSummary}</p>
                        </>
                    )}
                </div>
                <LayoutGroup>
                    <motion.div className="flex flex-col gap-7" layout>
                        {selectedGooglePlace?.regularOpeningHours && (
                            <Accordion summary={(
                                <p className="font-medium">Opening Hours</p>
                            )} isInitiallyExpanded={true}>
                                <div className="flex flex-col gap-1 px-4">
                                    {selectedGooglePlace.regularOpeningHours.weekdayDescriptions.map((description) => (
                                        <p key={description}>{description}</p>
                                    ))}
                                </div>
                            </Accordion>
                        )}
                        <DetailItemGroup title="Details">
                            <DetailItem item={selectedGooglePlace} infoKey="businessStatus"
                                        icon={renderBusinessStatusIcon}
                                        render={(businessStatus) => businessStatus.replace("_", " ").toTitleCase()}/>
                            <DetailItem item={selectedGooglePlace} infoKey="websiteURI"
                                        icon={<LinkIcon />} />
                            <DetailItem item={selectedGooglePlace} infoKey="internationalPhoneNumber"
                                        icon={<PhoneIcon />} />
                            {/*<DetailItem item={selectedGooglePlace} infoKey="plusCode"*/}
                            {/*            icon={<PushPinIcon />} />*/}
                            <DetailItem item={selectedGooglePlace} infoKey="priceLevel"
                                        icon={<AttachMoneyIcon />}
                                        render={(priceLevel) => priceLevel.replace("_", " ").toTitleCase()} />
                            <DetailItem item={selectedGooglePlace} infoKey="paymentOptions"
                                        icon={<CreditCardIcon />}
                                        render={renderPaymentOptions} />
                            <DetailItem item={selectedGooglePlace} infoKey="parkingOptions"
                                        icon={<LocalParkingIcon />}
                                        render={renderParkingOptions}/>
                        </DetailItemGroup>
                        <DetailItemGroup title="Additional Information">
                            {Object.entries({
                                "allowsDogs": "Allows dogs",
                                "hasRestroom": "Has restroom",
                                "hasDineIn": "Dine in",
                                "hasDelivery": "Delivery",
                                "hasTakeout": "Takeout",
                                "hasOutdoorSeating": "Outdoor seating",
                                "hasCurbsidePickup": "Curbside pickup",
                                "hasLiveMusic": "Live music",
                                "hasMenuForChildren": "Menu for children",
                                "isReservable": "Reservable",
                                "isGoodForChildren": "Good for children",
                                "isGoodForGroups": "Good for groups",
                                "isGoodForWatchingSports": "Good for watching sports",
                                "servesBeer": "Serves beer",
                                "servesBreakfast": "Serves breakfast",
                                "servesBrunch": "Serves brunch",
                                "servesLunch": "Serves lunch",
                                "servesDinner": "Serves dinner",
                                "servesCoffee": "Serves coffee",
                                "servesDessert": "Serves dessert",
                                "servesCocktails": "Serves cocktails",
                                "servesWine": "Serves wine",
                                "servesVegetarianFood": "Serves vegetarian food",
                            }).map(([key, label]) => (
                                <DetailItem item={selectedGooglePlace} infoKey={key as keyof MapGooglePlace} icon={<InfoOutlineIcon />}
                                            render={() => label} />
                            ))}
                        </DetailItemGroup>
                    </motion.div>
                </LayoutGroup>
            </motion.div>
        </motion.div>
    );
}

function TopActionBar({ isSaved, toggleSave }: { isSaved: boolean, toggleSave: () => void }) {
    const { setMode } = useMapSidePanelContext();

    return (
        <motion.div className="absolute w-full flex flex-row justify-between p-5 z-10" layout>
            <motion.button className="flex items-center justify-center size-11
                    bg-white/50 rounded-full control-shadow text-4xl text-white
                    hover:bg-white/70 transition-all"
                    onClick={() => setMode(SidePanelMode.Overview)} whileTap={{ scale: 0.95 }}>
                <ChevronLeftIcon fontSize="inherit" />
            </motion.button>
            <motion.button className={`flex items-center justify-center size-11
                    bg-white/50 rounded-full control-shadow text-[1.8rem] text-white
                    hover:bg-white/70 transition-all`}
                    onClick={toggleSave} whileTap={{ scale: 0.95 }}>
                {isSaved ? <StarIcon fontSize="inherit" /> : <StarBorderIcon fontSize="inherit" />}
            </motion.button>
        </motion.div>
    );
}

function RatingStars({ rating }: { rating: number }) {
    const ratingStar = (threshold: number) => (
        <Fragment key={`star-${threshold}`}>
            {rating > threshold + 1 ? (
                <StarIcon fontSize="small" />
            ) : ((rating > threshold + 0.5) ? (
                <StarHalfIcon fontSize="small" />
            ) : (
                <StarBorderIcon fontSize="small" />
            ))}
        </Fragment>
    );

    return (
        <div className="flex flex-row gap-2 items-center">
            <p>{rating}</p>
            <div className="flex flex-row text-yellow-500">
                {Array(5).fill(0).map((_, index) => ratingStar(index))}
            </div>
        </div>
    );
}

type DetailItemGroupProps = {
    title: string;
    children?: JSX.Element | JSX.Element[];
};

function DetailItemGroup({ title, children }: DetailItemGroupProps) {
    return (
        <motion.div className="flex flex-col gap-3 px-5 pt-3 pb-5 bg-white rounded-2xl control-shadow"
                    layout="position">
            <p className="font-medium">{title}</p>
            <div className="flex flex-col gap-2">
                {children}
            </div>
        </motion.div>
    );
}

type DetailItemProps<T, K extends keyof T> = {
    item: Optional<T>;
    infoKey: K;
    icon: JSX.Element | ((item: NonNullable<T[K]>) => JSX.Element);
    render?: (item: NonNullable<T[K]>) => JSX.Element | string;
};

function DetailItem<T extends object, K extends keyof T>({ item, infoKey, icon, render }: DetailItemProps<T, K>) {
    return (
        (item && item[infoKey]) ? (
            <div className="flex flex-row gap-3">
                {typeof icon === "function" ? icon(item[infoKey]) : icon}
                <div>{render ? render(item[infoKey]) : (item[infoKey] as object).toString()}</div>
            </div>
        ) : <></>
    );
}

const renderBusinessStatusIcon = (businessStatus: NonNullable<MapGooglePlace["businessStatus"]>) => ({
    [google.maps.places.BusinessStatus.OPERATIONAL]: <CheckCircleOutlineIcon />,
    [google.maps.places.BusinessStatus.CLOSED_TEMPORARILY]: <ErrorOutlineIcon />,
    [google.maps.places.BusinessStatus.CLOSED_PERMANENTLY]: <BlockIcon />,
}[businessStatus]);

const renderPaymentOptions = (paymentOptions: NonNullable<MapGooglePlace["paymentOptions"]>) => {
    const labels = ["Cash Only", "Debit Cards", "Credit Cards", "NFC"];
    return [paymentOptions.acceptsCashOnly, paymentOptions.acceptsDebitCards, paymentOptions.acceptsCreditCards, paymentOptions.acceptsNfc]
        .flatMap((available, index) => available ? labels[index] : [])
        .join(", ")
};

const renderParkingOptions = (parkingOptions: NonNullable<MapGooglePlace["parkingOptions"]>) => {
    const options = {
        "Free Garage": parkingOptions.hasFreeGarageParking,
        "Free Parking Lot": parkingOptions.hasFreeParkingLot,
        "Free Street": parkingOptions.hasFreeStreetParking,
        "Paid Garage": parkingOptions.hasPaidGarageParking,
        "Paid Parking Lot": parkingOptions.hasPaidParkingLot,
        "Paid Street": parkingOptions.hasPaidStreetParking,
        "Valet": parkingOptions.hasValetParking,
    };
    return Object.entries(options)
        .flatMap(([label, available]) => available ? label : [])
        .join(", ")
};
