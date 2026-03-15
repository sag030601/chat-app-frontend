import api from "./axios";

// Fetch logged in users details 
export async function fetchCurrentUser() {
  try {
    const response = await api.get("/users/me"); // backend route
    return response.data; // { userId, username, email }
  } catch (err) {
    console.error("Failed to fetch current user:", err);
    return null;
  }
}

