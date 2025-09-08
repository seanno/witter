import React from "react";
import { Card, CardContent } from "./Cards.jsx";

import Ferries from "./Ferries.jsx";
import Weather from "./Weather.jsx";
import Tides from "./Tides.jsx";
import Water from "./Water.jsx";
import Links from "./Links.jsx";
import LatestCard from "./LatestCard.jsx";

const cards = [
  { id: "weather", Component: Weather },
  { id: "tides", Component: Tides },
  { id: "links", Component: Links },
  { id: "ferries", Component: Ferries },
  { id: "water", Component: Water },
  { id: "latest", Component: LatestCard },
];

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="text-center py-4">
        <h1 className="text-2xl font-light text-gray-700">Witter Beach Community</h1>
      </header>
      <main className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ id, Component }) => (
          <Card key={id} className="rounded-2xl">
            <CardContent>
              <Component />
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}
