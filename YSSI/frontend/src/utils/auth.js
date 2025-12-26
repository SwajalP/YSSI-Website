export const getUserFromToken = () => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    return null;
  }

  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const payload = JSON.parse(jsonPayload);
    
    return {
      email: payload.sub,
      name: payload.name,
      picture: payload.picture,
      exp: payload.exp
    };
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

export const isTokenValid = () => {
  const user = getUserFromToken();
  if (!user) return false;
  
  const now = Math.floor(Date.now() / 1000);
  return user.exp > now;
};

export const fetchUserFromAPI = async () => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    return null;
  }

  try {
    const response = await fetch('http://localhost:8000/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      return await response.json();
    } else {
      localStorage.removeItem("token");
      return null;
    }
  } catch (error) {
    console.error('Error fetching user from API:', error);
    return null;
  }
};

export const useCurrentUser = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadUser = async () => {
      const tokenUser = getUserFromToken();
      if (tokenUser && isTokenValid()) {
        setUser(tokenUser);
        
        const apiUser = await fetchUserFromAPI();
        if (apiUser) {
          setUser(apiUser);
        }
      } else {
        localStorage.removeItem("token");
        window.location.href = "/";
      }
      setLoading(false);
    };
    
    loadUser();
  }, []);
  
  return { user, loading };
};