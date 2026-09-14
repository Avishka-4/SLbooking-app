import React from 'react';
import { Input } from './ui/Input';

interface Props {
  address: string;
  onAddressChange: (value: string) => void;
  mapsUrl: string;
  onMapsUrlChange: (value: string) => void;
  addressError?: string;
  mapsError?: string;
}

export function ListingLocationFields({
  address, onAddressChange, mapsUrl, onMapsUrlChange, addressError, mapsError,
}: Props) {
  return (
    <>
      <Input
        label="Listing address *"
        value={address}
        onChangeText={onAddressChange}
        placeholder="Street address or landmark"
        hint="Enter the location of your service, business or land."
        error={addressError}
      />
      <Input
        label="Google Maps pin link *"
        value={mapsUrl}
        onChangeText={onMapsUrlChange}
        placeholder="https://maps.app.goo.gl/..."
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        hint="In Google Maps, select the exact place or drop a pin, then tap Share and copy the link. Visitors see a map button instead of the URL."
        error={mapsError}
      />
    </>
  );
}
