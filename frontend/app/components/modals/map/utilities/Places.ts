import type {MapPlace} from "~/types/mapTypes";
import {v4 as uuid} from "uuid";
import {deepCopyPlainObject, type Optional} from "~/components/modals/map/shared";

/* See https://developers.google.com/maps/documentation/places/web-service/place-details */
/* Place REST API Reference: https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places */
export const placeEssentialsFieldMask: (keyof google.maps.places.Place)[] = [
    /* Essentials */
    "formattedAddress",
    "location",
    "viewport",
];

export const placeCompleteFieldMask: (keyof google.maps.places.Place)[] = [
    /* Essentials */
    ...placeEssentialsFieldMask,

    /* Pro */
    "displayName",
    "businessStatus",
    "primaryTypeDisplayName",
    "accessibilityOptions",
    "googleMapsURI",
    "svgIconMaskURI",

    /* Enterprise + Atmosphere */
    "photos",
    "editorialSummary",
    "rating",
    "websiteURI",
    "internationalPhoneNumber",
    "nationalPhoneNumber",
    "plusCode",
    "regularOpeningHours",
    "priceLevel",
    "paymentOptions",
    "parkingOptions",

    /* Enterprise + Atmosphere: Other amenity metadata */

    "allowsDogs",
    "hasRestroom",
    "hasDineIn",
    "hasDelivery",
    "hasTakeout",
    "hasOutdoorSeating",
    "hasCurbsidePickup",
    "hasLiveMusic",
    "hasMenuForChildren",
    "isReservable",
    "isGoodForChildren",
    "isGoodForGroups",
    "isGoodForWatchingSports",
    "servesBeer",
    "servesBreakfast",
    "servesBrunch",
    "servesLunch",
    "servesDinner",
    "servesCoffee",
    "servesDessert",
    "servesCocktails",
    "servesWine",
    "servesVegetarianFood",
];

export type MapGooglePlace = {
    id: string;
    formattedAddress: string;
    location: google.maps.LatLngLiteral;
    viewport: Optional<google.maps.LatLngBoundsLiteral>;
    displayName: string;
    businessStatus: Optional<google.maps.places.BusinessStatus>;
    primaryTypeDisplayName: Optional<string>;
    accessibilityOptions: Optional<{
        hasWheelchairAccessibleEntrance: Optional<boolean>;
        hasWheelchairAccessibleRestroom: Optional<boolean>;
        hasWheelchairAccessibleSeating: Optional<boolean>;
        hasWheelchairAccessibleParking: Optional<boolean>;
    }>;
    googleMapsURI: Optional<string>;
    svgIconMaskURI: Optional<string>;
    photos: {
        uri: string;
        authorAttributions: {
            displayName: string;
            photoURI: Optional<string>;
            uri: Optional<string>;
        }[];
        widthPx: number;
        heightPx: number;
    }[];
    editorialSummary: Optional<string>;
    rating: Optional<number>;
    websiteURI: Optional<string>;
    internationalPhoneNumber: Optional<string>;
    nationalPhoneNumber: Optional<string>;
    plusCode: Optional<string>;
    regularOpeningHours: Optional<{
        periods: {
            open: {
                day: number;
                hour: number;
                minute: number;
            };
            close: Optional<{
                day: number;
                hour: number;
                minute: number;
            }>;
        }[];
        weekdayDescriptions: string[];
    }>;
    priceLevel: Optional<google.maps.places.PriceLevel>;
    paymentOptions: Optional<{
        acceptsCreditCards: Optional<boolean>;
        acceptsDebitCards: Optional<boolean>;
        acceptsCashOnly: Optional<boolean>;
        acceptsNfc: Optional<boolean>;
    }>;
    parkingOptions: Optional<{
        hasFreeGarageParking: Optional<boolean>;
        hasFreeParkingLot: Optional<boolean>;
        hasFreeStreetParking: Optional<boolean>;
        hasPaidGarageParking: Optional<boolean>;
        hasPaidParkingLot: Optional<boolean>;
        hasPaidStreetParking: Optional<boolean>;
        hasValetParking: Optional<boolean>;
    }>;
    allowsDogs: Optional<boolean>,
    hasRestroom: Optional<boolean>,
    hasDineIn: Optional<boolean>,
    hasDelivery: Optional<boolean>,
    hasTakeout: Optional<boolean>,
    hasOutdoorSeating: Optional<boolean>,
    hasCurbsidePickup: Optional<boolean>,
    hasLiveMusic: Optional<boolean>,
    hasMenuForChildren: Optional<boolean>,
    isReservable: Optional<boolean>,
    isGoodForChildren: Optional<boolean>,
    isGoodForGroups: Optional<boolean>,
    isGoodForWatchingSports: Optional<boolean>,
    servesBeer: Optional<boolean>,
    servesBreakfast: Optional<boolean>,
    servesBrunch: Optional<boolean>,
    servesLunch: Optional<boolean>,
    servesDinner: Optional<boolean>,
    servesCoffee: Optional<boolean>,
    servesDessert: Optional<boolean>,
    servesCocktails: Optional<boolean>,
    servesWine: Optional<boolean>,
    servesVegetarianFood: Optional<boolean>,
};

export type PlacePreviewInfo = {
    id: string;
    name: string;
    address: string;
    types: string[];
};

export function createMapGooglePlace(place: google.maps.places.Place, previewInfo: PlacePreviewInfo | MapPlace): Optional<MapGooglePlace> {
    if (!place.location) return null;
    return <MapGooglePlace> {
        ...place.toJSON(),

        id: place.id ?? previewInfo.id,
        displayName: place.displayName ?? previewInfo.name,
        formattedAddress: place.formattedAddress ?? previewInfo.address,

        photos: (place.photos ?? []).map((photo) => ({
            uri: photo.getURI(),
            authorAttributions: photo.authorAttributions.map((attribution) => ({
                displayName: attribution.displayName,
                photoURI: attribution.photoURI,
                uri: attribution.uri,
            })),
            widthPx: photo.widthPx,
            heightPx: photo.heightPx,
        })),
    };
}

export function createNewPlace(googlePlace: MapGooglePlace, oldPlace: Optional<MapPlace> = null): MapPlace {
    return {
        id: oldPlace?.id ?? uuid(),
        googlePlaceId: googlePlace.id,
        name: googlePlace.displayName,
        address: googlePlace.formattedAddress,
        description: googlePlace.editorialSummary,
        location: { ...googlePlace.location! },
        viewport: googlePlace.viewport ? { ...googlePlace.viewport } : null,
        images: googlePlace.photos.map((photo) => photo.uri),
        customInfo: deepCopyPlainObject(oldPlace?.customInfo) ?? {},
        tagIds: deepCopyPlainObject(oldPlace?.tagIds) ?? [],
    };
}
