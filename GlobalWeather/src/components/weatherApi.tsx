import { fetchWeatherApi } from 'openmeteo';

export async function getWeatherData(latitude: number, longitude: number) {
    const params = {
        latitude,
        longitude,
        current: ["temperature_2m", "apparent_temperature", "wind_speed_10m", "precipitation", "relative_humidity_2m"],
        timezone: "America/New_York",
        wind_speed_unit: "mph",
        temperature_unit: "fahrenheit",
    };

    const url = "https://api.open-meteo.com/v1/forecast";
    const responses = await fetchWeatherApi(url, params);
    const response = responses[0];


    //const latitude = response.latitude();
    //const longitude = response.longitude();

    const current = response.current()!;
    const hourly = response.hourly()!;
    const utcOffsetSeconds = response.utcOffsetSeconds();

    const weatherData = {
        current: {
            time: new Date((Number(current.time()) + utcOffsetSeconds) * 1000),
            temperature_2m: Math.trunc(current.variables(0)!.value()),
            apparent_temperature: Math.trunc(current.variables(1)!.value()),
            wind_speed_10m: Math.trunc(current.variables(2)!.value()),
            precipitation: Math.trunc(current.variables(3)!.value()),
            relative_humidity_2m: Math.trunc(current.variables(4)!.value()),
        },

    };

    // The 'weatherData' object now contains a simple structure, with arrays of datetimes and weather information
    console.log(
        `\nCurrent time: ${weatherData.current.time}\n`,
        `\nCurrent temperature_2m: ${weatherData.current.temperature_2m}`,
        `\nCurrent apparent_temperature: ${weatherData.current.apparent_temperature}`,
        `\nCurrent wind_speed_10m: ${weatherData.current.wind_speed_10m}`,
        `\nCurrent precipitation: ${weatherData.current.precipitation}`,
        `\nCurrent relative_humidity_2m: ${weatherData.current.relative_humidity_2m}`,
    );


    return weatherData;
}

