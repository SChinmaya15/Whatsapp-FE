import { useState } from "react";
import { registerTenant, login } from "../api/auth";

type AuthMode = "landing" | "login" | "register";

interface LandingPageProps {
  onLogin: (email: string, password: string) => Promise<void> | void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  const [mode, setMode] = useState<AuthMode>("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    try {
      await onLogin(email, password);
    } catch (err: any) {
      setError(err?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!email || !password || !name) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      // Parse name into firstName and lastName
      const nameParts = name.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      // Register new tenant with owner
      const registerData = {
        name: firstName ? `${firstName}${lastName ? ` ${lastName}` : ""}'s Workspace` : "My Workspace",
        ownerEmail: email,
        ownerPassword: password,
        ownerFirstName: firstName,
        ownerLastName: lastName,
      };

      const response = await registerTenant(registerData);
      
      if (response.success) {
        // Automatically log in after successful registration
        try {
          const loginResponse = await login(email, password);
          if (loginResponse.token) {
            localStorage.setItem("authToken", loginResponse.token);
            if (loginResponse.email) {
              localStorage.setItem("userEmail", loginResponse.email);
            }
            onLogin(email);
          } else {
            setError("Registration successful! Please log in.");
            setMode("login");
          }
        } catch (loginErr: any) {
          setError("Registration successful! Please log in.");
          setMode("login");
        }
      } else {
        setError(response.message || "Registration failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === "landing") {
    return (
      <div className="landing-page">
        <div className="landing-ambient" />
        <div className="landing-grid">
          <div className="landing-hero">
            <div className="hero-badge">Customer Engagement Cloud</div>
            <div className="landing-logo">
              <div className="logo-mark">CM</div>
              <div>
                <h1>Core Meta</h1>
                <p className="logo-subtitle">Tenant workspace console</p>
              </div>
            </div>
            <h2>Unify messaging, tenants, and teams in one modern dashboard.</h2>
            <p className="hero-subtitle">
              Fast, elegant access for operators and customers. Secure login, easy onboarding, and a polished space for
              every conversation.
            </p>
            <div className="hero-metrics">
              <div className="metric-chip">
                <span className="metric-value">99.9%</span>
                <span className="metric-label">Uptime</span>
              </div>
              <div className="metric-chip">
                <span className="metric-value">24/7</span>
                <span className="metric-label">Support</span>
              </div>
              <div className="metric-chip">
                <span className="metric-value">SLA</span>
                <span className="metric-label">Enterprise-grade</span>
              </div>
            </div>
            <div className="hero-actions">
              <button className="btn-primary btn-large" onClick={() => setMode("login")}>
                Continue to login
              </button>
              <button className="btn-ghost btn-large" onClick={() => setMode("register")}>
                Create account
              </button>
            </div>
            <div className="feature-chips">
              <span className="feature-chip">Multi-tenant ready</span>
              <span className="feature-chip">Omni-channel inbox</span>
              <span className="feature-chip">Granular roles</span>
            </div>
            <div className="landing-demo">
              <p>
                Demo access: <strong>demo@chatbot.in</strong>
              </p>
            </div>
          </div>

          <div className="auth-card glass-card">
            <div className="auth-card-header">
              <div className="logo-mark small">CM</div>
              <div>
                <h3>Sign in to your workspace</h3>
                <p>Use your tenant credentials to continue.</p>
              </div>
            </div>
            <form className="auth-form" onSubmit={handleLogin}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="landing-login-email">Email</label>
                <input
                  id="landing-login-email"
                  type="email"
                  placeholder="demo@chatbot.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="landing-login-password">Password</label>
                <input
                  id="landing-login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary btn-full" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Login"}
              </button>
              <div className="auth-footer">
                <p>
                  New here?{" "}
                  <button type="button" className="link-button" onClick={() => setMode("register")}>
                    Create an account
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "login") {
    return (
      <div className="landing-page">
        <div className="auth-shell">
          <div className="auth-container glass-card">
            <div className="auth-header">
              <button className="back-button" onClick={() => setMode("landing")}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <h1>Welcome back</h1>
              <p>Sign in to continue to Core Meta.</p>
            </div>
            <form className="auth-form" onSubmit={handleLogin}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="demo@chatbot.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary btn-full" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Login"}
              </button>
              <div className="auth-footer">
                <p>
                  Don't have an account?{" "}
                  <button type="button" className="link-button" onClick={() => setMode("register")}>
                    Register
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page">
      <div className="auth-shell">
        <div className="auth-container glass-card">
          <div className="auth-header">
            <button className="back-button" onClick={() => setMode("landing")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1>Create account</h1>
            <p>Spin up a new tenant workspace in seconds.</p>
          </div>
          <form className="auth-form" onSubmit={handleRegister}>
            {error && <div className="error-message">{error}</div>}
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                placeholder="demo@chatbot.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                placeholder="Enter your password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-confirm">Confirm Password</label>
              <input
                id="register-confirm"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
              <button type="submit" className="btn-primary btn-full" disabled={isLoading}>
                {isLoading ? "Registering..." : "Register"}
              </button>
            <div className="auth-footer">
              <p>
                Already have an account?{" "}
                <button type="button" className="link-button" onClick={() => setMode("login")}>
                  Login
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

