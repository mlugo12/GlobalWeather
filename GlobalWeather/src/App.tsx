import { HeaderDropdown } from './components/dropdown';
import { ForecastDropdown } from './components/forecastDropdown';
import {getWeatherData} from './components/weatherApi';
import { useState } from 'react';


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



function App() {

  const [searchQuery, setSearchQuery] = useState('');
  const [weatherData, setWeatherData] = useState<Awaited<ReturnType<typeof getWeatherData>> | null>(null);


  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const url = new URL(searchUrl);
    url.searchParams.set("name", searchQuery);
    url.searchParams.set("count", "10");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const reponses = await fetch(url);
    const data = await reponses.json();
    const location = data.results[0];
    if (!location) {
      console.log("No matching location found.");
      return;
    }
    const weather = await getWeatherData(location.latitude, location.longitude);
    setWeatherData(weather);
    console.log(data.results[0]);
    console.log(`Latitude: ${data.results[0].latitude}, Longitude: ${data.results[0].longitude}`);

    



  };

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
          <input 
          type="text" 
          className="searchBox" 
          id="search" 
          placeholder="Search for a place..." 
          value={searchQuery}
          onChange={handleSearch}
          />
          <button type="submit" className="searchButton" onClick={handleSubmit}>Search</button>
        </div>

        <div className="leftForecastColumn">
          <div className="currentWeather">
            <div className="currentWeatherLocation">
              <div className="currentWeatherCity">New York</div>
              <div className="currentWeatherDate">Monday, 12 June 2026</div>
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
                <p id="feelsLike" className="currentWeatherConditionValue">27°</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Humidity</p>
                <p id="humidity" className="currentWeatherConditionValue">27°</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Wind</p>
                <p id="wind" className="currentWeatherConditionValue">27°</p>
              </div>
              <div className="currentWeatherCondition">
                <p className="currentWeatherConditionDescription">Precipitation</p>
                <p id="precipitation" className="currentWeatherConditionValue">27°</p>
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
