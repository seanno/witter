//
// WEATHER.JSX
// 

import { useState, useEffect } from 'react';

export default function Weather() {

  const ICON_URL_FORMAT = "https://shutdownpublic.blob.core.windows.net/misc/weather-icons/ICON_NAME.svg";

  const [weatherInfo, setWeatherInfo] = useState(undefined);

  // +----------------+
  // | getWeatherInfo |
  // +----------------+

  useEffect(() => {
	getWeatherInfo().then(result => setWeatherInfo(result));
  }, []);
				  
  const getWeatherInfo = async () => {
	const http = await fetch(window.serverBase + "proxy?tag=w");
	return(await http.json());
  }

  // +------------+
  // | Entrypoint |
  // +------------+

  if (!weatherInfo) return(<></>);

  const { current_conditions, forecast } = weatherInfo;
  
  const formatTime = (hour) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}${period}`;
  };

  const getDayName = (dayStartLocal) => {
    const date = new Date(dayStartLocal * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const celsiusToFahrenheit = (celsius) => Math.round((celsius * 9/5) + 32);
  const kmhToMph = (kmh) => Math.round(kmh * 0.621371);

  const handleCardClick = () => {
    window.open('https://tempestwx.com/station/23799/', '_blank');
  };

  return (
    <div className="text-sm space-y-4 cursor-pointer" onClick={handleCardClick}>
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Weather</h2>
      {/* Current Weather */}
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg">
        <div className="flex items-center space-x-3">
          <img 
            src={ICON_URL_FORMAT.replace('ICON_NAME', current_conditions.icon)} 
            alt={current_conditions.conditions}
            className="w-12 h-12"
          />
          <div>
            <div className="font-semibold text-lg">{celsiusToFahrenheit(current_conditions.air_temperature)}°F</div>
            <div className="text-gray-600 text-xs">{current_conditions.conditions}</div>
          </div>
        </div>
        <div className="text-right text-xs text-gray-600">
          <div>Feels like {celsiusToFahrenheit(current_conditions.feels_like)}°F</div>
          <div>{current_conditions.relative_humidity}% humidity</div>
          <div>{current_conditions.wind_direction_cardinal} {kmhToMph(current_conditions.wind_avg)} mph</div>
        </div>
      </div>

      {/* Hourly Forecast */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-2">Next 5 Hours</h3>
        <div className="flex justify-between space-x-1 overflow-x-auto">
          {forecast.hourly.slice(0, 5).map((hour, index) => (
            <div key={index} className="flex-shrink-0 text-center bg-gray-50 p-2 rounded min-w-0 flex-1">
              <div className="text-xs text-gray-600 mb-1">
                {formatTime(hour.local_hour)}
              </div>
              <img 
                src={ICON_URL_FORMAT.replace('ICON_NAME', hour.icon)} 
                alt={hour.conditions}
                className="w-6 h-6 mx-auto mb-1"
              />
              <div className="font-semibold text-xs">{celsiusToFahrenheit(hour.air_temperature)}°</div>
              <div className="text-xs text-blue-600">{hour.precip_probability}%</div>
              <div className="text-xs text-gray-500">{kmhToMph(hour.wind_avg)} mph</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Forecast */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-2">Next 5 Days</h3>
        <div className="space-y-1">
          {forecast.daily.slice(0, 5).map((day, index) => (
            <div key={index} className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-2 flex-1">
                <div className="w-8 text-xs font-medium text-gray-600">
                  {index === 0 ? 'Today' : getDayName(day.day_start_local)}
                </div>
                <img 
                  src={ICON_URL_FORMAT.replace('ICON_NAME', day.icon)} 
                  alt={day.conditions}
                  className="w-5 h-5"
                />
                <div className="text-xs text-gray-600 flex-1 min-w-0 truncate">
                  {day.conditions}
                </div>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-blue-600">{day.precip_probability}%</span>
                <span className="font-semibold">{celsiusToFahrenheit(day.air_temp_high)}°</span>
                <span className="text-gray-500">{celsiusToFahrenheit(day.air_temp_low)}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

