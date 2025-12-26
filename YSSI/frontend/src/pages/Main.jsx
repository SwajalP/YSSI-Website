import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Main() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("token=")) {
      const params = new URLSearchParams(hash.replace(/^#/, ""));
      const tokenFromUrl = params.get("token");
      if (tokenFromUrl) {
        localStorage.setItem("token", tokenFromUrl);
        setToken(tokenFromUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
        

        setTimeout(() => {
          navigate('/browse');
        }, 1500);
      }
    }

    const existingToken = localStorage.getItem("token");
    if (existingToken) {
      setToken(existingToken);
      
      try {
        const payload = JSON.parse(atob(existingToken.split('.')[1]));
        const now = Math.floor(Date.now() / 1000);
        

        if (payload.exp > now) {
          setUser({
            email: payload.sub,
            name: payload.name,
            picture: payload.picture
          });
          

          setTimeout(() => {
            navigate('/browse');
          }, 1000);
        } else {

          localStorage.removeItem("token");
        }
      } catch (error) {
        console.error('Error decoding token:', error);
        localStorage.removeItem("token");
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    window.location.href = "/";
  };

  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial, sans-serif',
      maxWidth: '600px',
      margin: '0 auto',
      textAlign: 'center'
    }}>
      <h1>Authentication Successful!</h1>
      
      {user ? (
        <div style={{ 
          backgroundColor: '#d4edda', 
          padding: '20px', 
          borderRadius: '10px',
          marginTop: '20px'
        }}>
          <h2>Welcome, {user.name}!</h2>
          {user.picture && (
            <img 
              src={user.picture} 
              alt="Profile" 
              style={{ 
                width: '80px', 
                height: '80px', 
                borderRadius: '50%',
                margin: '10px 0'
              }} 
            />
          )}
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Status:</strong> Successfully logged in with Google OAuth</p>
          
          <div style={{ marginTop: '20px' }}>
            <div style={{
              backgroundColor: '#007bff',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '5px',
              display: 'inline-block',
              fontSize: '16px'
            }}>
              Redirecting to Browse Events...
            </div>
          </div>
        </div>
      ) : token ? (
        <div style={{ 
          backgroundColor: '#fff3cd', 
          padding: '20px', 
          borderRadius: '10px',
          marginTop: '20px'
        }}>
          <p>Processing authentication...</p>
          <p>Redirecting to Browse Events page...</p>
        </div>
      ) : (
        <div style={{ 
          backgroundColor: '#f8d7da', 
          padding: '20px', 
          borderRadius: '10px',
          marginTop: '20px'
        }}>
          <p>No authentication token found.</p>
          <a href="/" style={{ color: '#007bff', textDecoration: 'none' }}>
            Go back to home
          </a>
        </div>
      )}

      <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
        <p>This is a simple callback page to test Google OAuth authentication.</p>
        <p>If you can see your user information above, the authentication is working correctly!</p>
      </div>
    </div>
  );
}

export default Main;