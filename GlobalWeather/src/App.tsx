import { HeaderDropdown } from './components/dropdown';
import { ForecastDropdown } from './components/forecastDropdown';
import {getWeatherData} from './components/weatherApi';
import { useEffect, useState } from 'react';
import sunnyIcon from './assets/icon-sunny.webp';
import partlyCloudyIcon from './assets/icon-partly-cloudy.webp';
import overcastIcon from './assets/icon-overcast.webp';
import fogIcon from './assets/icon-fog.webp';
import drizzleIcon from './assets/icon-drizzle.webp';
import rainIcon from './assets/icon-rain.webp';
import snowIcon from './assets/icon-snow.webp';
import stormIcon from './assets/icon-storm.webp';

const options = [
  'Switch to Imperial',
  'Switch to Metric'
];

const daysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

const weatherCodes: { [key: number]: string } = {
  0: "sunny",
	1: "sunny",
	2: "partly-cloudy",
	3: "overcast",
	45: "fog",
	48: "fog",
	51: "drizzle",
	53: "drizzle",
	55: "drizzle",
	56: "drizzle",
	57: "drizzle",
	61: "rain",
	63: "rain",
	65: "rain",
	66: "rain",
	67: "rain",
	71: "snow",
	73: "snow",
	75: "snow",
	77: "snow",
	80: "rain",
	81: "rain",
	82: "rain",
	85: "snow",
	86: "snow",
	95: "storm",
	96: "storm",
	97: "storm",
	99: "storm"
};

const weatherIcons: { [key: string]: string } = {
  sunny: sunnyIcon,
  "partly-cloudy": partlyCloudyIcon,
  overcast: overcastIcon,
  fog: fogIcon,
  drizzle: drizzleIcon,
  rain: rainIcon,
  snow: snowIcon,
  storm: stormIcon,
};

function getWeatherIcon(code: number | null | undefined) {
  const iconName = weatherCodes[code ?? 0] ?? "sunny";
  return { iconName, iconUrl: weatherIcons[iconName] };
}



const searchUrl = "https://geocoding-api.open-meteo.com/v1/search";

type searchResult = {
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
};

type searchList = {
  results?: searchResult[];
}

