// /r/CODE — invite or creator link. Saves the code for 30 days and sends
// the visitor to sign up (or home, if already signed in).
import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { saveRef } from "../utils/referralRef.js";
import { captureSource } from "../utils/signupSource.js";

export default function RefLanding() {
  const { code } = useParams();
  const { isLoggedIn } = useAuth();
  useEffect(() => { saveRef(code); captureSource(window.location.search, { src: "invite" }); }, [code]);
  return <Navigate to={isLoggedIn ? "/dashboard" : `/register?ref=${encodeURIComponent(String(code ?? "").toUpperCase())}`} replace />;
}
