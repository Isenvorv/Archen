import React from "react";
import { IconGlobe, IconExternalLink } from "./Icons";

interface NavbarProps {
  onLaunchApp: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onLaunchApp }) => {
  return (
    <nav className="navbar" aria-label="Main Navigation">
      <a href="#hero" className="nav-logo">
        <IconGlobe className="w-5 h-5 text-emerald-400" />
        <span>ARCHEN LIVE</span>
        <span
          style={{
            display: "inline-block",
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: "#10B981",
            boxShadow: "0 0 8px #10B981",
          }}
        />
      </a>

      <ul className="nav-links">
        <li><a href="#hero" className="nav-link">Living Earth</a></li>
        <li><a href="#problem" className="nav-link">The Mission</a></li>
        <li><a href="#journey" className="nav-link">Response Journey</a></li>
        <li><a href="#science" className="nav-link">Scientific Proof</a></li>
        <li><a href="#action" className="nav-link">Evidence to Action</a></li>
        <li><a href="#verification" className="nav-link">Verification</a></li>
      </ul>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button
          onClick={onLaunchApp}
          className="btn-primary"
          style={{ padding: "8px 16px", fontSize: "13px" }}
          aria-label="Launch Archen Intelligence Workspace"
        >
          <span>Launch App</span>
          <IconExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
};
