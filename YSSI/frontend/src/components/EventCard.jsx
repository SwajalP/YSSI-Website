import React from 'react';
import { MDBCard, MDBCardBody, MDBCardTitle, MDBCardText, MDBBtn } from 'mdb-react-ui-kit';

const EventCard = ({ title, description, date, spots, registered, onRegister, registering }) => (
  <MDBCard>
    <MDBCardBody>
      <MDBCardTitle>{title}</MDBCardTitle>
      <MDBCardText>{description}</MDBCardText>
      <small className="text-muted">Date: {date}</small>
      <br />
      <small className="text-muted">Available spots: {spots}</small>
      <br />
      <MDBBtn
        color={registered ? 'warning' : (spots > 0 ? 'primary' : 'secondary')}
        className="mt-2"
        disabled={registering || (!registered && spots <= 0)}
        onClick={onRegister}
      >
        {registered ? (registering ? 'Unregistering...' : 'Unregister') : 
         spots <= 0 ? 'Event Full' : 
         (registering ? 'Registering...' : 'Register')}
      </MDBBtn>
    </MDBCardBody>
  </MDBCard>
);

export default EventCard;