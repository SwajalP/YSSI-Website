import React, { useState, useEffect } from 'react';
import { MDBContainer, MDBCard, MDBCardBody, MDBCardHeader, MDBTable, MDBTableHead, MDBTableBody, MDBSpinner, MDBBadge, MDBIcon } from 'mdb-react-ui-kit';
import Navbar from '../components/Navbar';
import './Leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/users/leaderboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data);
      } else {
        setError('Failed to fetch leaderboard data');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <MDBIcon fas icon="trophy" className="trophy-gold" />;
      case 2:
        return <MDBIcon fas icon="medal" className="medal-silver" />;
      case 3:
        return <MDBIcon fas icon="award" className="award-bronze" />;
      default:
        return <span className="rank-number">#{rank}</span>;
    }
  };

  const getRankClass = (rank) => {
    switch (rank) {
      case 1:
        return 'rank-first';
      case 2:
        return 'rank-second';
      case 3:
        return 'rank-third';
      default:
        return 'rank-other';
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <MDBContainer className="leaderboard-container">
          <div className="loading-spinner">
            <MDBSpinner grow className="me-2" color="primary" />
            <span>Loading leaderboard...</span>
          </div>
        </MDBContainer>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <MDBContainer className="leaderboard-container">
          <MDBCard className="error-card">
            <MDBCardBody>
              <MDBIcon fas icon="exclamation-triangle" className="error-icon" />
              <h4>Error</h4>
              <p>{error}</p>
            </MDBCardBody>
          </MDBCard>
        </MDBContainer>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="leaderboard-hero">
        <MDBContainer>
          <div className="hero-content">
            <h1 className="hero-title">
              <MDBIcon fas icon="trophy" className="me-3" />
              YSSI Volunteer Champions
            </h1>
            <p className="hero-subtitle">
              Celebrating our dedicated mentors and coaches who are fueling futures through science, sports, and purpose
            </p>
          </div>
        </MDBContainer>
      </div>

      <MDBContainer className="leaderboard-container">
        <MDBCard className="leaderboard-card">
          <MDBCardHeader className="leaderboard-header">
            <h3 className="mb-0">
              <MDBIcon fas icon="medal" className="me-2" />
              Top YSSI Mentors
            </h3>
            <MDBBadge color="primary" pill>
              {leaderboard.length} Active Mentors
            </MDBBadge>
          </MDBCardHeader>
          
          <MDBCardBody className="p-0">
            {leaderboard.length === 0 ? (
              <div className="empty-state">
                <MDBIcon fas icon="users-slash" className="empty-icon" />
                <h4>No mentors yet</h4>
                <p>Be the first to join YSSI programs and start fueling futures!</p>
              </div>
            ) : (
              <MDBTable responsive hover className="mb-0">
                <MDBTableHead className="table-header">
                  <tr>
                    <th scope="col" className="rank-column">Rank</th>
                    <th scope="col">YSSI Mentor</th>
                    <th scope="col" className="text-center">Programs Joined</th>
                    <th scope="col" className="text-center">Impact Score</th>
                  </tr>
                </MDBTableHead>
                <MDBTableBody>
                  {leaderboard.map((user, index) => {
                    const rank = index + 1;
                    return (
                      <tr key={user._id} className={`leaderboard-row ${getRankClass(rank)}`}>
                        <td className="rank-cell">
                          <div className="rank-container">
                            {getRankIcon(rank)}
                          </div>
                        </td>
                        
                        <td className="user-cell">
                          <div className="user-info">
                            <div className="user-avatar">
                              {user.picture ? (
                                <img 
                                  src={user.picture} 
                                  alt={user.name}
                                  className="avatar-image"
                                />
                              ) : (
                                <div className="avatar-placeholder">
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="user-details">
                              <div className="user-name">{user.name}</div>
                              <div className="user-email">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="text-center events-cell">
                          <MDBBadge 
                            color={user.events_count >= 5 ? 'success' : user.events_count >= 3 ? 'warning' : 'info'} 
                            pill
                            className="events-badge"
                          >
                            {user.events_count}
                          </MDBBadge>
                        </td>
                        
                        <td className="text-center impact-cell">
                          <div className="impact-score">
                            <span className="score-value">{user.events_count * 10}</span>
                            <span className="score-label">pts</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </MDBTableBody>
              </MDBTable>
            )}
          </MDBCardBody>
        </MDBCard>

        <div className="leaderboard-stats">
          <div className="stats-grid">
            <div className="stat-card">
              <MDBIcon fas icon="calendar-check" className="stat-icon" />
              <div className="stat-content">
                <h4>{leaderboard.reduce((sum, user) => sum + user.events_count, 0)}</h4>
                <p>Programs Joined</p>
              </div>
            </div>
            
            <div className="stat-card">
              <MDBIcon fas icon="user-graduate" className="stat-icon" />
              <div className="stat-content">
                <h4>{leaderboard.length}</h4>
                <p>Active Mentors</p>
              </div>
            </div>
            
            <div className="stat-card">
              <MDBIcon fas icon="heart" className="stat-icon" />
              <div className="stat-content">
                <h4>{leaderboard.reduce((sum, user) => sum + user.events_count * 10, 0)}</h4>
                <p>Total Impact Points</p>
              </div>
            </div>
          </div>
        </div>
      </MDBContainer>
    </div>
  );
};

export default Leaderboard;