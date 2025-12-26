import React from 'react';
import {
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBBtn
} from 'mdb-react-ui-kit';
import EventCard from '../components/EventCard';
import Navbar from '../components/Navbar';
import { useEvents } from '../utils/useEvents';

function Events() {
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

  const handleRegisterWithAlert = async (eventId) => {
    const result = await handleRegister(eventId);
    if (result) {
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
                <h3>Please log in to view YSSI programs</h3>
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
      {/* User Info Header */}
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

      {/* Page Title */}
      <MDBRow className="mb-4">
        <MDBCol>
          <h2>YSSI Programs</h2>
          <p className="lead">Join our cutting-edge STEM sports programs and inspire the next generation!</p>
        </MDBCol>
      </MDBRow>

      {/* Events Grid */}
      <MDBRow>
        {loading ? (
          <MDBCol className="text-center">
            <p>Loading YSSI programs...</p>
          </MDBCol>
        ) : error ? (
          <MDBCol className="text-center">
            <p className="text-danger">{error}</p>
          </MDBCol>
        ) : events.length === 0 ? (
          <MDBCol className="text-center">
            <p>No YSSI programs available at the moment.</p>
          </MDBCol>
        ) : (
          events.map(event => (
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
        )}
      </MDBRow>
    </MDBContainer>
    </div>
  );
}

export default Events;