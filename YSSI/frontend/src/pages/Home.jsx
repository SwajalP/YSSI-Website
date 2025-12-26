import './Home.css'
import { Link } from 'react-router-dom';
import bg from '../assets/background.jpg';
import banner from '../assets/banner.jpg';
import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react'
import axios from 'axios'

const fallbackEvents = [
  {
    id: 'STEM-Basketball-1',
    title: 'Basketball Data Analytics Workshop',
    date: 'Friday',
    time: '9:00 AM – 12:30 PM',
    location: "YSSI Chicago Hub",
    description:
      'Help students learn to collect and analyze basketball performance data using modern technology.',
    spots: '8 mentor spots left',
    tags: ['Data Science', 'Basketball', 'STEM Education'],
  },
  {  
    id: 'VR-Sports-1',
    title: 'VR Soccer Training Simulation',
    date: 'Saturday',
    time: '2:00 PM – 5:00 PM',
    location: "YSSI VR Lab",
    description:
      'Guide students in creating virtual reality soccer training experiences and game simulations.',
    spots: '6 mentor spots left',
    tags: ['Virtual Reality', 'Soccer', 'Game Design'],
  },
  {
    id: 'AI-Sports-Medicine-1',
    title: 'AI in Sports Medicine Workshop',
    date: 'Sunday',
    time: '10:00 AM – 1:00 PM',
    location: "YSSI Health Sciences Lab",
    description:
      'Teach students how AI helps predict sports injuries and optimize athletic performance.',
    spots: '10 mentor spots left',
    tags: ['Artificial Intelligence', 'Sports Medicine', 'Health Tech'],
  },
]

const categories = [
  {
    title: 'STEM Sports Technology',
    description: 'Guide students in cutting-edge sports technology, data analytics, and performance optimization.',
  },
  {
    title: 'Athletic Performance Science',
    description: 'Mentor young athletes in biomechanics, sports medicine, and evidence-based training methods.',
  },
];


const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(/\/$/, '')
  
const highlights = [];

