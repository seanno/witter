//
// LATESTCARD.JSX
// 

export default function LatestCard() {

  const IMAGE_URL = "https://shutdownpublic.blob.core.windows.net/tides/latest.jpg";

  const handleImageClick = () => {
    window.open(IMAGE_URL, '_blank');
  };

  return (
    <div className="text-sm space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Latest</h2>
      <div 
        className="cursor-pointer rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-white shadow-sm"
        onClick={handleImageClick}
      >
        <img 
          src={IMAGE_URL}
          alt="Latest Chart"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
}