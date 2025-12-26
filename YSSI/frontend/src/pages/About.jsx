import React from 'react';
import { MDBContainer, MDBCard, MDBCardBody, MDBIcon, MDBRow, MDBCol } from 'mdb-react-ui-kit';
import Navbar from '../components/Navbar';
import './About.css';

const About = () => {
  return (
    <div>
      <Navbar />
      
      <div className="about-hero">
        <MDBContainer>
          <div className="hero-content">
            <h1 className="hero-title">About YSSI</h1>
            <p className="hero-subtitle">
              Fueling Futures Through Science, Sports, and Purpose - Connecting volunteers with youth sports and STEM education opportunities
            </p>
          </div>
        </MDBContainer>
      </div>

      <MDBContainer className="about-container">
        <section className="mission-section">
          <MDBRow className="align-items-center">
            <MDBCol md="6">
              <div className="mission-content">
                <h2 className="section-title">Our Mission</h2>
                <p className="mission-text">
                  Youth Sports Science Institute (YSSI) harnesses the power of play-based learning to bridge the gap 
                  between sports and STEM education. At YSSI, we turn sports into a playground for big ideas, where 
                  students experiment, explore, and level up with the power of STEM through data analytics, VR, AR, and 
                  cutting-edge technology.
                </p>
                <p className="mission-text">
                  Our volunteer platform connects passionate mentors, coaches, and STEM professionals with youth programs 
                  that transform sports experiences through science and technology. Join us in empowering the next generation 
                  to see the science in sports and the sports in science.
                </p>
              </div>
            </MDBCol>
            <MDBCol md="6">
              <div className="mission-image">
                <MDBIcon fas icon="hands-helping" className="mission-icon" />
              </div>
            </MDBCol>
          </MDBRow>
        </section>

        <section className="values-section">
          <h2 className="section-title text-center">Our Core Values</h2>
          <MDBRow>
            <MDBCol md="4" className="mb-4">
              <MDBCard className="value-card">
                <MDBCardBody className="text-center">
                  <MDBIcon fas icon="microscope" className="value-icon" />
                  <h4>Science</h4>
                  <p>We integrate STEM education into sports, using data analytics, VR, and technology to enhance learning.</p>
                </MDBCardBody>
              </MDBCard>
            </MDBCol>
            
            <MDBCol md="4" className="mb-4">
              <MDBCard className="value-card">
                <MDBCardBody className="text-center">
                  <MDBIcon fas icon="basketball-ball" className="value-icon" />
                  <h4>Sports</h4>
                  <p>We use the power of play-based learning to make STEM education engaging and accessible for all students.</p>
                </MDBCardBody>
              </MDBCard>
            </MDBCol>
            
            <MDBCol md="4" className="mb-4">
              <MDBCard className="value-card">
                <MDBCardBody className="text-center">
                  <MDBIcon fas icon="graduation-cap" className="value-icon" />
                  <h4>Purpose</h4>
                  <p>We empower students to see their potential in STEM careers while building confidence through sports and technology.</p>
                </MDBCardBody>
              </MDBCard>
            </MDBCol>
          </MDBRow>
        </section>

        <section className="impact-section">
          <MDBCard className="impact-card">
            <MDBCardBody>
              <MDBRow className="text-center">
                <MDBCol md="3" className="mb-4">
                  <div className="impact-stat">
                    <MDBIcon fas icon="calendar-check" className="impact-icon" />
                    <h3>200+</h3>
                    <p>STEM Sports Programs</p>
                  </div>
                </MDBCol>
                
                <MDBCol md="3" className="mb-4">
                  <div className="impact-stat">
                    <MDBIcon fas icon="user-graduate" className="impact-icon" />
                    <h3>1,500+</h3>
                    <p>Students Impacted</p>
                  </div>
                </MDBCol>
                
                <MDBCol md="3" className="mb-4">
                  <div className="impact-stat">
                    <MDBIcon fas icon="clock" className="impact-icon" />
                    <h3>8,000+</h3>
                    <p>Volunteer Hours</p>
                  </div>
                </MDBCol>
                
                <MDBCol md="3" className="mb-4">
                  <div className="impact-stat">
                    <MDBIcon fas icon="handshake" className="impact-icon" />
                    <h3>15+</h3>
                    <p>Community Partners</p>
                  </div>
                </MDBCol>
              </MDBRow>
            </MDBCardBody>
          </MDBCard>
        </section>

        <section className="features-section">
          <h2 className="section-title text-center">What We Offer</h2>
          <MDBRow>
            <MDBCol md="6" className="mb-4">
              <div className="feature-item">
                <MDBIcon fas icon="search" className="feature-icon" />
                <div className="feature-content">
                  <h4>STEM Sports Programs</h4>
                  <p>Discover youth programs that combine sports with data analytics, VR/AR technology, and hands-on STEM learning experiences.</p>
                </div>
              </div>
            </MDBCol>
            
            <MDBCol md="6" className="mb-4">
              <div className="feature-item">
                <MDBIcon fas icon="chart-line" className="feature-icon" />
                <div className="feature-content">
                  <h4>Data & Analytics</h4>
                  <p>Help students learn to collect, analyze, and visualize sports data while building interactive dashboards and predictive models.</p>
                </div>
              </div>
            </MDBCol>
            
            <MDBCol md="6" className="mb-4">
              <div className="feature-item">
                <MDBIcon fas icon="vr-cardboard" className="feature-icon" />
                <div className="feature-content">
                  <h4>VR & AR Technology</h4>
                  <p>Mentor students using virtual and augmented reality tools to simulate games, create training activities, and enhance fan experiences.</p>
                </div>
              </div>
            </MDBCol>
            
            <MDBCol md="6" className="mb-4">
              <div className="feature-item">
                <MDBIcon fas icon="brain" className="feature-icon" />
                <div className="feature-content">
                  <h4>AI & Machine Learning</h4>
                  <p>Guide students in exploring how AI enhances athletic performance through injury prediction, strategy optimization, and virtual coaching.</p>
                </div>
              </div>
            </MDBCol>
          </MDBRow>
        </section>

        <section className="cta-section">
          <MDBCard className="cta-card">
            <MDBCardBody className="text-center">
              <h2>Ready to Fuel Futures?</h2>
              <p className="cta-text">
                Join YSSI's community of mentors, coaches, and STEM professionals. Help us transform 
                sports into a playground for big ideas and empower students to level up with science and technology.
              </p>
              <div className="cta-buttons">
                <a href="/browse" className="cta-button primary">
                  <MDBIcon fas icon="search" className="me-2" />
                  Browse Events
                </a>
                <a href="/events" className="cta-button secondary">
                  <MDBIcon fas icon="calendar" className="me-2" />
                  My Events
                </a>
              </div>
            </MDBCardBody>
          </MDBCard>
        </section>
      </MDBContainer>

      <footer className="about-footer">
        <MDBContainer>
          <div className="footer-content">
            <div className="footer-section">
              <h5>Contact Us</h5>
              <p>
                <MDBIcon fas icon="envelope" className="me-2" />
                info@yssichi.org
              </p>
              <p>
                <MDBIcon fas icon="phone" className="me-2" />
                (312) 555-YSSI
              </p>
            </div>
            
            <div className="footer-section">
              <h5>Follow Us</h5>
              <div className="social-icons">
                <MDBIcon fab icon="instagram" className="social-icon" />
                <MDBIcon fab icon="twitter" className="social-icon" />
                <MDBIcon fab icon="linkedin" className="social-icon" />
                <MDBIcon fab icon="facebook" className="social-icon" />
              </div>
            </div>
            
            <div className="footer-section">
              <h5>Quick Links</h5>
              <ul className="footer-links">
                <li><a href="/browse">Browse Events</a></li>
                <li><a href="/leaderboard">Leaderboard</a></li>
                <li><a href="/scheduler">Schedule</a></li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; 2025 Youth Sports Science Institute. Fueling Futures Through Science, Sports, and Purpose.</p>
          </div>
        </MDBContainer>
      </footer>
    </div>
  );
};

export default About;