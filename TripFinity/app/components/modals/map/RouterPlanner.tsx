import {type ContextType, Fragment, useContext, useState} from "react";
import {Checkbox, IconButton, InputBase, inputBaseClasses, Typography} from "@mui/material";
import {type MapRoute, type MapRouteStop, TravelMode} from "~/types/mapTypes";
import {RouteSelectionContext} from "~/components/modals/map/SidePanel";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import DirectionsBikeIcon from "@mui/icons-material/DirectionsBike";
import DirectionsTransitIcon from "@mui/icons-material/DirectionsTransit";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";
import AddLocationAltIcon from "@mui/icons-material/AddLocationAlt";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import SignpostIcon from "@mui/icons-material/Signpost";
import PlaceIcon from "@mui/icons-material/Place";

export function RouterPlanner() {
    return (
        <div className="flex flex-col">
            <span className="pt-15 px-10 pb-6">
                <p className="font-bold text-3xl">
                    Plan a Route
                </p>
            </span>
            <div className="flex flex-col gap-6 px-10">
                <NameInput />
                <div className="flex flex-row gap-4">
                    <TravelModeMenu />
                    <OriginInput />
                    <DropPinButton />
                </div>
                <StopsAccordion />
                <div className="flex flex-row gap-4">
                    <DestinationInput />
                    <DropPinButton />
                </div>
                <DescriptionTextarea />
            </div>
        </div>
    );
}

const NameInput = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;

    return (
        <div className={`flex flex-row gap-2.5 items-center
            size-full px-4 py-1.5
            bg-white rounded-4xl control-shadow`}>
            <TextFieldsIcon sx={{color: "gray"}}/>
            <InputBase
                placeholder="Enter a Name"
                value={selectedRoute!.name}
                onChange={(event) => {
                    setSelectedRoute({
                        ...selectedRoute!,
                        name: event.target.value
                    });
                }}
                sx={{
                    width: '100%',
                    fontSize: '1rem',
                    [`& .${inputBaseClasses.input}`]: {
                        paddingBottom: 0.4,
                    },
                }}
            />
        </div>
    );
};

const TravelModeMenu = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;
    const [expanded, setExpanded] = useState(false);

    function getIcon(travelMode: TravelMode, onClick: () => void) {
        switch (travelMode) {
            case TravelMode.walking:
                return <DirectionsWalkIcon fontSize="inherit" onClick={onClick} />;
            case TravelMode.driving:
                return <DirectionsCarIcon fontSize="inherit" onClick={onClick} />;
            case TravelMode.cycling:
                return <DirectionsBikeIcon fontSize="inherit" onClick={onClick} />;
            case TravelMode.transit:
                return <DirectionsTransitIcon fontSize="inherit" onClick={onClick} />;
        }
    }

    return (
        <div className={`flex flex-row items-center
            w-fit pl-3.5 pr-2
            rounded-4xl control-shadow
            text-gray-500 text-3xl cursor-pointer`}
             onClick={!expanded ? () => setExpanded(true) : undefined}>
            <div className="flex gap-2 mr-1 items-center text-2xl">
                {getIcon(selectedRoute!.travelMode, () => setExpanded(!expanded))}
                {expanded && Object.values(TravelMode).flatMap((travelModeValue) => {
                    if (travelModeValue !== selectedRoute!.travelMode) {
                        return (
                            <Fragment key={travelModeValue}>
                                {getIcon(travelModeValue, () => {
                                    setSelectedRoute({ ...selectedRoute!, travelMode: travelModeValue });
                                    setExpanded(false);
                                })}
                            </Fragment>
                        );
                    }
                    return [];
                })}
            </div>
            {expanded ? (
                <ChevronLeftIcon fontSize="inherit" onClick={() => setExpanded(false)} />
            ) : <ChevronRightIcon fontSize="inherit" />}
        </div>
    );
};

const OriginInput = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;

    return (
        <div className={`flex flex-row gap-2.5 items-center
            size-full px-4 py-1.5
            bg-white rounded-4xl control-shadow`}>
            <InputBase
                placeholder="Choose a starting point"
                value={selectedRoute!.from.name}
                onChange={(event) => {
                    /* Validate and update origin location */
                    setSelectedRoute({
                        ...selectedRoute!,
                        from: {
                            ...selectedRoute!.from,
                            name: event.target.value,
                        }
                    });
                }}
                sx={{
                    width: '100%',
                    fontSize: '1rem',
                    [`& .${inputBaseClasses.input}`]: {
                        paddingBottom: 0.4,
                    },
                }}
            />
        </div>
    );
};

