import { fetchWeatherApi } from 'openmeteo';

export async function getWeatherData(latitude: number, longitude: number) {
    const params = {
        latitude,
        longitude,
        current: "temperature_2m",
        timezone: "America/New_York",
        wind_speed_unit: "mph",
        temperature_unit: "fahrenheit",
    };

    const url = "https://api.open-meteo.com/v1/forecast";
    const responses = await fetchWeatherApi(url, params);
    const response = responses[0];


    //const latitude = response.latitude();
    //const longitude = response.longitude();
    const utcOffsetSeconds = response.utcOffsetSeconds();

    console.log(
        `\nCoordinates: ${Math.abs(latitude)}°${latitude < 0 ? 'S' : 'N'} ${Math.abs(longitude)}°${longitude < 0 ? 'W' : 'E'}`,
        `\nTimezone difference to GMT+0: ${utcOffsetSeconds}s`,
    );

    const current = response.current()!;


    const weatherData = {
        current: {
            time: new Date((Number(current.time()) + utcOffsetSeconds) * 1000),
            temperature_2m: Math.trunc(current.variables(0)!.value()),
        }
    };

    console.log(
        `\nCurrent time: ${weatherData.current.time}\n`,
        weatherData.current.temperature_2m,
    );

    return weatherData;
}

