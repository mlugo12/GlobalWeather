import { HeaderDropdown } from './components/dropdown';
import { ForecastDropdown } from './components/forecastDropdown';
import {getWeatherData} from './components/weatherApi';
import { useEffect, useState } from 'react';

const options = [
  'Switch to Imperial',
  'Switch to Metric'
];

const daysOfWeek = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];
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
          <img src="/public/logo.svg" width="197" height="40" alt="Global Weather logo" />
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
              <img src="/src/assets/icon-sunny.webp" alt="Sunny" className="currentWeatherIcon" />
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
                <p className="forecastDay">Tue</p>
                <img className="forecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Wed</p>
                <img className="forecastIcon" src="/src/assets/icon-overcast.webp" alt="Overcast" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Thu</p>
                <img className="forecastIcon" src="/src/assets/icon-drizzle.webp" alt="Drizzle" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Fri</p>
                <img className="forecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Sat</p>
                <img className="forecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Sun</p>
                <img className="forecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
              <div className="forecastItem">
                <p className="forecastDay">Mon</p>
                <img className="forecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
                <div className="forecastTemperatures">
                  <p className="forecastTemperatureHigh">27°</p>
                  <p className="forecastTemperatureLow">18°</p>
                </div>
              </div>
            </div>
          </section>
        </div>


        <div className="hourlyForecastContainer">
          <div className="hourlyForecastHeader">
            <h2 className="hourlyForecastTitle">Hourly Forecast</h2>
            <ForecastDropdown
              label="Select Day"
              options={daysOfWeek}
              onSelect={(option) => console.log(option)}
            />

          </div>

          <div className="hourlyForecastItem">
            <img className="hourlyForecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
            <p className="hourlyForecastTime">12 PM</p>
            <p className="hourlyForecastTemperature">25°</p>
          </div>
          <div className="hourlyForecastItem">
            <img className="hourlyForecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
            <p className="hourlyForecastTime">1 PM</p>
            <p className="hourlyForecastTemperature">26°</p>
          </div>
          <div className="hourlyForecastItem">
            <img className="hourlyForecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
            <p className="hourlyForecastTime">2 PM</p>
            <p className="hourlyForecastTemperature">27°</p>
          </div>
          <div className="hourlyForecastItem">
            <img className="hourlyForecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
            <p className="hourlyForecastTime">3 PM</p>
            <p className="hourlyForecastTemperature">28°</p>
          </div>
          <div className="hourlyForecastItem">
            <img className="hourlyForecastIcon" src="/src/assets/icon-sunny.webp" alt="Sunny" />
            <p className="hourlyForecastTime">4 PM</p>
            <p className="hourlyForecastTemperature">29°</p>
          </div>
        </div>


      
  



      </main>
      <footer>
        <p>&copy; 2026 Global Weather. All rights reserved.</p>
      </footer>
    </>
  )
}

export default App