function Home() {
  const [events, setEvents] = useState(fallbackEvents)
  const [availabilityText, setAvailabilityText] = useState(""); // raw user input
  const [parsedAvailability, setParsedAvailability] = useState([]); // array of availability ranges
  const [modalShown, setModalShown] = useState(false);

  // Open/close modal
  const handleModalOpen = () => setModalShown(true);
  const handleModalClose = () => setModalShown(false);


  // Input change
  const handleAvailabilityChange = (e) => setAvailabilityText(e.target.value);

    console.log(`Fetching events from ${API_BASE_URL}/events`)
    axios
      .get(`${API_BASE_URL}/events`)
      .then((res) => {
        if (isMounted) {
          console.log('Events response:', res.data)
          setEvents(Array.isArray(res.data) ? res.data : fallbackEvents)
        }
      })
      .catch((err) => {
        console.error('Failed to load events', err)
        if (isMounted) {
          setEvents(fallbackEvents)
        }
      })
  // Convert hhmm string like "0900" or "1530" to float hours
  const toFloatHours = (hhmm) => {
    if (hhmm === "-1") return null;
    const str = hhmm.toString().padStart(4, "0"); // e.g. "900" → "0900"
    const hours = parseInt(str.slice(0, 2), 10);
    const mins = parseInt(str.slice(2), 10);
    return hours + mins / 60;
  };

  // Submit to backend
  const handleSubmitAvailability = async () => {
    try {
      const response = await fetch("http://localhost:8000/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: availabilityText }),
      });

      if (!response.ok) throw new Error("Failed to submit availability");

      const data = await response.json();
      console.log("Parsed availability from backend:", data);

      if (data.availability.length > 0) {
        const parsedList = data.availability
          .map(({ date, start, end }) => {
            const startFloat = toFloatHours(start);
            const endFloat = toFloatHours(end);
            if (startFloat !== null && endFloat !== null) {
              return { date: date.toLowerCase(), start: startFloat, end: endFloat };
            }
            return null;
          })
          .filter(Boolean);

        setParsedAvailability(parsedList);
      }

      setModalShown(false);
    } catch (err) {
      console.error(err);
      alert("Error submitting availability. Try again.");
    }
  };

  // --- Availability helpers ---
  const eventMatchesAvailability = (event, availabilityRanges) => {
    if (!availabilityRanges || availabilityRanges.length === 0) return true;

    const eventDay = event.date.toLowerCase();

    const parseEventTime = (timeStr) => {
      const [start, end] = timeStr.split('–').map(s => s.trim());
      const to24h = (t) => {
        let [hour, min] = t.replace(/AM|PM/i, '').split(':').map(Number);
        if (t.toUpperCase().includes('PM') && hour !== 12) hour += 12;
        if (t.toUpperCase().includes('AM') && hour === 12) hour = 0;
        return hour + (min || 0) / 60;
      };
      return [to24h(start), to24h(end)];
    };

    const [eventStart, eventEnd] = parseEventTime(event.time);

    // check if any availability range matches this event
    return availabilityRanges.some(
      (range) =>
        range.date === eventDay &&
        eventStart >= range.start &&
        eventEnd <= range.end
    );
  };

  // Sort with matching events first
  const sortedEvents = [...events].sort((a, b) => {
    const aMatch = eventMatchesAvailability(a, parsedAvailability);
    const bMatch = eventMatchesAvailability(b, parsedAvailability);
    return bMatch - aMatch;
  });

  return (
    <div>
      <Navbar />
      <div className="home" style={{ 
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "100vh"
        }}>

      <header className="home__hero">
        <div className="home__hero-copy">
          <span className="home__badge">STEM Sports Mentoring Opportunities</span>
          <h1>Fuel Futures Through Science, Sports, and Purpose</h1>
          <p>
            Join YSSI in transforming sports into a playground for big ideas where students level up with STEM.
          </p>
          <div className="home__hero-actions">
            <Link to="/events" className="home__cta home__cta--primary">
              Join YSSI Programs
            </Link>
          </div>
        </div>
        <aside className="home__highlights" aria-label="Impact highlights">
          {highlights.map((item) => (
            <div key={item.label} className="home__highlight-card">
              <span className="home__highlight-stat">{item.stat}</span>
              <span className="home__highlight-label">{item.label}</span>
            </div>
          ))}
        </aside>
      </header>

      {/* Modal */}
      {modalShown && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Enter your availability</h3>
            <input
              type="text"
              value={availabilityText}
              onChange={handleAvailabilityChange}
              placeholder="e.g., 9:00-15:00"
            />
            <div className="modal-buttons">
              <button
                className="home__cta home__cta--primary"
                onClick={handleSubmitAvailability}
              >
                Submit
              </button>
              <button
                className="home__cta home__cta--secondary"
                onClick={handleModalClose}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="home__events" aria-labelledby="events-title">
        <div className="home__section-heading">
          <h2 id="events-title">YSSI Programs</h2>
          <button
            type="button"
            className="home__cta home__cta--primary"
            onClick={handleModalOpen}
          >
            Share Your Availability
          </button>
        </div>

        <div className="home__events-grid">
          {sortedEvents.map((event) => {
            const isMatching = eventMatchesAvailability(event, parsedAvailability);
            return (
              <article
                key={event.id}
                className={`home__event-card ${!isMatching ? "home__event-card--disabled" : ""}`}
              >
                <header className="home__event-header">
                  <div>
                    <p className="home__event-date">{event.date}</p>
                    <h3>{event.title}</h3>
                  </div>
                  <span className="home__event-spots">{event.spots}</span>
                </header>
                <p className="home__event-description">{event.description}</p>
                <div className="home__event-meta">
                  <span>{event.time}</span>
                  <span>{event.location}</span>
                </div>
                <div className="home__event-tags" aria-label="Event tags">
                  {event.tags.map((tag) => (
                    <span key={tag} className="home__tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="home__event-button"
                  disabled={!isMatching}
                >
                  {isMatching ? "Join this event" : "Unavailable"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="home__categories" aria-labelledby="categories-title">
        <h2 id="categories-title">Explore YSSI Program Areas</h2>
        <div className="home__categories-grid">
          {categories.map((category) => (
            <article key={category.title} className="home__category-card">
              <h3>{category.title}</h3>
              <p>{category.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home__cta-banner" aria-labelledby="cta-banner-title">
        <div className="home__cta-wrapper">
          <h2 id="cta-banner-title">Have a STEM Sports Program Idea?</h2>
          <p>
            Share your innovative ideas for combining sports with science and technology education.
          </p>
          <button type="button" className="home__cta home__cta--inverted">
            Submit Program Idea
          </button>
        </div>
      </section>
      </div>
    </div>
  );
}

export default Home
