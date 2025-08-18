//
// TIDES.JSX
// 

import { useState, useEffect } from 'react';

export default function Tides() {

  const [tideInfo, setTideInfo] = useState(undefined);

  // +-------------+
  // | getTideInfo |
  // +-------------+

  useEffect(() => {
	getTideInfo().then(result => setTideInfo(result));
  }, []);
				  
  const getTideInfo = async () => {
	const http = await fetch(window.serverBase + "proxy?tag=t");
	return(await http.json());
  }

  // +----------------------+
  // | generateTideCurve    |
  // +----------------------+
  
  const generateTideCurve = (predictions) => {
    const points = [];
    const now = new Date();
    
    for (let i = 0; i < predictions.length - 1; i++) {
      const current = predictions[i];
      const next = predictions[i + 1];
      
      const currentTime = new Date(current.t);
      const nextTime = new Date(next.t);
      const currentHeight = parseFloat(current.v);
      const nextHeight = parseFloat(next.v);
      
      const durationHours = (nextTime - currentTime) / (1000 * 60 * 60);
      const heightDiff = nextHeight - currentHeight;
      
      const ruleOfTwelfths = [1, 2, 3, 3, 2, 1];
      let totalTwelfths = 0;
      
      for (let hour = 0; hour <= Math.ceil(durationHours); hour += 0.5) {
        if (hour > durationHours) break;
        
        const time = new Date(currentTime.getTime() + hour * 60 * 60 * 1000);
        let heightChange = 0;
        
        if (durationHours > 0) {
          const progress = hour / durationHours;
          let accumulatedTwelfths = 0;
          
          for (let j = 0; j < ruleOfTwelfths.length; j++) {
            const twelfthProgress = (j + 1) / 6;
            if (progress <= twelfthProgress) {
              const twelfthStart = j === 0 ? 0 : (j / 6);
              const localProgress = (progress - twelfthStart) / (1/6);
              accumulatedTwelfths += ruleOfTwelfths.slice(0, j).reduce((a, b) => a + b, 0);
              accumulatedTwelfths += ruleOfTwelfths[j] * localProgress;
              break;
            }
          }
          
          heightChange = (accumulatedTwelfths / 12) * heightDiff;
        }
        
        points.push({
          time: time,
          height: currentHeight + heightChange,
          timestamp: time.getTime()
        });
      }
    }
    
    return points;
  };

  // +------------------+
  // | formatTime       |
  // +------------------+
  
  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long'
    });
  };

  // +------------+
  // | Entrypoint |
  // +------------+

  if (!tideInfo || !tideInfo.predictions) return(<></>);

  const predictions = tideInfo.predictions;
  const curvePoints = generateTideCurve(predictions);
  const now = new Date();
  
  const minHeight = Math.min(...predictions.map(p => parseFloat(p.v)));
  const maxHeight = Math.max(...predictions.map(p => parseFloat(p.v)));
  const heightRange = maxHeight - minHeight;
  
  const startTime = new Date(predictions[0].t);
  const endTime = new Date(predictions[predictions.length - 1].t);
  const timeRange = endTime - startTime;
  
  const graphWidth = 280;
  const graphHeight = 120;
  const leftPadding = 35;
  const rightPadding = 10;
  const topPadding = 20;
  const bottomPadding = 30;

  const generateTimeLabels = () => {
    const labels = [];
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    const currentDay = new Date(start);
    currentDay.setHours(0, 0, 0, 0);
    
    while (currentDay <= end) {
      const noonTime = new Date(currentDay);
      noonTime.setHours(12, 0, 0, 0);
      if (noonTime >= start && noonTime <= end) {
        labels.push({ time: noonTime, label: '12p' });
      }
      
      const midnightTime = new Date(currentDay);
      midnightTime.setDate(midnightTime.getDate() + 1);
      midnightTime.setHours(0, 0, 0, 0);
      if (midnightTime >= start && midnightTime <= end) {
        labels.push({ time: midnightTime, label: '12a' });
      }
      
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return labels.sort((a, b) => a.time - b.time);
  };

  const getCurrentTideHeight = () => {
    const now = new Date();
    
    if (now < startTime || now > endTime) {
      return null;
    }
    
    for (let i = 0; i < predictions.length - 1; i++) {
      const current = predictions[i];
      const next = predictions[i + 1];
      
      const currentTime = new Date(current.t);
      const nextTime = new Date(next.t);
      
      if (now >= currentTime && now <= nextTime) {
        const currentHeight = parseFloat(current.v);
        const nextHeight = parseFloat(next.v);
        const durationHours = (nextTime - currentTime) / (1000 * 60 * 60);
        const elapsedHours = (now - currentTime) / (1000 * 60 * 60);
        const heightDiff = nextHeight - currentHeight;
        
        if (durationHours > 0) {
          const progress = elapsedHours / durationHours;
          const ruleOfTwelfths = [1, 2, 3, 3, 2, 1];
          let accumulatedTwelfths = 0;
          
          for (let j = 0; j < ruleOfTwelfths.length; j++) {
            const twelfthProgress = (j + 1) / 6;
            if (progress <= twelfthProgress) {
              const twelfthStart = j === 0 ? 0 : (j / 6);
              const localProgress = (progress - twelfthStart) / (1/6);
              accumulatedTwelfths += ruleOfTwelfths.slice(0, j).reduce((a, b) => a + b, 0);
              accumulatedTwelfths += ruleOfTwelfths[j] * localProgress;
              break;
            }
          }
          
          const heightChange = (accumulatedTwelfths / 12) * heightDiff;
          return currentHeight + heightChange;
        }
        
        return currentHeight;
      }
    }
    
    return null;
  };

  const timeLabels = generateTimeLabels();
  const midHeight = (maxHeight + minHeight) / 2;
  const currentTideHeight = getCurrentTideHeight();

  const handleCardClick = () => {
    window.open('https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=9447856', '_blank');
  };

  return (
    <div className="w-full max-w-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Tides</h2>
      <div 
        className="bg-white rounded-lg shadow-sm border p-4 cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleCardClick}
      >
        <div className="mb-4">
          <svg width={graphWidth + leftPadding + rightPadding} height={graphHeight + topPadding + bottomPadding} className="w-full h-auto">
            <defs>
              <linearGradient id="tideGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1"/>
              </linearGradient>
            </defs>
            
            <g transform={`translate(${leftPadding}, ${topPadding})`}>
              {curvePoints.map((point, i) => {
                if (i === 0) return null;
                const prevPoint = curvePoints[i - 1];
                const x1 = ((prevPoint.timestamp - startTime) / timeRange) * graphWidth;
                const y1 = graphHeight - ((prevPoint.height - minHeight) / heightRange) * graphHeight;
                const x2 = ((point.timestamp - startTime) / timeRange) * graphWidth;
                const y2 = graphHeight - ((point.height - minHeight) / heightRange) * graphHeight;
                
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#3b82f6"
                    strokeWidth="2"
                  />
                );
              })}
              
              <path
                d={`M 0 ${graphHeight} ${curvePoints.map((point, i) => {
                  const x = ((point.timestamp - startTime) / timeRange) * graphWidth;
                  const y = graphHeight - ((point.height - minHeight) / heightRange) * graphHeight;
                  return `${i === 0 ? 'L' : 'L'} ${x} ${y}`;
                }).join(' ')} L ${graphWidth} ${graphHeight} Z`}
                fill="url(#tideGradient)"
              />
              
              {predictions.map((pred, i) => {
                const x = ((new Date(pred.t) - startTime) / timeRange) * graphWidth;
                const y = graphHeight - ((parseFloat(pred.v) - minHeight) / heightRange) * graphHeight;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="3"
                    fill={pred.type === 'H' ? '#ef4444' : '#10b981'}
                    stroke="white"
                    strokeWidth="1"
                  />
                );
              })}
              
              {currentTideHeight !== null && (
                <g>
                  <line
                    x1={(now - startTime) / timeRange * graphWidth}
                    y1={graphHeight - ((currentTideHeight - minHeight) / heightRange) * graphHeight}
                    x2={(now - startTime) / timeRange * graphWidth}
                    y2={graphHeight}
                    stroke="#9ca3af"
                    strokeWidth="1"
                    strokeDasharray="2,2"
                  />
                  <path
                    d={`M ${(now - startTime) / timeRange * graphWidth - 4} ${graphHeight - ((currentTideHeight - minHeight) / heightRange) * graphHeight} 
                        L ${(now - startTime) / timeRange * graphWidth} ${graphHeight - ((currentTideHeight - minHeight) / heightRange) * graphHeight - 4} 
                        L ${(now - startTime) / timeRange * graphWidth + 4} ${graphHeight - ((currentTideHeight - minHeight) / heightRange) * graphHeight} 
                        L ${(now - startTime) / timeRange * graphWidth} ${graphHeight - ((currentTideHeight - minHeight) / heightRange) * graphHeight + 4} 
                        Z`}
                    fill="black"
                    stroke="white"
                    strokeWidth="1"
                  />
                </g>
              )}
              
              {timeLabels.map((label, i) => {
                const x = ((label.time - startTime) / timeRange) * graphWidth;
                return (
                  <g key={i}>
                    <line
                      x1={x}
                      y1={graphHeight}
                      x2={x}
                      y2={graphHeight + 5}
                      stroke="#9ca3af"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y={graphHeight + 18}
                      fontSize="9"
                      fill="#6b7280"
                      textAnchor="middle"
                    >
                      {label.label}
                    </text>
                  </g>
                );
              })}
              
              <line x1="0" y1={graphHeight} x2={graphWidth} y2={graphHeight} stroke="#e5e7eb" strokeWidth="1"/>
              <line x1="0" y1="0" x2="0" y2={graphHeight} stroke="#e5e7eb" strokeWidth="1"/>
            </g>
            
            <text x="5" y={topPadding - 5} fontSize="9" fill="#6b7280" textAnchor="start">
              {maxHeight.toFixed(1)}ft
            </text>
            <text x="5" y={topPadding + (graphHeight / 2) + 3} fontSize="9" fill="#6b7280" textAnchor="start">
              {midHeight.toFixed(1)}ft
            </text>
            <text x="5" y={topPadding + graphHeight + 5} fontSize="9" fill="#6b7280" textAnchor="start">
              {minHeight.toFixed(1)}ft
            </text>
          </svg>
        </div>
        
        <div className="overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-1 text-gray-600">Date</th>
                <th className="text-left py-1 text-gray-600">Time</th>
                <th className="text-right py-1 text-gray-600">Height</th>
                <th className="text-center py-1 text-gray-600">Type</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((pred, i) => {
                const currentDay = formatDate(pred.t);
                const previousDay = i > 0 ? formatDate(predictions[i - 1].t) : null;
                const isNewDay = currentDay !== previousDay;
                const nextDay = i < predictions.length - 1 ? formatDate(predictions[i + 1].t) : null;
                const isLastOfDay = currentDay !== nextDay;
                
                return (
                  <tr key={i} className={`${isLastOfDay && nextDay ? 'border-b-2 border-gray-300' : 'border-b border-gray-100'} ${new Date(pred.t) < now ? 'text-gray-400' : ''}`}>
                    <td className="py-1">{isNewDay ? currentDay : ''}</td>
                    <td className="py-1">{formatTime(pred.t)}</td>
                    <td className="text-right py-1">{parseFloat(pred.v).toFixed(1)}ft</td>
                    <td className="text-center py-1">
                      <span className={`inline-block w-2 h-2 rounded-full ${pred.type === 'H' ? 'bg-red-400' : 'bg-green-400'}`}></span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

