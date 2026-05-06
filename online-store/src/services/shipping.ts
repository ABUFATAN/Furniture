import axios from 'axios';
import { ShippingOption } from '../types';

const BITESHIP_API_KEY = import.meta.env.VITE_BITESHIP_API_KEY || '';
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// Biteship API untuk GoSend/Grab
export const getBiteshipRates = async (
  originAreaId: string,
  destinationAreaId: string,
  items: Array<{ name: string; quantity: number; weight: number; value: number }>
) => {
  try {
    const response = await axios.post(
      'https://api.biteship.com/v1/rates/couriers',
      {
        origin_area_id: originAreaId,
        destination_area_id: destinationAreaId,
        couriers: 'gojek,grab',
        items: items
      },
      {
        headers: {
          'Authorization': `Bearer ${BITESHIP_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching Biteship rates:', error);
    throw error;
  }
};

// Google Maps Distance Matrix API untuk kurir internal
export const getGoogleMapsDistance = async (
  origin: string,
  destination: string
) => {
  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/distancematrix/json',
      {
        params: {
          origins: origin,
          destinations: destination,
          key: GOOGLE_MAPS_API_KEY,
          units: 'metric'
        }
      }
    );
    
    if (response.data.status === 'OK') {
      const element = response.data.rows[0].elements[0];
      if (element.status === 'OK') {
        return {
          distanceKm: element.distance.value / 1000, // convert to km
          durationText: element.duration.text,
          distanceText: element.distance.text
        };
      }
    }
    throw new Error('Unable to calculate distance');
  } catch (error) {
    console.error('Error fetching Google Maps distance:', error);
    throw error;
  }
};

// Google Places Autocomplete
export const getPlaceAutocomplete = async (input: string) => {
  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/place/autocomplete/json',
      {
        params: {
          input: input,
          key: GOOGLE_MAPS_API_KEY,
          types: 'address',
          components: 'country:id' // Indonesia only
        }
      }
    );
    return response.data.predictions;
  } catch (error) {
    console.error('Error fetching place autocomplete:', error);
    throw error;
  }
};

// Get place details
export const getPlaceDetails = async (placeId: string) => {
  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/place/details/json',
      {
        params: {
          place_id: placeId,
          key: GOOGLE_MAPS_API_KEY,
          fields: 'formatted_address,geometry,name'
        }
      }
    );
    return response.data.result;
  } catch (error) {
    console.error('Error fetching place details:', error);
    throw error;
  }
};

// Calculate internal courier cost
export const calculateInternalCourierCost = (distanceKm: number, ratePerKm: number = 5000) => {
  return Math.round(distanceKm * ratePerKm);
};

// Create Biteship order after checkout
export const createBiteshipOrder = async (orderData: any) => {
  try {
    const response = await axios.post(
      'https://api.biteship.com/v1/orders',
      orderData,
      {
        headers: {
          'Authorization': `Bearer ${BITESHIP_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating Biteship order:', error);
    throw error;
  }
};

// Track Biteship shipment
export const trackBiteshipShipment = async (waybillId: string) => {
  try {
    const response = await axios.get(
      `https://api.biteship.com/v1/trackings/${waybillId}`,
      {
        headers: {
          'Authorization': `Bearer ${BITESHIP_API_KEY}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error tracking shipment:', error);
    throw error;
  }
};
