import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getUserFromToken, isTokenValid } from './auth';


export const useEvents = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [registering, setRegistering] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    if (isTokenValid()) {
      const currentUser = getUserFromToken();
      setUser(currentUser);
    }
  }, []);


  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:8000/api/events", {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setEvents(res.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch events", err);
      setError("Failed to fetch events");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch registered events for current user
  const fetchRegisteredEvents = useCallback(async () => {
    if (!user) return;
    
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get('http://localhost:8000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const found = res.data.find(u => u.email === user.email);
      if (found && found.registered_events) {
        setRegisteredEvents(found.registered_events);
      }
    } catch (error) {
      console.error("Failed to fetch registered events", error);
    }
  }, [user]);

  // Handle registration/unregistration with real-time spot updates
  const handleRegister = useCallback(async (eventId) => {
    if (!user) return;
    
    const isCurrentlyRegistered = registeredEvents.includes(eventId);
    setRegistering(prev => ({ ...prev, [eventId]: true }));
    
    try {
      const token = localStorage.getItem("token");
      const usersRes = await axios.get('http://localhost:8000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const found = usersRes.data.find(u => u.email === user.email);
      if (!found) throw new Error('User not found');
      const userId = found.id;
      
      if (isCurrentlyRegistered) {
        // Unregister from event
        await axios.delete(`http://localhost:8000/api/users/${userId}/register_event/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRegisteredEvents(prev => prev.filter(id => id !== eventId));
        // Update the event spots count immediately (increment by 1)
        setEvents(prev => prev.map(event => 
          event.id === eventId 
            ? { ...event, spots: event.spots + 1 }
            : event
        ));
        return { success: true, message: 'Successfully unregistered from event!' };
      } else {
        // Check if event has available spots before registering
        const currentEvent = events.find(e => e.id === eventId);
        if (currentEvent && currentEvent.spots <= 0) {
          throw new Error('Event is full - no available spots');
        }
        
        // Register for event
        await axios.post(`http://localhost:8000/api/users/${userId}/register_event/${eventId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRegisteredEvents(prev => [...prev, eventId]);
        // Update the event spots count immediately (decrement by 1)
        setEvents(prev => prev.map(event => 
          event.id === eventId 
            ? { ...event, spots: event.spots - 1 }
            : event
        ));
        return { success: true, message: 'Successfully registered for event!' };
      }
    } catch (err) {
      console.error('Registration error:', err);
      const action = isCurrentlyRegistered ? 'unregister from' : 'register for';
      return { 
        success: false, 
        message: err.response?.data?.detail || `Could not ${action} event.`
      };
    } finally {
      setRegistering(prev => ({ ...prev, [eventId]: false }));
    }
  }, [user, registeredEvents, events]);

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    setRegisteredEvents([]);
    window.location.href = '/';
  }, []);

  // Fetch data on mount and when user changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    fetchRegisteredEvents();
  }, [fetchRegisteredEvents]);

  return {
    user,
    events,
    registeredEvents,
    registering,
    loading,
    error,
    handleRegister,
    logout,
    refetchEvents: fetchEvents,
    refetchRegisteredEvents: fetchRegisteredEvents
  };
};