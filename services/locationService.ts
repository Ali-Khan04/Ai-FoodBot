import * as Location from "expo-location";

export async function getUserLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") throw new Error("Location permission denied");

  const location = await Location.getCurrentPositionAsync({});
  return location.coords;
}

export async function getNearbyRestaurants(
  query: string,
  latitude: number,
  longitude: number
) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    query
  )}&limit=5&viewbox=${longitude - 0.02},${latitude - 0.02},${
    longitude + 0.02
  },${latitude + 0.02}&bounded=1`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "AI-Food-App/1.0 (contact@yourdomain.com)",
      Accept: "application/json",
      Referer: "https://yourapp.com",
    },
  });

  const text = await response.text();

  // Prevent app crash if HTML is returned
  if (text.trim().startsWith("<")) {
    console.error("OSM returned HTML instead of JSON:", text);
    throw new Error("OpenStreetMap blocked the request");
  }

  return JSON.parse(text);
}
