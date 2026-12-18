import { fetchWeatherApi } from 'openmeteo';

export async function getWeatherData(latitude: number, longitude: number) {
    const params = {
        latitude,
        longitude,
        daily: ["temperature_2m_max", "temperature_2m_min", "weather_code"],
        hourly: ["temperature_2m", "weather_code"],
        current: ["temperature_2m", "apparent_temperature", "wind_speed_10m", "precipitation", "relative_humidity_2m", "weather_code"],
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
    const daily = response.daily()!;
    const maxValues = daily.variables(0)!.valuesArray();
    const minValues = daily.variables(1)!.valuesArray();
    const codeValues = daily.variables(2)!.valuesArray();
    const hourlyInverval = hourly.variables(0)!.valuesArray();
    const hourlyWeatherCodes = hourly.variables(1)!.valuesArray();
    const utcOffsetSeconds = response.utcOffsetSeconds();

    const weatherData = {
        current: {
            time: new Date((Number(current.time()) + utcOffsetSeconds) * 1000),
            temperature_2m: Math.trunc(current.variables(0)!.value()),
            apparent_temperature: Math.trunc(current.variables(1)!.value()),
            wind_speed_10m: Math.trunc(current.variables(2)!.value()),
            precipitation: Math.trunc(current.variables(3)!.value()),
            relative_humidity_2m: Math.trunc(current.variables(4)!.value()),
            weather_code: Math.trunc(current.variables(5)!.value()),
        },
        hourly: {
            time: Array.from(
                { length: (Number(hourly.timeEnd()) - Number(hourly.time())) / hourly.interval() }, 
                (_ , i) => new Date((Number(hourly.time()) + i * hourly.interval() + utcOffsetSeconds) * 1000)
            ),
            temperature_2m: hourlyInverval
            ? Array.from(hourlyInverval, value => Math.trunc(value))
            : null,
            weather_code: hourlyWeatherCodes
            ? Array.from(hourlyWeatherCodes, value => Math.trunc(value))
            : [],
        },
        daily: {
            time: Array.from(
                { length: (Number(daily.timeEnd()) - Number(daily.time())) / daily.interval() }, 
                (_ , i) => new Date((Number(daily.time()) + i * daily.interval() + utcOffsetSeconds) * 1000)
            ),
            temperature_2m_max: maxValues
            ? Array.from(maxValues, value => Math.trunc(value))
            : null,
            temperature_2m_min: minValues
            ? Array.from(minValues, value => Math.trunc(value))
            : null,
            weather_code: codeValues
            ? Array.from(codeValues, value => Math.trunc(value))
            : [],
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
    console.log("\nHourly data:\n", weatherData.hourly)
    console.log("\nDaily data:\n", weatherData.daily)

    return weatherData;
}

