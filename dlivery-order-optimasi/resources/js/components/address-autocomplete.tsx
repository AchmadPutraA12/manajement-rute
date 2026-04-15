import * as React from 'react';
import { LoaderCircle, MapPin } from 'lucide-react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';

type SavedOption = {
    label: string;
    address: string;
    city: string;
};

type AddressAutocompleteProps = {
    id: string;
    label: string;
    value: string;
    city?: string;
    onChange: (value: string) => void;
    onSelect: (address: string, city: string, lat: number | null, lng: number | null) => void;
    error?: string;
    placeholder: string;
    required?: boolean;
    savedOptions?: SavedOption[];
};

type GoogleAddressComponent = {
    longText?: string;
    long_name?: string;
    types: string[];
};

function getComponentText(component?: GoogleAddressComponent): string {
    return component?.longText ?? component?.long_name ?? '';
}

function extractCity(addressComponents: GoogleAddressComponent[]): string {
    const cityComponent = addressComponents.find((component) =>
        component.types.some((type) =>
            ['locality', 'administrative_area_level_2', 'administrative_area_level_3'].includes(type),
        ),
    );

    return getComponentText(cityComponent);
}

function extractShortAddress(addressComponents: GoogleAddressComponent[], fallback: string): string {
    const route = addressComponents.find((component) => component.types.includes('route'));
    const streetNumber = addressComponents.find((component) => component.types.includes('street_number'));
    const premise = addressComponents.find((component) => component.types.includes('premise'));
    const subpremise = addressComponents.find((component) => component.types.includes('subpremise'));
    const neighborhood = addressComponents.find((component) =>
        component.types.some((type) => ['sublocality', 'sublocality_level_1', 'neighborhood'].includes(type)),
    );

    if (route) {
        const parts = [getComponentText(route)];

        if (streetNumber) {
            parts.push(`No.${getComponentText(streetNumber)}`);
        } else if (subpremise) {
            parts.push(getComponentText(subpremise));
        }

        if (neighborhood) {
            parts.push(getComponentText(neighborhood));
        }

        return parts.filter(Boolean).join(', ');
    }

    if (premise) {
        return getComponentText(premise);
    }

    return fallback.split(',').slice(0, 2).join(', ').trim();
}

async function loadGoogleMapsPlacesNew(): Promise<void> {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        throw new Error('Google Maps API key belum diatur.');
    }

    if (window.google?.maps?.importLibrary) {
        return;
    }

    if (!window.__googleMapsPlacesPromise) {
        window.__googleMapsPlacesPromise = new Promise<void>((resolve, reject) => {
            ((config: { key: string; v: string }) => {
                const googleNamespace = 'google';
                const importLibraryKey = 'importLibrary';
                const callbackKey = '__ib__';
                const doc = document;
                const globalWindow = window as any;
                const googleObject = (globalWindow[googleNamespace] ||= {});
                const mapsObject = (googleObject.maps ||= {});
                const requestedLibraries = new Set<string>();
                const params = new URLSearchParams();
                let loaderPromise: Promise<void> | null = null;
                let script: HTMLScriptElement | null = null;

                const loadScript = () => {
                    if (!loaderPromise) {
                        loaderPromise = new Promise<void>((loaderResolve, loaderReject) => {
                            script = doc.createElement('script');
                            params.set('key', config.key);
                            params.set('v', config.v);
                            params.set('loading', 'async');
                            params.set('callback', `${googleNamespace}.maps.${callbackKey}`);
                            params.set('libraries', [...requestedLibraries].join(','));
                            script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
                            script.async = true;
                            script.defer = true;
                            script.dataset.googleMaps = 'places-new';
                            mapsObject[callbackKey] = () => loaderResolve();
                            script.onerror = () => loaderReject(new Error('Gagal memuat Google Maps.'));
                            doc.head.appendChild(script);
                        });
                    }

                    return loaderPromise;
                };

                if (!mapsObject[importLibraryKey]) {
                    mapsObject[importLibraryKey] = (library: string, ...args: unknown[]) => {
                        requestedLibraries.add(library);

                        return loadScript().then(() => mapsObject[importLibraryKey](library, ...args));
                    };
                }
            })({
                key: apiKey,
                v: 'weekly',
            });

            window.google.maps
                .importLibrary('places')
                .then(() => resolve())
                .catch(() => reject(new Error('Gagal memuat Google Maps Places.')));
        });
    }

    await window.__googleMapsPlacesPromise;
}

