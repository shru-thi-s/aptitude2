import React from "react";
import { Link } from "react-router-dom";

const Unauthorized = () => (
  <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f7fafd" }}>
    <h1 style={{ color: "#e53e3e", fontSize: "2.5rem", marginBottom: "1rem" }}>Unauthorized</h1>
    <p style={{ color: "#555", fontSize: "1.2rem", marginBottom: "2rem" }}>
      You do not have permission to access this page.
    </p>
    <Link to="/login" style={{ color: "#3b82f6", textDecoration: "underline", fontWeight: 500 }}>
      Go to Login
    </Link>
  </div>
);

export default Unauthorized;
