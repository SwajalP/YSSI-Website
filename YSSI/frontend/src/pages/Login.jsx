import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  MDBBtn,
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBInput
} from 'mdb-react-ui-kit';
import Navbar from '../components/Navbar';

const styles = `
.gradient-custom-2 {
  /* fallback for old browsers */
  background: #fccb90;

  /* Chrome 10-25, Safari 5.1-6 */
  background: -webkit-linear-gradient(45deg, #FF6B35, #F7931E, #4CAF50, #2196F3, #1565C0);

  /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */
  background: linear-gradient(45deg, #FF6B35, #F7931E, #4CAF50, #2196F3, #1565C0);
}

.login-container {
  margin: 0;
  padding: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.login-row {
  margin: 0;
  height: 100vh;
}

.login-col {
  padding: 0;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-container {
  width: 100%;
  max-width: 400px;
  padding: 2rem;
}

@media (min-width: 768px) {
  .gradient-form {
    height: 100vh !important;
  }
}
@media (min-width: 769px) {
  .gradient-custom-2 {
    border-top-right-radius: .3rem;
    border-bottom-right-radius: .3rem;
  }
}
`;

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/main";

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:8000/auth/google';
  };

  React.useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  React.useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("token=")) {
      const params = new URLSearchParams(hash.replace(/^#/, ""));
      const token = params.get("token");
      if (token) {
        localStorage.setItem("access_token", token);
        navigate(from, { replace: true });
      }
    }
  }, [navigate, from]);

  return (
    <div>
      <Navbar />
      <MDBContainer fluid className="login-container gradient-form">
      <MDBRow className="login-row">
        <MDBCol col="6" className="login-col">
          <div className="login-form-container">
            <div className="text-center mb-4">
              <img
                src="/logo.jpg"
                style={{ width: '185px' }}
                alt="logo"
              />
              <h4 className="mt-3 mb-4">Youth Sports Science Institute</h4>
            </div>

            <p className="mb-4">Please login to your account</p>
            <MDBInput wrapperClass="mb-4" label="Email address" id="form1" type="email" />
            <MDBInput wrapperClass="mb-4" label="Password" id="form2" type="password" />

            <div className="text-center pt-1 mb-4">
              <MDBBtn className="mb-3 w-100 gradient-custom-2">Sign in</MDBBtn>
              <MDBBtn className="mb-3 w-100" color="danger" onClick={handleGoogleLogin}>
                Sign in with Google
              </MDBBtn>
              <a className="text-muted" href="#">Forgot password?</a>
            </div>

            <div className="d-flex flex-row align-items-center justify-content-center">
              <p className="mb-0">Don't have an account?</p>
              <MDBBtn outline className="mx-2" color="danger">
                Register
              </MDBBtn>
            </div>

            <div className="text-center mt-3">
              <a href="/" className="text-muted">← Back to Home</a>
            </div>
          </div>
        </MDBCol>

        <MDBCol col="6" className="login-col">
          <div className="d-flex flex-column justify-content-center gradient-custom-2 h-100 w-100">
            <div className="text-white px-4 py-5">
              <h4 className="mb-4">Fueling Futures Through Science, Sports, and Purpose</h4>
              <p className="mb-0">
                Youth Sports Science Institute (YSSI) harnesses the power of play-based learning
                to bridge the gap between sports and STEM education. At YSSI, we turn sports into 
                a playground for big ideas, where students experiment, explore, and level up with 
                the power of STEM through data analytics, VR, AR, and cutting-edge technology.
              </p>
            </div>
          </div>
        </MDBCol>
      </MDBRow>
    </MDBContainer>
    </div>
  );
}

export default Login;
