"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import nameMap from "@/app/census/results/nameMap.json";
import { Paper, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

const MIN_COUNTRY_COUNT = 3;
const MIN_COUNTRY_SHARE = 0.01;

type CountryCount = {
  code: string;
  count: number;
};

export default function CountryMap({
  countryCounts,
}: {
  countryCounts: CountryCount[];
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const theme = useTheme();
    const dataColors = theme.palette.dataColors.palette;

    useEffect(() => {
        if (!containerRef.current) return;

        maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
        const map = new maplibregl.Map({
        container: containerRef.current,
            style: {
                version: 8,
                sources: {},
                layers: [
                    {
                        id: "background",
                        type: "background",
                        paint: { "background-color": theme.palette.background.default },
                    },
                ],
            },
            center: [10, 20],
            zoom: 1.25,
        });

        const counts = new Map(
            countryCounts.map(({ code, count }) => [code, count]),
        );

        const total = countryCounts.reduce(
            (sum, country) => sum + country.count,
            0,
        );

        async function loadMap() {
            const response = await fetch("/geo/countries.geojson");
            if (!response.ok) return;

            const original = await response.json();
            const threshold = Math.max(
                MIN_COUNTRY_COUNT,
                Math.ceil(total * MIN_COUNTRY_SHARE),
            );

            const eligibleCounts = countryCounts.filter(
                ({ count }) => count >= threshold,
            );

            const countriesByCode = new Map(
                nameMap.features.map((feature) => [
                    feature.properties.alpha2,
                    feature.properties.names,
                ]),
            );

            const countriesByName = new Map<string, number>();

            for (const { code, count } of countryCounts) {
                const names = countriesByCode.get(code) ?? [];

                for (const name of names) {
                    countriesByName.set(name, count);
                }
            }

            const geojson = {
                ...original,
                features: original.features.map((feature: any) => {
                    const properties = feature.properties ?? {};
                    const namesByCode = new Map(
                        nameMap.features.map((feature) => [
                            feature.properties.alpha2,
                            feature.properties.names,
                        ]),
                    );

                    const namesByGeoName = new Map<string, string>();

                    for (const { code } of countryCounts) {
                        const names = namesByCode.get(code) ?? [];

                        for (const name of names) {
                            namesByGeoName.set(name, code);
                        }
                    }
                    
                    const geoName =
                        properties.NAME ??
                        properties.name ??
                        properties.SUBJECTO;

                    const count = countriesByName.get(geoName) ?? 0;
                    const countryCode = namesByGeoName.get(String(geoName));
                    const countryMapping = nameMap.features.find(
                        (feature) =>
                            feature.properties.alpha2 === countryCode,
                    );
                    const countryName =
                        countryMapping?.properties.names[0] ?? String(geoName);

                    return {
                        ...feature,
                        properties: {
                            ...properties,
                            countryName,
                            heatCount: count,
                            heatEligible: count >= threshold ? 1 : 0,
                        },
                    };
                }),
            };

            map.addSource("countries", {
                type: "geojson",
                data: geojson,
            });

            map.addLayer({
                id: "country-fill",
                type: "fill",
                source: "countries",
                paint: {
                    "fill-color": [
                        "interpolate",
                        ["linear"],
                        ["get", "heatCount"],
                        0,
                        dataColors[0],
                        threshold,
                        dataColors[1],
                        threshold * 2,
                        dataColors[2],
                        threshold * 4,
                        dataColors[3],
                    ],
                    "fill-opacity": 0.88,
                },
            });

            map.addLayer({
                id: "country-border",
                type: "line",
                source: "countries",
                paint: {
                "line-color": theme.palette.divider,
                "line-width": [
                    "case",
                    ["==", ["get", "heatEligible"], 1],
                    1.2,
                    0.5,
                ],
                "line-opacity": [
                    "case",
                    ["==", ["get", "heatEligible"], 1],
                    0.9,
                    0.45,
                ],
                },
            });

            const popup = new maplibregl.Popup({
                closeButton: false,
                closeOnMove: true,
                className: "country-result-popup",
            });

            popup.setMaxWidth("220px");

            map.on("mousemove", "country-fill", (event: maplibregl.MapMouseEvent & {features?: maplibregl.MapGeoJSONFeature[];},) => {
                const feature = event.features?.[0];
                if (!feature) {
                    popup.remove();
                    return;
                }

                const count = Number(feature.properties?.heatCount ?? 0);
                if (count < threshold) {
                    popup.remove();
                    return;
                }

                const name = String(feature.properties?.countryName ?? "Country");

                const content = document.createElement("div");
                content.style.color = theme.palette.text.primary;
                content.style.lineHeight = "1.5";

                const heading = document.createElement("strong");
                heading.textContent = name;

                const detail = document.createElement("div");
                detail.textContent = `${count} respondents`;

                content.append(heading, detail);

                popup
                    .setLngLat(event.lngLat)
                    .setDOMContent(content)
                    .addTo(map);
                const popupContent = popup.getElement().querySelector<HTMLElement>(".maplibregl-popup-content");
                if (popupContent) {
                    popupContent.style.backgroundColor = theme.palette.background.paper;
                    popupContent.style.border = `1px solid ${theme.palette.divider}`;
                    popupContent.style.borderRadius = `${theme.shape.borderRadius}px`;
                    popupContent.style.boxShadow = theme.shadows[4];
                    popupContent.style.padding = "8px 10px";
                }
                const popupElement = popup.getElement();
                const popupTip = popupElement.querySelector<HTMLElement>(".maplibregl-popup-tip");
                if (popupTip) {
                    const anchorColor = theme.palette.background.paper;
                    if (popupElement.classList.contains("maplibregl-popup-anchor-bottom")) {
                        popupTip.style.borderTopColor = anchorColor;
                    } else if (popupElement.classList.contains("maplibregl-popup-anchor-top")) {
                        popupTip.style.borderBottomColor = anchorColor;
                    } else if (popupElement.classList.contains("maplibregl-popup-anchor-left")) {
                        popupTip.style.borderRightColor = anchorColor;
                    } else if (popupElement.classList.contains("maplibregl-popup-anchor-right")) {
                        popupTip.style.borderLeftColor = anchorColor;
                    }
                }
                },
            );

            map.on("mouseleave", "country-fill", () => popup.remove());

            if (eligibleCounts.length > 0) {
                const eligibleNames = new Set<string>();

                for (const country of eligibleCounts) {
                    const mapping = nameMap.features.find(
                        (feature) =>
                        feature.properties.alpha2 === country.code,
                    );

                    mapping?.properties.names.forEach((name) =>
                        eligibleNames.add(name),
                    );
                }

                const bounds = new maplibregl.LngLatBounds();

                geojson.features.forEach((feature: any) => {
                    const properties = feature.properties ?? {};
                    const geoName =
                        properties.NAME ??
                        properties.name ??
                        properties.SUBJECTO;

                    if (
                        typeof geoName === "string" &&
                        eligibleNames.has(geoName)
                    ) {
                        collectCoordinates(feature.geometry).forEach((position) =>
                        bounds.extend(position),
                        );
                    }
                });

                if (!bounds.isEmpty()) {
                    map.fitBounds(bounds, {
                        padding: 48,
                        maxZoom: 4,
                    });
                }
            }
        }

        map.on("load", loadMap);
        return () => map.remove();
    }, [countryCounts, dataColors, theme]);

    return (
        <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
            Respondents by country
        </Typography>
        <div
            ref={containerRef}
            style={{ width: "100%", height: 520 }}
            aria-label="Map of respondents by country"
        />
        </Paper>
    );
}

function collectCoordinates(geometry: { type: string; coordinates: unknown;},): [number, number][] {
    if (geometry.type === "Point") {
        const [longitude, latitude] = geometry.coordinates as number[];
        return [[longitude, latitude]];
    }

    if (geometry.type === "Polygon") {
        return (geometry.coordinates as [number, number][][])
        .flat();
    }

    if (geometry.type === "MultiPolygon") {
        return (geometry.coordinates as [number, number][][][])
        .flat(2);
    }

    return [];
}