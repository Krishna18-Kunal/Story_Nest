
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Sparkles } from "lucide-react";

function Lamp({ lightOn }) {
  return (
    <svg
      className={`lamp-svg ${lightOn ? "lamp-on" : ""}`}
      viewBox="0 0 420 500"
      role="img"
      aria-label="Purple table lamp"
    >
      <defs>
        <linearGradient id="shadeFabric" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#492052" />
          <stop offset=".15" stopColor="#81418f" />
          <stop offset=".38" stopColor="#c27bd0" />
          <stop offset=".52" stopColor="#e8b8ed" />
          <stop offset=".7" stopColor="#b66ac5" />
          <stop offset="1" stopColor="#51245d" />
        </linearGradient>

        <linearGradient id="shadeTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d7fa" />
          <stop offset=".5" stopColor="#a75bb6" />
          <stop offset="1" stopColor="#572461" />
        </linearGradient>

        <linearGradient id="shadeRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4ff" />
          <stop offset=".35" stopColor="#e9b1ef" />
          <stop offset="1" stopColor="#754080" />
        </linearGradient>

        <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#51265e" />
          <stop offset=".2" stopColor="#b47bc0" />
          <stop offset=".42" stopColor="#fff7ff" />
          <stop offset=".52" stopColor="#ffffff" />
          <stop offset=".72" stopColor="#bd8bc8" />
          <stop offset="1" stopColor="#48204f" />
        </linearGradient>

        <linearGradient id="baseMetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e6fc" />
          <stop offset=".16" stopColor="#d39cde" />
          <stop offset=".48" stopColor="#9952a8" />
          <stop offset=".82" stopColor="#693174" />
          <stop offset="1" stopColor="#35143e" />
        </linearGradient>

        <radialGradient id="bulbGlow">
          <stop offset="0" stopColor="#fff9d8" stopOpacity="1" />
          <stop offset=".28" stopColor="#ffe9a9" stopOpacity=".85" />
          <stop offset=".62" stopColor="#e6a0ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#d36aff" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="bulbGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#fff3c8" />
          <stop offset="1" stopColor="#e9a9ff" />
        </linearGradient>

        <linearGradient id="sideBeam" x1="0" y1="0" x2="1" y2=".15">
          <stop offset="0" stopColor="#f1c0ff" stopOpacity=".45" />
          <stop offset=".35" stopColor="#d68aff" stopOpacity=".25" />
          <stop offset="1" stopColor="#bd50f1" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="floorGlow">
          <stop offset="0" stopColor="#d879ff" stopOpacity=".38" />
          <stop offset="1" stopColor="#a52bdb" stopOpacity="0" />
        </radialGradient>

        <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="13" />
        </filter>

        <filter id="smallGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>

        <filter id="lampShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>

        <clipPath id="shadeClip">
          <path d="M133 72 C110 137 75 213 54 260 Q210 289 366 260 C345 213 310 137 287 72 Q210 43 133 72 Z" />
        </clipPath>
      </defs>

      {/* Right-facing light beam */}
      <path
        className="lamp-beam"
        d="M210 255 C270 265 335 290 420 318 L420 470 L190 470 C235 390 245 315 210 255 Z"
        fill="url(#sideBeam)"
      />

      <ellipse
        className="lamp-beam"
        cx="275"
        cy="460"
        rx="160"
        ry="24"
        fill="url(#floorGlow)"
        filter="url(#softGlow)"
      />

      {/* Warm light behind bulb */}
      <ellipse
        className="bulb-halo"
        cx="210"
        cy="267"
        rx="80"
        ry="82"
        fill="url(#bulbGlow)"
        filter="url(#softGlow)"
      />

      {/* Ground shadow */}
      <ellipse
        cx="210"
        cy="472"
        rx="118"
        ry="15"
        fill="#100817"
        opacity=".6"
        filter="url(#lampShadow)"
      />

      {/* Fabric shade */}
      <path
        d="M133 72 C110 137 75 213 54 260 Q210 289 366 260 C345 213 310 137 287 72 Q210 43 133 72 Z"
        fill="url(#shadeFabric)"
      />

      {/* Fabric folds and highlights */}
      <g clipPath="url(#shadeClip)" fill="none">
        <path d="M135 74 Q115 165 78 258" stroke="#fff0ff" strokeWidth="8" opacity=".13" />
        <path d="M160 65 Q145 170 124 270" stroke="#ffffff" strokeWidth="3" opacity=".13" />
        <path d="M210 54 L210 280" stroke="#fff4ff" strokeWidth="5" opacity=".16" />
        <path d="M258 65 Q275 170 296 270" stroke="#401746" strokeWidth="8" opacity=".16" />
        <path d="M285 74 Q305 165 342 258" stroke="#29102f" strokeWidth="10" opacity=".2" />
      </g>

      {/* Top opening and rim */}
      <ellipse cx="210" cy="72" rx="78" ry="15" fill="url(#shadeTop)" />
      <ellipse cx="210" cy="70" rx="71" ry="9" fill="#51205c" />
      <ellipse cx="210" cy="70" rx="67" ry="7" fill="#8c4a9a" />
      <path
        d="M136 72 Q210 49 284 72"
        fill="none"
        stroke="#ffeaff"
        strokeWidth="2"
        opacity=".8"
      />

      {/* Lower metallic shade rim */}
      <path
        d="M54 260 Q210 289 366 260"
        fill="none"
        stroke="#54225f"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M56 256 Q210 283 364 256"
        fill="none"
        stroke="url(#shadeRim)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M68 261 Q210 285 352 261"
        fill="none"
        stroke="#fff1ff"
        strokeWidth="2"
        opacity=".75"
      />

      {/* Warm inner edge */}
      <path
        d="M59 264 Q210 303 361 264 Q310 292 210 294 Q110 292 59 264 Z"
        fill="#ffe3ae"
        opacity=".8"
      />

      {/* Bulb holder */}
      <path
        d="M194 274 L226 274 L223 304 Q210 312 197 304 Z"
        fill="url(#chrome)"
      />
      <ellipse cx="210" cy="275" rx="17" ry="5" fill="#fff0ff" opacity=".8" />

      {/* Bulb */}
      <ellipse
        className="lamp-bulb"
        cx="210"
        cy="285"
        rx="13"
        ry="18"
        fill="url(#bulbGlass)"
        filter="url(#smallGlow)"
      />
      <ellipse cx="206" cy="279" rx="4" ry="7" fill="#fff" opacity=".95" />

      {/* Stem collar */}
      <path d="M196 301 L224 301 L222 317 L198 317 Z" fill="url(#chrome)" />

      {/* Straight chrome stem */}
      <path d="M199 315 L221 315 L224 435 L196 435 Z" fill="url(#chrome)" />
      <path d="M203 319 L203 431" stroke="#fff" strokeWidth="2.5" opacity=".85" />
      <path d="M210 319 L210 431" stroke="#fff" strokeWidth="1" opacity=".45" />
      <path d="M220 319 L220 431" stroke="#3b1745" strokeWidth="2" opacity=".5" />

      {/* Stem base collar */}
      <path d="M195 428 Q210 438 225 428 L230 444 Q210 452 190 444 Z" fill="url(#chrome)" />

      {/* Lamp base */}
      <path
        d="M135 438 Q210 457 285 438 L301 464 Q210 491 119 464 Z"
        fill="url(#baseMetal)"
      />
      <ellipse cx="210" cy="438" rx="76" ry="18" fill="url(#shadeRim)" />
      <ellipse
        cx="210"
        cy="437"
        rx="65"
        ry="10"
        fill="none"
        stroke="#fff0ff"
        strokeWidth="2"
        opacity=".7"
      />
      <path
        d="M124 459 Q210 482 296 459"
        fill="none"
        stroke="#f5dfff"
        strokeWidth="3"
        opacity=".75"
      />
      <path
        d="M137 470 Q210 489 283 470"
        fill="none"
        stroke="#42164e"
        strokeWidth="3"
        opacity=".8"
      />

      {/* Lamp ON highlight */}
      {lightOn && (
        <ellipse
          cx="210"
          cy="265"
          rx="48"
          ry="30"
          fill="#fff1b9"
          opacity=".35"
          filter="url(#softGlow)"
        />
      )}
    </svg>
  );
}

