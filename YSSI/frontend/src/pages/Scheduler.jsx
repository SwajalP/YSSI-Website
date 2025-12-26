import React, { useState, useEffect } from "react";
import { DayPilot, DayPilotScheduler } from "@daypilot/daypilot-lite-react";
import Navbar from '../components/Navbar';

const resources = [
  { name: "Room A", id: "A" },
  { name: "Room B", id: "B" },
  { name: "Room C", id: "C" }
];

export default function Scheduler() {
  const [events, setEvents] = useState([
    {
      id: 1,
      text: "Event 1",
      start: DayPilot.Date.today().addHours(10),
      end: DayPilot.Date.today().addHours(12),
      resource: "A"
    },
    {
      id: 2,
      text: "Event 2",
      start: DayPilot.Date.today().addDays(1).addHours(9),
      end: DayPilot.Date.today().addDays(1).addHours(11),
      resource: "B"
    }
  ]);


  useEffect(() => {

  }, []);

  return (
    <div>
      <Navbar />
      <div style={{ height: "600px", marginTop: "80px" }}>
      <DayPilotScheduler
        startDate={DayPilot.Date.today()}
        days={7}
        scale={"Day"}
        timeHeaders={[{ groupBy: "Day", format: "dddd MMM d, yyyy" }]}
        resources={resources}
        events={events}
        heightSpec="Full"
      />
      </div>
    </div>
  );
}