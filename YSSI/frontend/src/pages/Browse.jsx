import React, { useEffect, useState } from 'react';
import {
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBBtn,
  MDBInputGroup,
  MDBInput
} from 'mdb-react-ui-kit';
import EventCard from '../components/EventCard';
import Navbar from '../components/Navbar';
import { useEvents } from '../utils/useEvents';

function Browse() {
  const {
    user,
    events,
    registeredEvents,
    registering,
    loading,
    error,
    handleRegister,
    logout
  } = useEvents();
  
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [semanticResults, setSemanticResults] = useState([]);
  const [isSemanticSearch, setIsSemanticSearch] = useState(false);

  // Semantic search function
  const performSemanticSearch = async (query) => {
    if (!query.trim()) {
      setSemanticResults([]);
      setIsSemanticSearch(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/api/events/search/semantic?query=${encodeURIComponent(query)}&limit=10`);
      if (response.ok) {
        const results = await response.json();
        setSemanticResults(results);
        setIsSemanticSearch(true);
      } else {
        console.error('Semantic search failed');
        setIsSemanticSearch(false);
      }
    } catch (error) {
      console.error('Error performing semantic search:', error);
      setIsSemanticSearch(false);
    }
  };

  // Regular text search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredEvents(events);
      setSemanticResults([]);
      setIsSemanticSearch(false);
      return;
    }

    // Try semantic search first
    performSemanticSearch(searchTerm);

    // Also do regular text search as fallback
    const filtered = events.filter(event =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.tags && event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
    );
    setFilteredEvents(filtered);
  }, [searchTerm, events]);

  const handleRegisterWithAlert = async (eventId) => {
    const confirmed = window.confirm('Are you sure you want to register for this program?');
    if (!confirmed) {
      return;
    }

    const result = await handleRegister(eventId);
    if (result && result.message) {
      alert(result.message);
    }
  };

  if (!user) {
    return (
      <div>
        <Navbar />
        <MDBContainer className="mt-5">
          <MDBRow className="justify-content-center">
            <MDBCol md="6">
              <div className="text-center">
                <h3>Please log in to browse YSSI programs</h3>
                <MDBBtn color="primary" href="/login">Go to Login</MDBBtn>
              </div>
            </MDBCol>
          </MDBRow>
        </MDBContainer>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <MDBContainer className="mt-4">
      <MDBRow className="mb-4">
        <MDBCol>
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              {user.picture && (
                <img
                  src={user.picture}
                  alt="Profile"
                  className="rounded-circle me-3"
                  style={{width: '50px', height: '50px'}}
                />
              )}
              <div>
                <h4 className="mb-0">Welcome, {user.name}!</h4>
                <p className="text-muted mb-0">{user.email}</p>
              </div>
            </div>
            <MDBBtn color="danger" onClick={logout}>Logout</MDBBtn>
          </div>
        </MDBCol>
      </MDBRow>

      <MDBRow className="mb-4">
        <MDBCol>
          <h2>Browse YSSI Programs</h2>  
          <p className="lead">Discover STEM sports mentoring opportunities that inspire the next generation!</p>
        </MDBCol>
      </MDBRow>

      <MDBRow className="mb-4">
        <MDBCol>
          <MDBInputGroup>
            <MDBInput
              label="🧠 Smart Search programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Try: 'STEM', 'basketball analytics', 'youth mentoring', 'technology'..."
            />
          </MDBInputGroup>
          <small className="text-muted mt-2">
            ✨ Powered by AI semantic search - finds programs by meaning, not just keywords!
          </small>
        </MDBCol>
      </MDBRow>

      {/* Search Results Info */}
      {searchTerm && (
        <MDBRow className="mb-3">
          <MDBCol>
            {isSemanticSearch && semanticResults.length > 0 ? (
              <div className="alert alert-info">
                <strong>🧠 Smart Search Results:</strong> Found {semanticResults.length} programs using AI semantic matching for "{searchTerm}"
                <br />
                <small>Matching concepts: {semanticResults.map(r => r.matching_tags.join(', ')).join(' • ')}</small>
              </div>
            ) : filteredEvents.length > 0 ? (
              <div className="alert alert-secondary">
                <strong>📝 Text Search Results:</strong> Found {filteredEvents.length} programs matching "{searchTerm}"
              </div>
            ) : (
              <div className="alert alert-warning">
                <strong>🔍 No Results:</strong> No programs found for "{searchTerm}". Try different keywords like "STEM", "sports", "technology", or "mentoring".
              </div>
            )}
          </MDBCol>
        </MDBRow>
      )}

      <MDBRow>
        {loading ? (
          <MDBCol className="text-center">
            <p>Loading YSSI programs...</p>
          </MDBCol>
        ) : error ? (
          <MDBCol className="text-center">
            <p className="text-danger">{error}</p>
          </MDBCol>
        ) : (() => {
          // Determine which events to show
          const eventsToShow = isSemanticSearch && semanticResults.length > 0 
            ? semanticResults.map(r => r.event)
            : filteredEvents;

          return eventsToShow.length === 0 ? (
            <MDBCol className="text-center">
              <p>No YSSI programs found matching your search criteria.</p>
            </MDBCol>
          ) : (
            eventsToShow.map(event => (
              <MDBCol md="4" className="mb-4" key={event.id}>
                <EventCard
                  title={event.title}
                  description={event.description}
                  date={new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  spots={event.spots}
                  registered={registeredEvents.includes(event.id)}
                  registering={registering[event.id]}
                  onRegister={() => handleRegisterWithAlert(event.id)}
                />
              </MDBCol>
            ))
          );
        })()}
      </MDBRow>
    </MDBContainer>
    </div>
  );
}

export default Browse;
