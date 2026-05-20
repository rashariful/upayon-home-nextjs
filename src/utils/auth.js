
  const API_ROOT = import.meta.env.VITE_REACT_APP_ROOT;

export const isAuthenticated = () => {
  const token = localStorage.getItem("accessToken");
  return !!token;
};


export const refreshAccessToken = async (refreshToken) => {
  try {
    const res = await fetch(`${API_ROOT}/auth/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    console.log(res, "from refresh accesstoken")

    if (!res.ok) {
      console.error("Refresh token request failed");
      return null;
    }

    const data = await res.json(); // { accessToken: "...", refreshToken: "..." }
    return data;
  } catch (err) {
    console.error("Error refreshing token:", err);
    return null;
  }
};