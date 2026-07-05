export const getAuthUser = () => {
  try {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!user || !token) return null;

    return {
      user: JSON.parse(user),
      token
    };
  } catch (err) {
    return null;
  }
};