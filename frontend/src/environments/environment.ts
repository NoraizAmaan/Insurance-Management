export const environment = {
  // If it is NOT localhost, turn production mode ON for speed. 
  // If it IS localhost, turn production mode OFF for debugging.
  production: window.location.hostname !== 'localhost',
  
  apiBaseUrl: window.location.hostname === 'localhost' 
    ? 'http://localhost:4000/api/v1' 
    : 'https://insurance-backend-ptqs.onrender.com/api/v1'
};




