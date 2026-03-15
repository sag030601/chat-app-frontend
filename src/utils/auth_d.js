// import jwt_decode from "jwt-decode";
import * as jwt_decode from "jwt-decode";

// Helper function to get cookie by name
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
}

// Get current user from token
export function getCurrentUserFromCookie() {
  const token = getCookie("token"); // same name as cookie in backend
  console.log("token", token);

  if (!token) return null;

  try {
    const decoded = jwt_decode(token);
    console.log("decoded", decoded);

    return {
      userId: decoded._id,
      username: decoded.username,
      email: decoded.email,
    };
  } catch (err) {
    console.error("Invalid token:", err);
    return null;
  }
}
