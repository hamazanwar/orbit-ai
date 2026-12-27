import { useState } from "react";

function Mark() {
  return <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="5" fill="currentColor"/><ellipse cx="22" cy="22" rx="17" ry="8" fill="none" stroke="currentColor" strokeWidth="2.2" transform="rotate(-35 22 22)"/><circle cx="35.8" cy="12.3" r="3.1" fill="currentColor"/></svg>;
}

export default function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onAuthenticate(mode, { name, email, password });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand"><span><Mark /></span><strong>orbit</strong></div>
        <p className="auth-eyebrow">YOUR AI WORKSPACE</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-subtitle">{mode === "login" ? "Sign in to continue your conversations." : "Your conversations, safely saved in one place."}</p>
        {mode === "register" && <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" autoComplete="name" required minLength={2}/></label>}
        <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8}/></label>
        {error && <p className="auth-error">{error}</p>}
        <button className="auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        <p className="auth-switch">{mode === "login" ? "New to Orbit?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
      </form>
    </main>
  );
}