export function AddressAutocomplete({
    id,
    label,
    value,
    city,
    onChange,
    onSelect,
    error,
    placeholder,
    required = false,
    savedOptions = [],
}: AddressAutocompleteProps) {
    const [loading, setLoading] = React.useState(false);
    const [serviceError, setServiceError] = React.useState<string | null>(null);
    const inputWrapperRef = React.useRef<HTMLDivElement | null>(null);
    const autocompleteElementRef = React.useRef<any>(null);
    const onChangeRef = React.useRef(onChange);
    const onSelectRef = React.useRef(onSelect);

    React.useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    React.useEffect(() => {
        onSelectRef.current = onSelect;
    }, [onSelect]);

    React.useEffect(() => {
        let isMounted = true;

        const init = async () => {
            if (!inputWrapperRef.current) {
                return;
            }

            setLoading(true);

            try {
                await loadGoogleMapsPlacesNew();

                const placesLibrary = (await window.google.maps.importLibrary('places')) as {
                    PlaceAutocompleteElement: new (options?: Record<string, unknown>) => HTMLElement;
                };

                if (!isMounted || !inputWrapperRef.current) {
                    return;
                }

                inputWrapperRef.current.innerHTML = '';

                const placeAutocomplete = new placesLibrary.PlaceAutocompleteElement({
                    componentRestrictions: { country: 'id' },
                }) as any;

                placeAutocomplete.id = id;
                placeAutocomplete.style.width = '100%';
                placeAutocomplete.style.colorScheme = 'light';
                placeAutocomplete.setAttribute('aria-label', label);

                if (placeholder) {
                    placeAutocomplete.setAttribute('placeholder', placeholder);
                }

                if (value) {
                    placeAutocomplete.value = value;
                }

                placeAutocomplete.addEventListener('input', (event: Event) => {
                    const target = event.target as HTMLInputElement | null;
                    const nextValue = target?.value ?? placeAutocomplete.value ?? '';
                    onChangeRef.current(nextValue);
                });

                placeAutocomplete.addEventListener('gmp-select', async (event: any) => {
                    const place = event.placePrediction?.toPlace?.();

                    if (!place) {
                        return;
                    }

                    await place.fetchFields({
                        fields: ['displayName', 'formattedAddress', 'addressComponents', 'location'],
                    });

                    const fallbackAddress = place.formattedAddress || place.displayName || placeAutocomplete.value || '';
                    const addressComponents = place.addressComponents ?? [];
                    const selectedCity = extractCity(addressComponents);
                    const shortAddress = extractShortAddress(addressComponents, fallbackAddress);
                    const finalAddress = [shortAddress, selectedCity].filter(Boolean).join(', ');

                    const lat = place.location?.lat?.() ?? null;
                    const lng = place.location?.lng?.() ?? null;

                    placeAutocomplete.value = finalAddress;
                    onSelectRef.current(finalAddress, selectedCity, lat, lng);
                });

                autocompleteElementRef.current = placeAutocomplete;
                inputWrapperRef.current.appendChild(placeAutocomplete);
                setServiceError(null);
            } catch (loadError) {
                if (isMounted) {
                    setServiceError(loadError instanceof Error ? loadError.message : 'Google Maps tidak tersedia.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        init();

        return () => {
            isMounted = false;
        };
    }, [id, label, placeholder]);

    React.useEffect(() => {
        if (autocompleteElementRef.current && value !== autocompleteElementRef.current.value) {
            autocompleteElementRef.current.value = value;
        }
    }, [value]);

    return (
        <div className="grid gap-2">
            <Label htmlFor={id} className="text-sm font-medium text-slate-700">
                {label} {required ? <span className="text-red-500">*</span> : null}
            </Label>

            <div className="address-autocomplete-shell rounded-xl border border-slate-300 bg-white px-3 shadow-xs focus-within:border-blue-500">
                <div ref={inputWrapperRef} className="address-autocomplete-root flex w-full items-center" />
            </div>

            {loading ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 shadow-sm">
                    <LoaderCircle className="size-4 animate-spin" />
                    Menyiapkan Google Maps...
                </div>
            ) : null}

            {city ? (
                <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="size-3.5" />
                    Kota terdeteksi: {city}
                </p>
            ) : null}

            {serviceError ? <p className="text-xs text-amber-600">{serviceError}</p> : null}
            <InputError message={error} />
        </div>
    );
}
