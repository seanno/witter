//
// FERRIES.JSX
// 

import { useState, useEffect } from 'react';

export default function Ferries() {

  const OUR_TERMINALS = [ "Clinton", "Mukilteo" ];
  const TERMINAL_URL_PREFIX = "https://wsdot.com/ferries/vesselwatch/TerminalDetail.aspx?terminalid=";
  const IMAGE_CYCLE_MILLIS = (7 * 1000);
  
  const [terminalIndex, setTerminalIndex] = useState(0);
  const [camIndex, setCamIndex] = useState(0);
  const [terminalInfo, setTerminalInfo] = useState(undefined);

  // +---------------+
  // | image actions |
  // +---------------+

  const cycleImage = () => {
	var newCamIndex = camIndex + 1;
	if (newCamIndex >= terminalInfo[terminalIndex].cams.length) newCamIndex = 0;
	setCamIndex(newCamIndex);
  }

  // +--------------+
  // | getFerryInfo |
  // +--------------+

  useEffect(() => {
	getFerryInfo(OUR_TERMINALS).then(result => setTerminalInfo(result));
  }, []);
				  
  const getFerryInfo = async (terminalNames) => {

	const http = await fetch(window.serverBase + "proxy?tag=f");
	const txt = await http.text();
	const fixed = txt.replaceAll(/new\ Date\([0-9]+\)/g, "0");
	const terminals = JSON.parse(fixed).FeedContentList;

	const result = [];

	for (let i = 0; i < terminals.length; ++i) {
	  
	  const term = {
		"name": terminals[i].Terminal.TerminalName,
		"url": TERMINAL_URL_PREFIX + terminals[i].Terminal.TerminalID,
		"cams": []
	  };
	  
	  if (terminalNames && !terminalNames.includes(term.name)) continue;

	  result.push(term);

	  const cams = terminals[i].FerryCameras;
	  for (let j = 0; j < cams.length; ++j) {
		if (!cams[j].IsActive) continue;
		term.cams.push({
		  "name": cams[j].Title,
		  "url": cams[j].ImgURL
		});
	  }
	}

	return(result);
  }

  // +-------------+
  // | renderLinks |
  // +-------------+

  const renderLinks = () => {

	const elts = [];
	
	for (let i = 0; i < terminalInfo.length; ++i) {
	  
	  if (i === terminalIndex) {
		elts.push(<span
					className="px-3 py-1 bg-blue-500 text-white rounded-full text-xs font-medium"
					key={"f" + i}>{terminalInfo[i].name}</span>);
	  }
	  else {
		elts.push(<button
					className="px-3 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full text-xs font-medium transition-colors"
					key={"f" + i}
					onClick={() => setTerminalIndex(i)}>{terminalInfo[i].name}</button>);
	  }
	}
	
	return(<div className="mb-2 flex flex-wrap items-center">{ elts }</div>);
  }

  // +------------+
  // | Entrypoint |
  // +------------+

  if (!terminalInfo) return(<></>);

  const handleCardClick = () => {
    window.open(terminalInfo[terminalIndex].url, '_blank');
  };

  return (
    <div className="text-sm space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Ferries</h2>
      <div className="bg-white rounded-lg shadow-sm border p-4">
        { renderLinks() }
        
        <div className="flex items-center justify-between mb-4">
          <a 
            href={terminalInfo[terminalIndex].url}
            className="text-blue-600 hover:text-blue-800 hover:underline text-sm font-medium"
            target="_blank"
            rel="noopener noreferrer"
          >
            WSDOT Terminal Information
          </a>
          <button 
            className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-1 rounded transition-colors"
            onClick={cycleImage}
            title="Next camera view"
          >
            &#8680;
          </button>
        </div>
        
        <div 
          className="cursor-pointer rounded-lg overflow-hidden hover:shadow-md transition-shadow"
          onClick={cycleImage}
        >
          <img 
            src={terminalInfo[terminalIndex].cams[camIndex].url} 
            alt={terminalInfo[terminalIndex].cams[camIndex].name}
            className="w-full h-auto"
          />
        </div>
        
        <div className="mt-3 text-xs text-gray-600 text-center">
          {terminalInfo[terminalIndex].cams[camIndex].name}
        </div>
      </div>
    </div>
  );
}

