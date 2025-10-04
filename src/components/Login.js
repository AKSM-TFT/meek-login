import { useState } from "react";
import { useAuth } from "../services/AuthContext"; // adjust the path if needed

export default function Login() {
  const { user, signIn, signOut, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const { data, error } = await signIn(form.email, form.password);
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Login successful!");
        console.log("Logged in user:", data.user);
      }
    } catch (err) {
      console.error(err);
      setMessage("Unexpected error occurred.");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>{user ? `Welcome, ${user.email}` : "Login"}</h2>

      {!user ? (
        <form onSubmit={handleSubmit}>
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          <button type="submit">Login</button>
        </form>
      ) : (
        <button onClick={signOut}>Sign Out</button>
      )}

      {message && <p>{message}</p>}
    </div>
  );
}