const DropPinButton = () => {
    return (
        <button className="px-2.5 text-gray-500 rounded-4xl control-shadow">
            <GpsFixedIcon color="inherit" />
        </button>
    );
};

const StopsAccordion = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;
    const [expanded, setExpanded] = useState(true);

    const templateStop: MapRouteStop = {
        name: "",
        placeId: null,
        locationId: null,
        level: 0,
        iconId: null,
    };
    const [newStop, setNewStop] = useState<MapRouteStop>(templateStop);

    function addStop() {
        if (!newStop.name) return;
        setSelectedRoute({
            ...selectedRoute!,
            stops: [
                ...selectedRoute!.stops,
                newStop
            ]
        });
        setNewStop(templateStop);
    }

    function removeStop(index: number) {
        setSelectedRoute({
            ...selectedRoute!,
            stops: selectedRoute!.stops.filter((_, stopIndex) => stopIndex !== index),
        });
    }

    return (
        <div className={`flex flex-col gap-4 py-3
            rounded-3xl control-shadow
            text-gray-500 text-[1rem]`}>
            <div className="flex flex-row justify-between px-4 cursor-pointer"
                 onClick={() => setExpanded(!expanded)}>
                <div className="flex flex-row gap-2">
                    <AddLocationAltIcon />
                    <p className="font-medium">Stops</p>
                </div>
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </div>
            {expanded && (
                <div className="flex flex-col">
                    <div className="flex flex-col gap-2">
                        {selectedRoute!.stops.map((stop, index) => (
                            <div key={index} className="flex flex-row gap-2 items-center px-4">
                                {stop.level ? <div className="w-1.5"></div> : <></>}
                                <PlaceIcon />
                                <p className="w-full">{stop.name}</p>
                                <button onClick={() => removeStop(index)}>
                                    <ClearIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                    {selectedRoute!.stops.length > 0 && <hr className="mt-4 mb-2" />}
                    <div className="flex flex-row gap-2 pl-2 pr-2">
                        <IconButton color="inherit" disableRipple>
                            <SignpostIcon />
                        </IconButton>
                        <InputBase
                            placeholder="Enter a stop point"
                            value={newStop.name}
                            onChange={(event) => {
                                setNewStop({
                                    ...newStop,
                                    name: event.target.value,
                                });
                            }}
                            sx={{
                                width: "100%",
                                fontSize: '1rem',
                                [`& .${inputBaseClasses.input}`]: {
                                    paddingBottom: 0.4,
                                },
                            }}
                        />
                        <IconButton color="inherit" onClick={addStop} disableRipple>
                            <AddIcon />
                        </IconButton>
                    </div>
                    <div className="flex flex-row gap-2 pl-2">
                        <label>
                            <Checkbox checked={!!newStop.level}
                                      onChange={(event) => setNewStop({
                                          ...newStop,
                                          level: event.target.checked ? 1 : 0
                                      })}
                                      disableRipple />
                            <span>Secondary</span>
                        </label>
                    </div>
                </div>
            )}
        </div>
    );
};

const DestinationInput = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;

    return (
        <div className={`flex flex-row gap-2.5 items-center
            size-full px-4 py-1.5
            bg-white rounded-4xl control-shadow`}>
            <InputBase
                placeholder="Choose a destination"
                value={selectedRoute!.to.name}
                onChange={(event) => {
                    /* Validate and update destination location */
                    setSelectedRoute({
                        ...selectedRoute!,
                        to: {
                            ...selectedRoute!.to,
                            name: event.target.value,
                        }
                    });
                }}
                sx={{
                    width: '100%',
                    fontSize: '1rem',
                    [`& .${inputBaseClasses.input}`]: {
                        paddingBottom: 0.4,
                    },
                }}
            />
        </div>
    );
};

const DescriptionTextarea = () => {
    const { selectedRoute, setSelectedRoute } = useContext(RouteSelectionContext)!;

    return (
        <textarea cols={40} rows={5} placeholder="Enter a description"
                  value={selectedRoute!.description}
                  onChange={(event) => {
                      setSelectedRoute({ ...selectedRoute!, description: event.target.value });
                  }}
                  className="p-3 mb-10 placeholder:text-gray-400 rounded-3xl control-shadow">
        </textarea>
    );
};
