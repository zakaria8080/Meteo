export async function ville(city) {
    const url = "https://geocoding-api.open-meteo.com/v1/search?name=" + city + "&count=1&language=fr&format=json";
    const response = await fetch(url);
    const data = await response.json();
    return data.results[0];
}

export async function meteo(latitude, longitude) {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude + "&longitude=" + longitude + "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=auto";
    const response = await fetch(url);
    const data = await response.json();
    return data.current;
}