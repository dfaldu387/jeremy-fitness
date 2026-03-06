import axios from 'axios';
import { GOOGLE_MAPS_API_KEY } from '@env';

// Types for Google Routes API
export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface RouteResponse {
  routes: Route[];
}

export interface Route {
  distanceMeters: number;
  duration: string;
  polyline: {
    encodedPolyline: string;
  };
  legs: RouteLeg[];
}

export interface RouteLeg {
  distanceMeters: number;
  duration: string;
  startLocation: {
    latLng: { latitude: number; longitude: number };
  };
  endLocation: {
    latLng: { latitude: number; longitude: number };
  };
  steps: RouteStep[];
}

export interface RouteStep {
  distanceMeters: number;
  staticDuration: string;
  polyline: {
    encodedPolyline: string;
  };
  startLocation: {
    latLng: { latitude: number; longitude: number };
  };
  endLocation: {
    latLng: { latitude: number; longitude: number };
  };
  navigationInstruction?: {
    maneuver: string;
    instructions: string;
  };
}

export interface RouteInfo {
  coordinates: LatLng[];
  distanceMeters: number;
  durationSeconds: number;
  durationText: string;
  distanceText: string;
}

const ROUTES_API_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';

// Decode Google's encoded polyline format
export const decodePolyline = (encoded: string): LatLng[] => {
  const points: LatLng[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return points;
};

// Format duration from seconds
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes} min`;
};

// Format distance from meters
const formatDistance = (meters: number): string => {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${meters} m`;
};

// Parse duration string from API (e.g., "1234s" -> 1234)
const parseDuration = (duration: string): number => {
  return parseInt(duration.replace('s', ''), 10);
};

/**
 * Compute a route between two points using Google Routes API
 * @param origin Starting point coordinates
 * @param destination Ending point coordinates
 * @param travelMode Travel mode: WALK, BICYCLE, DRIVE, TWO_WHEELER
 */
export const computeRoute = async (
  origin: LatLng,
  destination: LatLng,
  travelMode: 'WALK' | 'BICYCLE' | 'DRIVE' | 'TWO_WHEELER' = 'WALK'
): Promise<RouteInfo | null> => {
  try {
    const response = await axios.post<RouteResponse>(
      ROUTES_API_URL,
      {
        origin: {
          location: {
            latLng: {
              latitude: origin.latitude,
              longitude: origin.longitude,
            },
          },
        },
        destination: {
          location: {
            latLng: {
              latitude: destination.latitude,
              longitude: destination.longitude,
            },
          },
        },
        travelMode,
        routingPreference: 'TRAFFIC_AWARE',
        computeAlternativeRoutes: false,
        routeModifiers: {
          avoidTolls: false,
          avoidHighways: false,
          avoidFerries: false,
        },
        languageCode: 'en-US',
        units: 'METRIC',
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.legs',
        },
      }
    );

    if (response.data.routes && response.data.routes.length > 0) {
      const route = response.data.routes[0];
      const durationSeconds = parseDuration(route.duration);

      return {
        coordinates: decodePolyline(route.polyline.encodedPolyline),
        distanceMeters: route.distanceMeters,
        durationSeconds,
        durationText: formatDuration(durationSeconds),
        distanceText: formatDistance(route.distanceMeters),
      };
    }

    return null;
  } catch (error) {
    console.error('Error computing route:', error);
    return null;
  }
};

/**
 * Compute a route through multiple waypoints
 * @param waypoints Array of coordinates to pass through
 * @param travelMode Travel mode: WALK, BICYCLE, DRIVE, TWO_WHEELER
 */
export const computeRouteWithWaypoints = async (
  waypoints: LatLng[],
  travelMode: 'WALK' | 'BICYCLE' | 'DRIVE' | 'TWO_WHEELER' = 'WALK'
): Promise<RouteInfo | null> => {
  if (waypoints.length < 2) {
    console.error('At least 2 waypoints are required');
    return null;
  }

  const origin = waypoints[0];
  const destination = waypoints[waypoints.length - 1];
  const intermediates = waypoints.slice(1, -1);

  try {
    const requestBody: any = {
      origin: {
        location: {
          latLng: {
            latitude: origin.latitude,
            longitude: origin.longitude,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: destination.latitude,
            longitude: destination.longitude,
          },
        },
      },
      travelMode,
      routingPreference: travelMode === 'WALK' || travelMode === 'BICYCLE' ? 'ROUTING_PREFERENCE_UNSPECIFIED' : 'TRAFFIC_AWARE',
      computeAlternativeRoutes: false,
      languageCode: 'en-US',
      units: 'METRIC',
    };

    // Add intermediates if there are any
    if (intermediates.length > 0) {
      requestBody.intermediates = intermediates.map(point => ({
        location: {
          latLng: {
            latitude: point.latitude,
            longitude: point.longitude,
          },
        },
      }));
    }

    const response = await axios.post<RouteResponse>(
      ROUTES_API_URL,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.legs',
        },
      }
    );

    if (response.data.routes && response.data.routes.length > 0) {
      const route = response.data.routes[0];
      const durationSeconds = parseDuration(route.duration);

      return {
        coordinates: decodePolyline(route.polyline.encodedPolyline),
        distanceMeters: route.distanceMeters,
        durationSeconds,
        durationText: formatDuration(durationSeconds),
        distanceText: formatDistance(route.distanceMeters),
      };
    }

    return null;
  } catch (error) {
    console.error('Error computing route with waypoints:', error);
    return null;
  }
};

/**
 * Get the optimal travel mode based on exercise type
 * @param exerciseType Type of exercise
 */
export const getTravelModeForExercise = (
  exerciseType: string
): 'WALK' | 'BICYCLE' | 'DRIVE' | 'TWO_WHEELER' => {
  const type = exerciseType.toLowerCase();

  if (type.includes('run') || type.includes('walk') || type.includes('hike')) {
    return 'WALK';
  }
  if (type.includes('cycle') || type.includes('bike') || type.includes('cycling')) {
    return 'BICYCLE';
  }

  return 'WALK';
};

export default {
  computeRoute,
  computeRouteWithWaypoints,
  decodePolyline,
  getTravelModeForExercise,
};
