import React from "react";
import { Card, CardContent } from "./Cards.jsx";

import Ferries from "./Ferries.jsx";
import Weather from "./Weather.jsx";
import Tides from "./Tides.jsx";
import Water from "./Water.jsx";
import Links from "./Links.jsx";

const cards = [
  { id: "ferries", Component: Ferries },
  { id: "weather", Component: Weather },
  { id: "tides", Component: Tides },
  { id: "water", Component: Water },
  { id: "links", Component: Links },
];

export default function App() {
  return (
    <main className="min-h-screen bg-gray-100 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map(({ id, Component }) => (
        <Card key={id} className="rounded-2xl">
          <CardContent>
            <Component />
          </CardContent>
        </Card>
      ))}
    </main>
  );
}
