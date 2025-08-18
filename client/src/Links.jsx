import { useState, useEffect } from 'react';

export default function Links() {
  
  const [linksData, setLinksData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLinksData();
  }, []);

  const fetchLinksData = async () => {
    try {
      setLoading(true);
	  const response = await fetch(window.serverBase + "proxy?tag=l");
      
      if (!response.ok) {
        throw new Error('Failed to fetch links data');
      }
      
      const data = await response.json();
      setLinksData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Links</h2>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-gray-500">Loading links...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Links</h2>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-red-500">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!linksData) {
    return (
      <div className="text-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Links</h2>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-gray-500">No links available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-sm space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Links</h2>
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="space-y-4">
          {Object.entries(linksData).map(([sectionName, links]) => (
            <div key={sectionName} className="space-y-2">
              <h3 className="text-md font-medium text-gray-700 border-b border-gray-200 pb-1">
                {sectionName}
              </h3>
              <div className="space-y-1 pl-2">
                {Object.entries(links).map(([linkText, linkUrl]) => (
                  <div key={linkText}>
                    <a
                      href={linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
                    >
                      {linkText}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