export default function AuthModal({
  mode,
  onModeChange,
  onClose,
  onLogin,
  onRegister,
  onGoogleLogin,
}) {
  const [lampOn, setLampOn] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";

  const toggleLamp = () => setLampOn((value) => !value);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (isRegister) {
        await onRegister({ name, email, password });
      } else {
        await onLogin({ email, password });
      }
      onClose();
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSuccess = async (response) => {
    if (!response?.credential) {
      setError("Google authentication failed. Please try again.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await onGoogleLogin(response.credential);
      onClose();
    } catch (err) {
      setError(err?.message || "Google login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const changeMode = (nextMode) => {
    setError("");
    setLampOn(true);
    onModeChange(nextMode);
  };

  return (
    <div className="auth-overlay">
      <button
        className="lamp-auth-close"
        onClick={onClose}
        aria-label="Close authentication"
      >
        &times;
      </button>

      <div className={`lamp-auth-scene ${lampOn ? "lamp-active" : ""}`}>
        <div className="lamp-auth-visual">
          <div className="lamp-caption">
            <span className="caption-dot" />
            A LITTLE LIGHT GOES A LONG WAY
          </div>

          <button
            type="button"
            className="lamp-click-area"
            onClick={toggleLamp}
            aria-label={lampOn ? "Turn lamp off" : "Turn lamp on"}
            aria-pressed={lampOn}
          >
            <Lamp lightOn={lampOn} />
            <span className="lamp-sparkle">
              <Sparkles size={21} />
            </span>
          </button>

          <div className="lamp-instruction">
            <strong>
              {lampOn ? "Your reading space is ready" : "Click the lamp to switch on"}
            </strong>
            <small>
              {lampOn ? "Click again to switch off" : "A little light goes a long way"}
            </small>
          </div>
        </div>

        <div className="lamp-auth-panel">
          <div className="lamp-auth-card">
            <div className="lamp-auth-heading">
              <span className="lamp-auth-eyebrow">WELCOME TO STORYNEST</span>

              <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>

              <p>
                {isRegister
                  ? "Start your own reading journey with us."
                  : "Your next chapter begins right here."}
              </p>
            </div>

            <form className="auth-form" onSubmit={submit}>
              {isRegister && (
                <label>
                  Full Name
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>
              )}

              <label>
                Email Address
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label>
                Password
                <div className="auth-password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              {error && <div className="auth-error" role="alert">{error}</div>}

              <button type="submit" className="lamp-auth-submit" disabled={busy}>
                {busy
                  ? "Please wait..."
                  : isRegister
                    ? "Create Account"
                    : "Sign In"}
              </button>
            </form>

            {!isRegister && (
              <div className="lamp-auth-google">
                <div className="lamp-auth-divider">
                  <span>OR CONTINUE WITH</span>
                </div>

                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google login failed.")}
                  useOneTap={false}
                  theme="outline"
                  shape="rectangular"
                  width="100%"
                />
              </div>
            )}

            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "Don't have an account?"}
              <button
                type="button"
                onClick={() => changeMode(isRegister ? "login" : "register")}
              >
                {isRegister ? " Sign In" : " Create Account"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