const defaultLocation: searchResult = {
  name: 'New York',
  admin1: 'New York',
  country: 'United States',
  latitude: 40.7128,
  longitude: -74.0060,
};

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [weatherData, setWeatherData] = useState<Awaited<ReturnType<typeof getWeatherData>> | null>(null);
  const [searchLocations, setSearchLocations] = useState<searchResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<searchResult | null>(defaultLocation);
  const [selectedDay, setSelectedDay] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'America/New_York',
    }).format(new Date())
  );

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'America/New_York',
  });

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.currentTarget.value);
    setSelectedLocation(null);
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();

    const location = selectedLocation ?? searchLocations[0];
    if (!location) {
      console.log("No matching location found.");
      return;
    }
    const weather = await getWeatherData(location.latitude, location.longitude);
    setWeatherData(weather);
  };

  const hourly = weatherData?.hourly;

  const hourlyItems = hourly?.temperature_2m?.flatMap((temperature, index) => {
  const time = hourly.time[index];
  return time ? [{ time, temperature, weatherCode: hourly.weather_code[index] }] : [];
  }) ?? [];


  const filteredHourlyItems = hourlyItems.filter(
    ({ time }) => weekdayFormatter.format(time) === selectedDay
  );
  const currentWeatherIcon = getWeatherIcon(weatherData?.current.weather_code);

  useEffect(() => {
  if (!selectedLocation) return;

  getWeatherData(
    selectedLocation.latitude,
    selectedLocation.longitude,
  ).then(setWeatherData);
  }, [selectedLocation]);

  useEffect(() => {
    const query = searchQuery.trim();

    

    if (selectedLocation) return;

    if (!query) {
      setSearchLocations([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const url = new URL(searchUrl);
        url.searchParams.set('name', query);
        url.searchParams.set('count', '10');
        url.searchParams.set('language', 'en');
        url.searchParams.set('format', 'json');

        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`Search failed: ${response.status}`);

        const data: searchList = await response.json();
        const results = data.results ?? [];

        setSearchLocations(results);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.error('Location search failed:', error);
      }
    }, 300); // Wait 300ms after the last keystroke

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedLocation]);


  return (
    <>
      <header>
        <a href="/">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} width="197" height="40" alt="Global Weather logo" />
        </a>
        
        <HeaderDropdown
        label="Units" 
        options={options} 
        onSelect={(option) => console.log(`Selected unit: ${option}`)} 
        />

      </header>

      <main>
        
        <div className="searchContainer">
          <h1>How's the sky looking today?</h1>

          <div className="searchField">
          <input 
          type="text" 
          className="searchBox" 
          id="search" 
          placeholder="Search for a place..." 
          value={searchQuery}
          onChange={handleSearch}
          />
          <button type="submit" className="searchButton" onClick={handleSubmit}>Search</button>

          {!selectedLocation && searchLocations.length > 0 && (
            <ul className="locationResults">
              {searchLocations.map((location) => (
                <li key={`${location.latitude}-${location.longitude}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery(`${location.name}, ${location.admin1}, ${location.country}`);
                      setSelectedLocation(location);
                    }}
                  >
                    {location.name}, {location.admin1}, {location.country}
                  </button>
                </li>
              ))}
            </ul>
          )}

          </div>
          
        </div>

        <div className="leftForecastColumn">
          <div className="currentWeather">
            <div className="currentWeatherLocation">
              <div className="currentWeatherCity">{selectedLocation ? `${selectedLocation.name}, ${selectedLocation.country}` : ''}</div>
              <div className="currentWeatherDate">
                {weatherData?.current.time.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                }) ?? ''}
              </div>
            </div>
            <div className="currentWeatherTemperature">
              <img src={currentWeatherIcon.iconUrl} alt={currentWeatherIcon.iconName} className="currentWeatherIcon" />
              <span className="currentWeatherTemperatureValue">{weatherData?.current.temperature_2m ?? 'N/A'}°</span>
            </div>
          </div>
          
          <section className="CurrentWeatherConditions">
            <div className="currentWeatherConditions">
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Feels Like</p>
                <p id="feelsLike" className="currentWeatherConditionValue">{weatherData?.current.apparent_temperature}°</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Humidity</p>
                <p id="humidity" className="currentWeatherConditionValue">{weatherData?.current.relative_humidity_2m}%</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Wind</p>
                <p id="wind" className="currentWeatherConditionValue">{weatherData?.current.wind_speed_10m} mph</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Precipitation</p>
                <p id="precipitation" className="currentWeatherConditionValue">{weatherData?.current.precipitation} mm</p>
              </div>
            </div>
          </section>
          
          <section className="DailyForecast">
            <h2>Daily Forecast</h2>

            <div className="forecastContainer">
              <div className="forecastItem">
                <p className="forecastDay">Mon</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[0]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[0]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[0]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[0]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Tues</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[1]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[1]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[1]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[1]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Wed</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[2]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[2]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[2]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[2]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Thu</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[3]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[3]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[3]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[3]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Fri</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[4]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[4]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[4]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[4]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Sat</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[5]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[5]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[5]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[5]?? ""}°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Sun</p>
                <img className="forecastIcon" src={getWeatherIcon(weatherData?.daily.weather_code?.[6]).iconUrl} alt={getWeatherIcon(weatherData?.daily.weather_code?.[6]).iconName} />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">{weatherData?.daily.temperature_2m_max?.[6]?? ""}°</p>
                  <p className="forecastTemperatureLow">{weatherData?.daily.temperature_2m_min?.[6]?? ""}°</p>
                </div>
              </div>
            </div>
          </section>
        </div>


        <div className="hourlyForecastContainer">
          <div className="hourlyForecastHeader">
            <h2 className="hourlyForecastTitle">Hourly Forecast</h2>
            <ForecastDropdown
              label={selectedDay}
              options={daysOfWeek}
              onSelect={setSelectedDay}
            />
          </div>

          {filteredHourlyItems.map(({ time, temperature, weatherCode }) => {
            const icon = getWeatherIcon(weatherCode);
            return (
            <div className="hourlyForecastItem" key={time.toISOString()}>
              <img className="hourlyForecastIcon" src={icon.iconUrl} alt={icon.iconName} />
              <p className="hourlyForecastTime">
                {time.toLocaleTimeString('en-US', { hour: 'numeric', timeZone: 'America/New_York' })}
              </p>
              <p className="hourlyForecastTemperature">{temperature}°</p>
            </div>
            );
          })}
          
        </div>
      </main>
      <footer>
        <p>&copy; 2026 Global Weather. All rights reserved.</p>
      </footer>
    </>
  )
}

export default App
