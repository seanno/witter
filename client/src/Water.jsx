//
// WATER.JSX
// 

import { useState, useEffect } from 'react';

export default function Water() {

  const [waterInfo, setWaterInfo] = useState(undefined);

  // +--------------+
  // | getWaterInfo |
  // +--------------+

  const WATER_URL = "https://iofuncs-20250620153219202.azurewebsites.net/api/witter-data?days=1";
  
  useEffect(() => {
	getWaterInfo().then(result => setWaterInfo(result));
  }, []);
			  
  const getWaterInfo = async () => {
	const http = await fetch(WATER_URL);
	return(await http.json());
  }

  // +------------------+
  // | Helper Functions |
  // +------------------+

  const cmToFeet = (cm) => cm / 30.48;

  const filterDataToLast24Hours = (data) => {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    
    return data.filter(point => {
      const pointDate = new Date(point.When);
      return pointDate >= twentyFourHoursAgo && pointDate <= now;
    });
  };

  const renderChart = (data) => {
    if (!data || data.length === 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-500">
          no data available
        </div>
      );
    }

    const filtered = filterDataToLast24Hours(data);
    
    if (filtered.length === 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-500">
          no data available
        </div>
      );
    }

    // Sort the filtered data by timestamp (oldest first) since the API returns newest first
    const sortedData = filtered.sort((a, b) => new Date(a.When) - new Date(b.When));

    const values = sortedData.map(point => cmToFeet(point.Value));
    const minValue = 0;
    const maxValue = 7;
    const range = maxValue - minValue;
    const chartHeight = 180;
    const chartWidth = 360;
    const leftMargin = 40;
    const rightMargin = 20;

    const points = sortedData.map((point, index) => {
      const x = leftMargin + (index / (sortedData.length - 1)) * chartWidth;
      const normalizedValue = (cmToFeet(point.Value) - minValue) / range;
      const y = chartHeight - (normalizedValue * chartHeight);
      return { x, y, value: cmToFeet(point.Value), time: point.When };
    });

    const pathData = points.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));

    const totalWidth = leftMargin + chartWidth + rightMargin;

    const yAxisTicks = [];
    for (let i = 0; i <= 7; i++) {
      const y = chartHeight - (i / 7) * chartHeight;
      yAxisTicks.push({
        value: i,
        y: y
      });
    }

    // Create hourly ticks for the horizontal axis
    const xAxisTicks = [];
    for (let hour = 0; hour <= 24; hour += 3) { // Every 3 hours, including hour 24
      const hoursFromStart = hour;
      const x = leftMargin + (hoursFromStart / 24) * chartWidth;
      const tickTime = new Date(twentyFourHoursAgo.getTime() + (hoursFromStart * 60 * 60 * 1000));
      const displayHour = tickTime.getHours();
      const period = displayHour >= 12 ? 'pm' : 'am';
      const displayHour12 = displayHour === 0 ? 12 : displayHour > 12 ? displayHour - 12 : displayHour;
      
      xAxisTicks.push({
        x: x,
        label: `${displayHour12}${period}`
      });
    }

    return (
      <div className="mb-1">
        <div className="h-48">
          <svg width="100%" height="100%" viewBox={`0 0 ${totalWidth} ${chartHeight + 20}`}>
            <defs>
              <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1"/>
              </linearGradient>
            </defs>
            
            <line x1={leftMargin} y1="0" x2={leftMargin} y2={chartHeight} stroke="#e5e7eb" strokeWidth="1"/>
            <line x1={leftMargin} y1={chartHeight} x2={leftMargin + chartWidth} y2={chartHeight} stroke="#e5e7eb" strokeWidth="1"/>
            
            {yAxisTicks.map((tick, index) => (
              <g key={index}>
                <line 
                  x1={leftMargin - 5} 
                  y1={tick.y} 
                  x2={leftMargin} 
                  y2={tick.y} 
                  stroke="#6b7280" 
                  strokeWidth="1"
                />
                <text 
                  x={leftMargin - 8} 
                  y={tick.y + 3} 
                  textAnchor="end" 
                  fontSize="10" 
                  fill="#6b7280"
                >
                  {tick.value}
                </text>
              </g>
            ))}
            
            {xAxisTicks.map((tick, index) => (
              <g key={`x-${index}`}>
                <line 
                  x1={tick.x} 
                  y1={chartHeight} 
                  x2={tick.x} 
                  y2={chartHeight + 5} 
                  stroke="#6b7280" 
                  strokeWidth="1"
                />
                <text 
                  x={tick.x} 
                  y={chartHeight + 15} 
                  textAnchor="middle" 
                  fontSize="10" 
                  fill="#6b7280"
                >
                  {tick.label}
                </text>
              </g>
            ))}
            
            <text 
              x="12" 
              y={chartHeight / 2} 
              textAnchor="middle" 
              fontSize="10" 
              fill="#6b7280" 
              transform={`rotate(-90, 12, ${chartHeight / 2})`}
            >
              feet
            </text>
            
            <path 
              d={`${pathData} L ${leftMargin + chartWidth} ${chartHeight} L ${leftMargin} ${chartHeight} Z`}
              fill="url(#waterGradient)"
            />
            
            <path 
              d={pathData}
              fill="none" 
              stroke="#3b82f6" 
              strokeWidth="2"
            />
            
            {points.map((point, index) => (
              <circle 
                key={index}
                cx={point.x} 
                cy={point.y} 
                r="2" 
                fill="#3b82f6"
              />
            ))}
          </svg>
        </div>
        
      </div>
    );
  };

  // +------------+
  // | Entrypoint |
  // +------------+

  if (!waterInfo) return(<></>);

  return (
    <div className="text-sm space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Water Tank</h2>
      <div className="bg-white rounded-lg shadow-sm border p-4">
        {renderChart(waterInfo)}
        
        <div className="flex justify-center gap-4">
          <a 
            href="https://iofuncs-20250620153219202.azurewebsites.net/api/witter-graph?days=3"
            className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
            target="_blank"
            rel="noopener noreferrer"
          >
            3 days
          </a>
          <a 
            href="https://iofuncs-20250620153219202.azurewebsites.net/api/witter-graph?days=7"
            className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
            target="_blank"
            rel="noopener noreferrer"
          >
            7 days
          </a>
          <a 
            href="https://iofuncs-20250620153219202.azurewebsites.net/api/witter-graph?days=30"
            className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
            target="_blank"
            rel="noopener noreferrer"
          >
            30 days
          </a>
        </div>
      </div>
    </div>
  );
}
