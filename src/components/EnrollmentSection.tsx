"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, AlertCircle, UserPlus, LogIn, Send, Upload, 
  CreditCard, Building, Eye, EyeOff, Lock, Mail, Copy, Check, 
  ChevronRight, ChevronLeft, Sparkles, User, MapPin, X, FileText,
  ShieldCheck, RotateCw, MessageCircle
} from "lucide-react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser
} from "firebase/auth";
import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { DanceStyleIcon } from "@/components/DanceStyleIcons";

const DANCE_STYLES = [
  {
    id: "Kandyan Traditional",
    name: "Kandyan Traditional",
    badge: "Kandyan",
    badgeColor: "bg-gradient-to-r from-amber-500 to-purple-600 border-amber-400/40 text-amber-200",
    desc: "Traditional Sri Lankan up-country dance, posture, and rhythmic footwork for beginners to advanced.",
    tags: ["Beginner Friendly", "Traditional", "Cultural"],
  },
  {
    id: "Pahatharata Low-Country",
    name: "Pahatharata Low-Country",
    badge: "Low-Country",
    badgeColor: "bg-gradient-to-r from-orange-500 to-red-600 border-orange-400/40 text-orange-200",
    desc: "Energetic Southern Sri Lankan dance styles, traditional mask rhythms, and expressive stage movement.",
    tags: ["Traditional", "Mask Dance", "Rhythm"],
  },
  {
    id: "Sabaragamuwa Dance",
    name: "Sabaragamuwa Dance",
    badge: "Sabaragamuwa",
    badgeColor: "bg-gradient-to-r from-purple-500 to-fuchsia-600 border-purple-400/40 text-purple-200",
    desc: "Graceful traditional movements and classic Davula drum rhythms from the Sabaragamuwa heritage.",
    tags: ["Traditional", "Drum Beats", "Heritage"],
  },
  {
    id: "Urban Hip-Hop",
    name: "Urban Hip-Hop",
    badge: "Hip-Hop",
    badgeColor: "bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400/40 text-cyan-200",
    desc: "High-energy modern street dance, body control, and fun group choreography to popular beats.",
    tags: ["Street Dance", "High Energy", "Modern"],
  },
  {
    id: "Contemporary Flow",
    name: "Contemporary Flow",
    badge: "Contemporary",
    badgeColor: "bg-gradient-to-r from-fuchsia-500 to-pink-600 border-pink-400/40 text-pink-200",
    desc: "Smooth, expressive modern dance focused on flexibility, balance, and storytelling on stage.",
    tags: ["Expressive", "Flexibility", "Stage Dance"],
  },
  {
    id: "Latin & Ballroom",
    name: "Latin & Ballroom",
    badge: "Latin & Salsa",
    badgeColor: "bg-gradient-to-r from-rose-500 to-red-600 border-rose-400/40 text-rose-200",
    desc: "Upbeat Salsa, Bachata, and partner dance routines — great for confidence, fitness, and events.",
    tags: ["Salsa", "Partner Dance", "Upbeat"],
  },
];

export default function EnrollmentSection({ initialMode = "signup" }: { initialMode?: "signin" | "signup" }) {
  const [activeTab, setActiveTab] = useState<"signin" | "signup">(initialMode);
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);
  const router = useRouter();

  // Sign In State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Forgot Password State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  });

  // Two-Factor Authentication (2FA) State
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [twoFactorEmail, setTwoFactorEmail] = useState("");
  const [twoFactorName, setTwoFactorName] = useState("");
  const [twoFactorTargetUrl, setTwoFactorTargetUrl] = useState("/dashboard");
  const [twoFactorOtp, setTwoFactorOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorSending, setTwoFactorSending] = useState(false);
  const [twoFactorMessage, setTwoFactorMessage] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  });
  const [resendCountdown, setResendCountdown] = useState(0);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const PENDING_2FA_STORAGE_KEY = "riga_pending_2fa_session";

  // Restore active 2FA modal session if mobile browser refreshed while checking email
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(PENDING_2FA_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed.email &&
          parsed.timestamp &&
          Date.now() - parsed.timestamp < 10 * 60 * 1000
        ) {
          setTwoFactorEmail(parsed.email);
          setTwoFactorName(parsed.name || "Member");
          setTwoFactorTargetUrl(parsed.targetUrl || "/dashboard");
          setShowTwoFactorModal(true);
        } else {
          sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
        }
      }
    } catch (e) {
      console.warn("Could not read pending 2FA session:", e);
    }
  }, []);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  // Sign Up State
  const [formData, setFormData] = useState({
    student_name: "",
    age: "",
    phone: "",
    email: "",
    password: "",
    emergency_contact: "",
    location: "",
    preferred_style: "Kandyan Traditional",
    skill_level: "Beginner",
    preferred_branch: "Battaramulla Main Studio - Weekend Morning",
    transaction_ref: "",
    notes: "",
  });
  const [countryCode, setCountryCode] = useState("+94");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [paymentSlip, setPaymentSlip] = useState<string>("");
  const [paymentSlipName, setPaymentSlipName] = useState<string>("");
  const [signupLoading, setSignupLoading] = useState(false);

  // Copy Feedback State
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Notification Status
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentSlipName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentSlip(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveSlip = () => {
    setPaymentSlip("");
    setPaymentSlipName("");
  };

  // 2FA OTP Functions
  const triggerSendOtp = async (email: string, name: string) => {
    setTwoFactorSending(true);
    setTwoFactorMessage({ type: null, message: "" });
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();
      if (data.success) {
        setTwoFactorMessage({
          type: "success",
          message: `Verification code sent to ${email}`,
        });
        setResendCountdown(30);
      } else {
        setTwoFactorMessage({
          type: "error",
          message: data.message || "Failed to send verification code.",
        });
      }
    } catch {
      setTwoFactorMessage({
        type: "error",
        message: "Error sending verification code. Please check your connection.",
      });
    } finally {
      setTwoFactorSending(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length > 1) {
      // Pasted or Mobile SMS/Email OTP autofill
      const digits = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      digits.forEach((d, i) => {
        if (i < 6) next[i] = d;
      });
      setTwoFactorOtp(next);
      const nextFocus = Math.min(digits.length - 1, 5);
      otpInputRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...twoFactorOtp];
    next[index] = cleaned;
    setTwoFactorOtp(next);

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!twoFactorOtp[index] && index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullCode = twoFactorOtp.join("").trim();
    if (fullCode.length !== 6) {
      setTwoFactorMessage({
        type: "error",
        message: "Please enter all 6 digits of the verification code.",
      });
      return;
    }

    setTwoFactorLoading(true);
    setTwoFactorMessage({ type: null, message: "" });

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: twoFactorEmail, otp: fullCode }),
      });
      const data = await res.json();

      if (data.success) {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
        }
        setTwoFactorMessage({
          type: "success",
          message: "Email verified successfully! Redirecting...",
        });
        setTimeout(() => {
          setShowTwoFactorModal(false);
          router.push(twoFactorTargetUrl);
        }, 700);
      } else {
        setTwoFactorMessage({
          type: "error",
          message: data.message || "Invalid or expired verification code.",
        });
      }
    } catch {
      setTwoFactorMessage({
        type: "error",
        message: "Verification failed. Please try again.",
      });
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleCancelTwoFactor = async () => {
    setShowTwoFactorModal(false);
    setTwoFactorOtp(["", "", "", "", "", ""]);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
    }
    await auth.signOut();
  };

  // Verify user role & approval, then redirect appropriately (via 2FA for normal sign-in)
  const verifyAndRedirectUser = async (
    user: FirebaseUser,
    emailForEnrollmentCheck: string,
    skipTwoFactor = false
  ) => {
    let userData: Record<string, unknown> | null = null;

    try {
      const userDocById = await getDoc(doc(db, "users", user.uid));
      if (userDocById.exists()) {
        userData = userDocById.data();
      }
    } catch {}

    if (!userData && user.email) {
      try {
        const emailDocId = user.email.replace(/[^a-zA-Z0-9]/g, "_");
        const userDocByEmail = await getDoc(doc(db, "users", emailDocId));
        if (userDocByEmail.exists()) {
          userData = userDocByEmail.data();
        }
      } catch {}
    }

    if (!userData && user.email) {
      try {
        const q = query(collection(db, "users"), where("email", "==", user.email));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          userData = qSnap.docs[0].data();
        }
      } catch {}
    }

    if (!userData && (user.email || user.uid)) {
      try {
        const res = await fetch(`/api/users?email=${encodeURIComponent(user.email || "")}&uid=${user.uid}`);
        const apiData = await res.json();
        if (apiData.success && apiData.user) {
          userData = apiData.user;
        }
      } catch {}
    }

    // Auto-create user document if it's a new Google sign in
    if (!userData && user.email) {
      try {
        const newRecord = {
          uid: user.uid,
          email: user.email,
          firstName: user.displayName?.split(" ")[0] || "Member",
          lastName: user.displayName?.split(" ").slice(1).join(" ") || "",
          photoURL: user.photoURL || "",
          role: "user",
          status: "pending_approval",
          createdAt: new Date(),
        };
        await setDoc(doc(db, "users", user.uid), newRecord, { merge: true });
        userData = newRecord;
      } catch (err) {
        console.error("Error creating user record for Google sign in:", err);
      }
    }

    const roleVal = typeof userData?.role === "string" ? userData.role : "";
    const userRole = roleVal.toLowerCase() || "user";

    // 2. Check approval status for students/members (Admin bypasses approval check)
    if (userRole !== "admin") {
      const statusVal = typeof userData?.status === "string" ? userData.status : "";
      const uStatus = statusVal.toLowerCase();
      const isDocApproved = uStatus === "approved" || uStatus === "approval";

      // Also check enrollment status via API
      let isEnrollmentApproved = false;
      const targetEmail = emailForEnrollmentCheck || user.email || "";
      if (targetEmail) {
        try {
          const res = await fetch(`/api/enroll/user?email=${encodeURIComponent(targetEmail)}`);
          const data = await res.json();
          if (data.success && Array.isArray(data.data)) {
            isEnrollmentApproved = data.data.some((item: { status?: string }) => {
              const s = item.status?.toLowerCase();
              return s === "approved" || s === "approval";
            });
          }
        } catch (err) {
          console.error("Error checking user approval:", err);
        }
      }

      if (!isDocApproved && !isEnrollmentApproved) {
        // Block sign in for unapproved members
        await auth.signOut();
        const userEmail = emailForEnrollmentCheck || user.email || "";
        const userName = (userData?.firstName as string) || user.displayName?.split(" ")[0] || "Student";
        router.push(`/pending-approval?email=${encodeURIComponent(userEmail)}&name=${encodeURIComponent(userName)}`);
        return;
      }
    }

    // Account is approved (or admin)!
    const targetUrl = userRole === "admin" ? "/admin" : "/dashboard";

    // Google Sign-In is already verified via Google OAuth; skip 2FA OTP modal
    if (skipTwoFactor) {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
      }
      router.push(targetUrl);
      return;
    }

    const userEmail = emailForEnrollmentCheck || user.email || "";
    const userName = (userData?.firstName as string) || user.displayName?.split(" ")[0] || "Member";

    setTwoFactorEmail(userEmail);
    setTwoFactorName(userName);
    setTwoFactorTargetUrl(targetUrl);
    setTwoFactorOtp(["", "", "", "", "", ""]);
    setShowTwoFactorModal(true);

    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(
          PENDING_2FA_STORAGE_KEY,
          JSON.stringify({
            email: userEmail,
            name: userName,
            targetUrl,
            timestamp: Date.now(),
          })
        );
      } catch (err) {
        console.warn("Failed to persist 2FA session:", err);
      }
    }

    await triggerSendOtp(userEmail, userName);
  };

  // Sign In with Email & Password
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setStatus({ type: null, message: "" });

    try {
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      await verifyAndRedirectUser(userCredential.user, loginEmail);
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { code?: string; message?: string };
      if (
        errorObj.code === "auth/invalid-credential" ||
        errorObj.code === "auth/user-not-found" ||
        errorObj.code === "auth/wrong-password"
      ) {
        setStatus({
          type: "error",
          message:
            "Invalid email or password. If you previously signed in with Google using this email, please use 'Sign In with Google' or click 'Forgot Password?' to set a password.",
        });
      } else {
        setStatus({ type: "error", message: errorObj.message || "Sign In failed. Please try again." });
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // Sign In with Google
  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setStatus({ type: null, message: "" });

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      await verifyAndRedirectUser(result.user, result.user.email || "", true);
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { code?: string; message?: string };
      if (errorObj.code === "auth/popup-closed-by-user") {
        return;
      }
      setStatus({
        type: "error",
        message: errorObj.message || "Google sign-in could not be completed. Please try again.",
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  // Send Password Reset Email
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = resetEmail.trim();
    if (!targetEmail) {
      setResetMessage({
        type: "error",
        message: "Please enter your registered email address.",
      });
      return;
    }

    setResetLoading(true);
    setResetMessage({ type: null, message: "" });

    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setResetMessage({
        type: "success",
        message: `Password reset link sent to ${targetEmail}! Please check your email inbox (and spam folder).`,
      });
      setStatus({
        type: "success",
        message: `Password reset email sent to ${targetEmail}! Please check your inbox.`,
      });
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { code?: string; message?: string };
      if (errorObj.code === "auth/user-not-found") {
        setResetMessage({
          type: "error",
          message: "No registered account found with this email address.",
        });
      } else if (errorObj.code === "auth/invalid-email") {
        setResetMessage({
          type: "error",
          message: "Please enter a valid email address.",
        });
      } else {
        setResetMessage({
          type: "error",
          message: errorObj.message || "Failed to send reset email. Please try again.",
        });
      }
    } finally {
      setResetLoading(false);
    }
  };

  // Step 1 Validation before moving to Step 2
  const validateStep1 = () => {
    if (
      !formData.student_name.trim() ||
      !formData.age ||
      !formData.phone.trim() ||
      !formData.email.trim() ||
      !formData.location.trim() ||
      !formData.password ||
      !confirmPassword
    ) {
      setStatus({ type: "error", message: "Please fill in all required student details and both password fields before proceeding." });
      return false;
    }
    if (formData.password.length < 6) {
      setStatus({ type: "error", message: "Account password must be at least 6 characters long." });
      return false;
    }
    if (formData.password !== confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match. Please make sure both password fields match." });
      return false;
    }
    setStatus({ type: null, message: "" });
    return true;
  };

  // Sign Up Submission
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupLoading(true);
    setStatus({ type: null, message: "" });

    if (!validateStep1()) {
      setSignupStep(1);
      setSignupLoading(false);
      return;
    }

    if (!paymentSlip && !formData.transaction_ref) {
      setStatus({
        type: "error",
        message: "Please upload your bank payment slip image or enter the transaction reference number to proceed.",
      });
      setSignupLoading(false);
      return;
    }

    try {
      // 1. Create Firebase Auth User & Firestore user doc with status: "pending_approval"
      try {
        const userCred = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        await setDoc(doc(db, "users", userCred.user.uid), {
          uid: userCred.user.uid,
          email: formData.email,
          firstName: formData.student_name.split(" ")[0] || formData.student_name,
          lastName: formData.student_name.split(" ").slice(1).join(" ") || "",
          phone: `${countryCode} ${formData.phone}`,
          role: "user",
          status: "pending_approval",
          emailVerified: false,
          createdAt: new Date(),
        });
      } catch (authErr: unknown) {
        const errorObj = authErr as { code?: string; message?: string };
        if (errorObj.code === "auth/email-already-in-use") {
          // Verify whether the entered password matches the existing account
          try {
            await signInWithEmailAndPassword(auth, formData.email, formData.password);
          } catch {
            setStatus({
              type: "error",
              message:
                "This email is already registered with a different password or Google Sign-In. Please enter your existing password, use 'Forgot Password?', or sign in with Google.",
            });
            setSignupLoading(false);
            return;
          }
        } else {
          throw authErr;
        }
      }

      const savedEmail = formData.email;
      const savedName = formData.student_name;

      // 2. Submit enrollment record to Firestore
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          phone: `${countryCode} ${formData.phone}`,
          age: parseInt(formData.age) || 0,
          payment_slip: paymentSlip,
          payment_slip_name: paymentSlipName,
          status: "pending_approval",
          emailVerified: false,
        }),
      });

      const data = await res.json();

      // 3. Trigger sending of email verification link to student's Gmail
      try {
        await fetch("/api/auth/send-verification-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: savedEmail,
            name: savedName,
          }),
        });
      } catch (mailErr) {
        console.warn("Could not dispatch verification email:", mailErr);
      }

      // 4. Immediately Sign Out so the user cannot log in until Admin approves!
      await auth.signOut();

      if (res.ok && data.success) {
        setFormData({
          student_name: "",
          age: "",
          phone: "",
          email: "",
          password: "",
          emergency_contact: "",
          location: "",
          preferred_style: "Kandyan Traditional",
          skill_level: "Beginner",
          preferred_branch: "Battaramulla Main Studio - Weekend Morning",
          transaction_ref: "",
          notes: "",
        });
        setConfirmPassword("");
        setPaymentSlip("");
        setPaymentSlipName("");
        setSignupStep(1);

        // Redirect directly to the dedicated Pending Approval & Email Verification Status screen!
        router.push(`/pending-approval?email=${encodeURIComponent(savedEmail)}&name=${encodeURIComponent(savedName)}`);
      } else {
        setStatus({
          type: "error",
          message: data.error || "Failed to submit registration. Please check details and try again.",
        });
      }
    } catch (error: unknown) {
      console.error(error);
      const errObj = error as { message?: string };
      setStatus({
        type: "error",
        message: errObj.message || "Network error occurred. Please try again later.",
      });
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <section id="enroll" className="py-20 bg-[#07030e] relative overflow-hidden text-white">
      {/* Dynamic Background Ambient Lights */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[340px] sm:w-[700px] h-[340px] sm:h-[700px] bg-gradient-to-tr from-purple-900/20 via-fuchsia-900/15 to-transparent rounded-full blur-[70px] sm:blur-[170px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-60 sm:w-96 h-60 sm:h-96 bg-purple-600/10 rounded-full blur-[60px] sm:blur-[140px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/80 border border-purple-800/60 text-fuchsia-300 text-xs font-bold uppercase tracking-widest mb-4 shadow-[0_0_20px_rgba(168,85,247,0.25)]"
          >
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            RIGA Member Portal
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl font-black uppercase tracking-wide text-white mb-3"
          >
            Join <span className="text-metallic-purple">RIGA Dance Academy</span>
          </motion.h1>
          <p className="text-purple-200/70 max-w-xl mx-auto text-sm sm:text-base font-light">
            Sign in to access your student dashboard or submit a quick registration with bank deposit verification.
          </p>
        </div>

        {/* MAIN GLASS CARD */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#120726]/90 backdrop-blur-lg sm:backdrop-blur-2xl border border-purple-800/50 p-6 sm:p-10 rounded-3xl shadow-[0_0_60px_rgba(9,4,16,0.95)] relative overflow-hidden"
        >
          {/* TAB SWITCHER (SIGN IN | SIGN UP) */}
          <div className="relative flex bg-[#080312] p-1.5 rounded-2xl border border-purple-900/60 mb-8 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => { setActiveTab("signin"); setStatus({ type: null, message: "" }); }}
              className={`relative flex-1 min-w-0 py-3 sm:py-3.5 px-2.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-normal sm:tracking-wider transition-colors z-10 flex items-center justify-center gap-1.5 sm:gap-2 ${
                activeTab === "signin" ? "text-white" : "text-purple-300/60 hover:text-purple-200"
              }`}
            >
              <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-fuchsia-400 shrink-0" />
              <span className="leading-tight text-center">Sign In (Member)</span>
              {activeTab === "signin" && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-purple-800 to-fuchsia-800 rounded-xl shadow-[0_0_25px_rgba(168,85,247,0.5)] -z-10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab("signup"); setStatus({ type: null, message: "" }); }}
              className={`relative flex-1 min-w-0 py-3 sm:py-3.5 px-2.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-normal sm:tracking-wider transition-colors z-10 flex items-center justify-center gap-1.5 sm:gap-2 ${
                activeTab === "signup" ? "text-white" : "text-purple-300/60 hover:text-purple-200"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-fuchsia-400 shrink-0" />
              <span className="leading-tight text-center">New Registration</span>
              {activeTab === "signup" && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-purple-800 to-fuchsia-800 rounded-xl shadow-[0_0_25px_rgba(168,85,247,0.5)] -z-10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          </div>

          {/* STATUS NOTIFICATION ALERT */}
          <AnimatePresence mode="wait">
            {status.type && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={`mb-6 p-4 rounded-2xl flex items-start gap-3 text-xs sm:text-sm font-medium ${
                  status.type === "success"
                    ? "bg-green-950/70 border border-green-500/50 text-green-300 shadow-[0_0_20px_rgba(34,197,94,0.25)]"
                    : "bg-red-950/70 border border-red-500/50 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.25)]"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle className="w-5 h-5 flex-shrink-0 text-green-400 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
                )}
                <p className="leading-relaxed">{status.message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ========================================================= */}
          {/* TAB 1: SIGN IN FORM */}
          {/* ========================================================= */}
          {activeTab === "signin" && (
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSignIn} 
              className="space-y-5 max-w-md mx-auto"
            >
              <div className="text-center mb-6">
                <h3 className="text-xl font-black uppercase text-white mb-1">Member Portal Sign In</h3>
                <p className="text-xs text-purple-300/70 font-light">Enter your credentials to access your portal</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-purple-300/90">
                    Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(loginEmail);
                      setResetMessage({ type: null, message: "" });
                      setShowForgotModal(true);
                    }}
                    className="text-xs text-fuchsia-400 hover:text-fuchsia-300 transition-colors font-medium hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-10 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all transform hover:-translate-y-0.5 shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:shadow-[0_0_45px_rgba(232,121,249,0.8)] border border-fuchsia-400/40 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
              >
                {loginLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white" />
                ) : (
                  <>
                    <span>Sign In to Portal</span>
                    <LogIn className="w-4 h-4 text-fuchsia-300" />
                  </>
                )}
              </button>

              {/* OR DIVIDER */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-purple-900/60" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#120726] px-3 text-purple-400/60 font-semibold tracking-wider">
                    Or continue with
                  </span>
                </div>
              </div>

              {/* GOOGLE SIGN IN BUTTON */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all transform hover:-translate-y-0.5 active:translate-y-0 shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:shadow-[0_0_45px_rgba(232,121,249,0.8)] border border-fuchsia-400/40 disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer"
              >
                {googleLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white" />
                ) : (
                  <>
                    <span className="p-1 rounded-full bg-white flex items-center justify-center shadow-md">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                        />
                      </svg>
                    </span>
                    <span>Sign In with Google</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("signup")}
                  className="text-xs text-purple-300/80 hover:text-fuchsia-300 font-semibold transition-colors"
                >
                  Need a new student registration? Register & Deposit &rarr;
                </button>
              </div>
            </motion.form>
          )}

          {/* ========================================================= */}
          {/* TAB 2: SIGN UP / MULTI-STEP NEW STUDENT REGISTRATION */}
          {/* ========================================================= */}
          {activeTab === "signup" && (
            <div>
              {/* STEP PROGRESS INDICATOR BAR */}
              <div className="mb-8 max-w-xl mx-auto">
                <div className="flex justify-between items-center relative mb-2">
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-purple-950/80 -translate-y-1/2 -z-10 rounded-full" />
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 -translate-y-1/2 -z-10 rounded-full transition-all duration-500"
                    style={{ width: signupStep === 1 ? "0%" : signupStep === 2 ? "50%" : "100%" }}
                  />

                  {/* Step 1 Circle */}
                  <button 
                    type="button"
                    onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(1); }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all cursor-pointer ${
                      signupStep >= 1 
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-fuchsia-400/50" 
                        : "bg-[#080312] text-purple-400/60 border border-purple-900/60"
                    }`}
                  >
                    1
                  </button>

                  {/* Step 2 Circle */}
                  <button 
                    type="button"
                    onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(2); }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all cursor-pointer ${
                      signupStep >= 2 
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-fuchsia-400/50" 
                        : "bg-[#080312] text-purple-400/60 border border-purple-900/60"
                    }`}
                  >
                    2
                  </button>

                  {/* Step 3 Circle */}
                  <button 
                    type="button"
                    onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(3); }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all cursor-pointer ${
                      signupStep === 3 
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-fuchsia-400/50" 
                        : "bg-[#080312] text-purple-400/60 border border-purple-900/60"
                    }`}
                  >
                    3
                  </button>
                </div>

                <div className="flex justify-between text-[11px] font-bold text-purple-300/70 uppercase tracking-wider px-1">
                  <button type="button" onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(1); }} className={`cursor-pointer hover:text-fuchsia-200 transition-colors ${signupStep === 1 ? "text-fuchsia-300" : ""}`}>1. Student Details</button>
                  <button type="button" onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(2); }} className={`cursor-pointer hover:text-fuchsia-200 transition-colors ${signupStep === 2 ? "text-fuchsia-300" : ""}`}>2. Program Style</button>
                  <button type="button" onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(3); }} className={`cursor-pointer hover:text-fuchsia-200 transition-colors ${signupStep === 3 ? "text-fuchsia-300" : ""}`}>3. Bank Deposit &amp; Slip</button>
                </div>
              </div>

              <form onSubmit={handleSignUp}>
                {/* STEP 1: PERSONAL INFORMATION */}
                {signupStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-4">
                      <h3 className="text-xl font-black uppercase text-white mb-1">Step 1: Student Information</h3>
                      <p className="text-xs text-purple-300/70 font-light">Enter basic personal contact details</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Full Name of Student *
                        </label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                          <input
                            type="text"
                            name="student_name"
                            required
                            value={formData.student_name}
                            onChange={handleChange}
                            className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                            placeholder="e.g. Ama Perera"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Age *
                        </label>
                        <input
                          type="number"
                          name="age"
                          required
                          min="4"
                          max="90"
                          value={formData.age}
                          onChange={handleChange}
                          className="w-full bg-[#080312] border border-purple-900/60 rounded-xl px-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                          placeholder="e.g. 18"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Contact Phone Number *
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className="w-1/3 bg-[#080312] border border-purple-900/60 rounded-xl px-2 py-3.5 text-white text-xs font-medium focus:outline-none focus:border-purple-500/90"
                          >
                            <option value="+94">+94 (LK)</option>
                            <option value="+1">+1 (US)</option>
                            <option value="+44">+44 (UK)</option>
                            <option value="+61">+61 (AU)</option>
                            <option value="+91">+91 (IN)</option>
                            <option value="+971">+971 (UAE)</option>
                          </select>
                          <input
                            type="tel"
                            name="phone"
                            required
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-2/3 bg-[#080312] border border-purple-900/60 rounded-xl px-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                            placeholder="76 340 1285"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                          <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                            placeholder="student@example.com"
                          />
                        </div>
                      </div>
                    </div>

                    {/* PASSWORDS GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Account Password *
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            required
                            minLength={6}
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-10 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                            placeholder="•••••••• (Min 6 chars)"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                          Confirm Password *
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-10 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                            placeholder="•••••••• (Re-enter password)"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white transition-colors"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                        City / Location *
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                        <input
                          type="text"
                          name="location"
                          required
                          value={formData.location}
                          onChange={handleChange}
                          className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                          placeholder="e.g. Battaramulla"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => { setStatus({ type: null, message: "" }); setSignupStep(2); }}
                      className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all transform hover:-translate-y-0.5 shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:shadow-[0_0_40px_rgba(232,121,249,0.7)] flex items-center justify-center gap-2 mt-6 cursor-pointer"
                    >
                      <span>Next: Select Dance Program</span>
                      <ChevronRight className="w-4 h-4 text-fuchsia-300" />
                    </button>
                  </motion.div>
                )}

                {/* STEP 2: DANCE PROGRAM SELECTION */}
                {signupStep === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-bold tracking-widest uppercase mb-2 shadow-[0_0_15px_rgba(168,85,247,0.25)]">
                        <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                        <span>Select Your Program</span>
                      </div>
                      <h3 className="text-xl font-black uppercase text-white mb-1 tracking-tight">Step 2: Choose Dance Program</h3>
                      <p className="text-xs text-purple-300/70 font-light">Select your preferred style and studio branch timetable</p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90">
                          Preferred Dance Style *
                        </label>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-fuchsia-400/90">
                          6 Official Disciplines
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {DANCE_STYLES.map((style) => {
                          const isSelected = formData.preferred_style === style.id;
                          return (
                            <div
                              key={style.id}
                              onClick={() => setFormData({ ...formData, preferred_style: style.id })}
                              className={`relative p-4 rounded-2xl border cursor-pointer transition-all duration-300 group overflow-hidden flex flex-col justify-between ${
                                isSelected
                                  ? "bg-gradient-to-b from-[#240c4a] via-[#180632] to-[#0e021f] border-2 border-fuchsia-400 shadow-[0_0_30px_rgba(232,121,249,0.45)] scale-[1.02]"
                                  : "bg-gradient-to-b from-[#130728]/90 via-[#0d041c]/90 to-[#07020e]/95 border-purple-900/60 hover:border-purple-500/60 hover:bg-[#180932]/90 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_25px_rgba(168,85,247,0.25)] hover:-translate-y-0.5"
                              }`}
                            >
                              {/* Glowing Active Indicator Strip */}
                              {isSelected && (
                                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-purple-400 via-fuchsia-400 to-purple-600 shadow-[0_0_12px_#e879f9]" />
                              )}

                              {/* Card Top: Choreography-Style Badge & Selection Status */}
                              <div className="flex items-center justify-between gap-2 mb-3 pl-1">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border shadow-sm whitespace-nowrap shrink-0 ${style.badgeColor}`}>
                                  {style.badge}
                                </span>
                                {isSelected ? (
                                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-[10px] font-black shadow-[0_0_12px_rgba(232,121,249,0.9)] whitespace-nowrap shrink-0">
                                    <Check className="w-3 h-3 stroke-[3]" />
                                    <span>SELECTED</span>
                                  </div>
                                ) : (
                                  <div className="w-4 h-4 rounded-full border border-purple-700/60 group-hover:border-purple-400/80 transition-colors" />
                                )}
                              </div>

                              {/* Card Middle: Dedicated Vector Icon & Details */}
                              <div className="flex items-start gap-3 mb-3 pl-1">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center p-1.5 bg-gradient-to-br from-purple-950 via-[#180632] to-[#0b0217] border ${
                                  isSelected ? "border-fuchsia-400/80 shadow-[0_0_20px_rgba(232,121,249,0.5)]" : "border-purple-700/50 group-hover:border-purple-400/70"
                                } group-hover:scale-105 transition-all shrink-0`}>
                                  <DanceStyleIcon styleId={style.id} className="w-8 h-8" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h4 className="text-sm font-extrabold text-white group-hover:text-fuchsia-200 transition-colors leading-snug mb-1">
                                    {style.name}
                                  </h4>
                                  <p className="text-[11px] text-purple-200/75 font-light leading-relaxed">
                                    {style.desc}
                                  </p>
                                </div>
                              </div>

                              {/* Card Bottom: Choreography Feature Tags */}
                              <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-purple-900/40 pl-1">
                                {style.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-[9px] font-semibold px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-800/40 text-purple-300"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                        Preferred Branch & Timetable *
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400 pointer-events-none" />
                        <select
                          name="preferred_branch"
                          required
                          value={formData.preferred_branch}
                          onChange={handleChange}
                          className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-8 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all"
                        >
                          <option value="Battaramulla Main Studio - Weekend Morning">Battaramulla Main Studio - Weekend Morning</option>
                          <option value="Battaramulla Main Studio - Weekday Evening">Battaramulla Main Studio - Weekday Evening</option>
                          <option value="Kandy Studio - Saturday Morning">Kandy Studio - Saturday Morning</option>
                          <option value="Galle Studio - Sunday Afternoon">Galle Studio - Sunday Afternoon</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSignupStep(1)}
                        className="py-4 px-6 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-800/60 text-purple-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 hover:border-purple-500/60"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setSignupStep(3)}
                        className="flex-1 py-4 px-8 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:shadow-[0_0_35px_rgba(232,121,249,0.7)] flex items-center justify-center gap-2 border border-fuchsia-400/30"
                      >
                        <span>Next: Bank Deposit & Slip</span>
                        <ChevronRight className="w-4 h-4 text-fuchsia-300" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: PAYMENT & BANK SLIP UPLOAD */}
                {signupStep === 3 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-4">
                      <h3 className="text-xl font-black uppercase text-white mb-1">Step 3: Deposit & Slip Verification</h3>
                      <p className="text-xs text-purple-300/70 font-light">Deposit registration fees & upload bank slip for approval</p>
                    </div>

                    {/* WHATSAPP CONTACT CARD FOR OFFICIAL BANK DETAILS */}
                    <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#072418] via-[#0d3423] to-[#072418] border border-emerald-500/60 shadow-[0_0_30px_rgba(16,185,129,0.22)]">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-emerald-800/50">
                        <div className="flex items-start sm:items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.35)] shrink-0">
                            <MessageCircle className="w-5 h-5 text-emerald-300" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-white font-extrabold text-sm uppercase tracking-wide">
                                Official Bank Deposit Info
                              </h4>
                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                WhatsApp Direct
                              </span>
                            </div>
                            <p className="text-emerald-200/80 text-xs font-light mt-0.5">
                              Request our official academy bank account & batch registration fee via WhatsApp
                            </p>
                          </div>
                        </div>

                        <a
                          href="https://wa.me/94763401285?text=Hello%20RIGA%20Dance%20Academy%2C%20I%20am%20registering%20as%20a%20new%20student%20and%20would%20like%20to%20get%20the%20official%20bank%20account%20details%20for%20my%20registration%20deposit."
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-600 hover:from-emerald-500 hover:to-green-400 text-white font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.45)] hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Get Bank Details on WhatsApp</span>
                        </a>
                      </div>

                      <div className="bg-[#04160f]/80 p-3.5 rounded-xl border border-emerald-800/40 flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0 animate-pulse" />
                        <p className="text-xs text-emerald-200/90 leading-relaxed font-light">
                          <strong className="text-emerald-300 font-bold">Important Notice: </strong> 
                          To verify batch slots and fee schedules for your selected dance style, please message our official administration WhatsApp hotline (<span className="text-white font-semibold font-mono">+94 76 340 1285</span>). Once your deposit or bank transfer is complete, please upload your deposit receipt or enter the reference number below to finalize your registration.
                        </p>
                      </div>
                    </div>

                    {/* SLIP UPLOAD DROPZONE WITH IMAGE PREVIEW */}
                    <div className="p-5 rounded-2xl bg-[#080312] border border-purple-800/60 space-y-4">
                      <div className="flex items-center gap-2 text-fuchsia-300 font-bold text-xs uppercase tracking-wider">
                        <CreditCard className="w-4 h-4 text-fuchsia-400" />
                        Attach Payment Deposit Slip / Reference *
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-purple-200/80 mb-2">
                            Bank Slip Image / PDF *
                          </label>

                          {paymentSlip ? (
                            <div className="relative rounded-xl overflow-hidden border border-purple-500/60 bg-[#120726] p-3 flex items-center justify-between">
                              <div className="flex items-center gap-3 truncate">
                                {paymentSlip.startsWith("data:image") ? (
                                  <div className="relative w-10 h-10 shrink-0">
                                    <Image src={paymentSlip} alt="Slip Preview" fill className="object-cover rounded-lg border border-purple-800" unoptimized />
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 bg-purple-950 rounded-lg flex items-center justify-center text-fuchsia-400">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                )}
                                <div className="truncate">
                                  <span className="text-xs font-bold text-white truncate block">{paymentSlipName}</span>
                                  <span className="text-[10px] text-green-400 font-semibold">Ready to upload</span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handleRemoveSlip}
                                className="p-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-400 border border-red-800/60 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-purple-800/80 rounded-2xl cursor-pointer hover:border-fuchsia-500/80 hover:bg-purple-950/20 transition-all text-center group">
                              <Upload className="w-6 h-6 text-fuchsia-400 mb-1.5 group-hover:scale-110 transition-transform" />
                              <span className="text-xs text-purple-200 font-bold mb-0.5">
                                Drag & Drop or Click to Upload Slip
                              </span>
                              <span className="text-[10px] text-purple-400/60">Supports PNG, JPG, JPEG, PDF</span>
                              <input type="file" accept="image/*,.pdf" onChange={handleFileUpload} className="hidden" />
                            </label>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-purple-200/80 mb-2">
                            Transaction Reference Number
                          </label>
                          <input
                            type="text"
                            name="transaction_ref"
                            value={formData.transaction_ref}
                            onChange={handleChange}
                            className="w-full bg-[#120726] border border-purple-900/60 rounded-xl px-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 placeholder:text-purple-400/40"
                            placeholder="e.g. REF-80029384"
                          />
                          <span className="text-[10px] text-purple-300/50 mt-1 block">Optional if bank slip image is attached above</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSignupStep(2)}
                        className="py-4 px-6 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-800/60 text-purple-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={signupLoading}
                        className="flex-1 py-4 px-8 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all transform hover:-translate-y-0.5 shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:shadow-[0_0_45px_rgba(232,121,249,0.8)] border border-fuchsia-400/40 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {signupLoading ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white" />
                        ) : (
                          <>
                            <span>Submit Registration & Bank Slip</span>
                            <Send className="w-4 h-4 text-fuchsia-300" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </form>
            </div>
          )}
        </motion.div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 sm:backdrop-blur-md p-3 sm:p-4 flex items-center justify-center min-h-[100dvh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-[#120726] border border-purple-800/80 p-5 sm:p-8 rounded-3xl max-w-md w-full shadow-[0_0_60px_rgba(168,85,247,0.35)] relative overflow-hidden my-auto max-h-[94vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="absolute top-4 right-4 p-2 text-purple-400 hover:text-white rounded-full hover:bg-purple-900/40 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-900/60 border border-purple-700/60 flex items-center justify-center mx-auto mb-3 shadow-[0_0_20px_rgba(168,85,247,0.4)]">
                  <Lock className="w-6 h-6 text-fuchsia-400" />
                </div>
                <h3 className="text-xl font-black uppercase text-white mb-1">Reset Password</h3>
                <p className="text-xs text-purple-300/70 font-light">
                  Enter your registered email address and we will send you a password reset link.
                </p>
              </div>

              {/* Reset Alert Message inside modal */}
              {resetMessage.type && (
                <div
                  className={`mb-4 p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-medium ${
                    resetMessage.type === "success"
                      ? "bg-green-950/80 border border-green-500/50 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                      : "bg-red-950/80 border border-red-500/50 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                  }`}
                >
                  {resetMessage.type === "success" ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-green-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                  )}
                  <p className="leading-relaxed">{resetMessage.message}</p>
                </div>
              )}

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/90 mb-2">
                    Registered Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fuchsia-400" />
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-[#080312] border border-purple-900/60 rounded-xl pl-10 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500/90 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder:text-purple-400/40"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_0_25px_rgba(168,85,247,0.5)] border border-fuchsia-400/40 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                >
                  {resetLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                  ) : (
                    <span>Send Password Reset Link</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-2 text-xs text-purple-300/80 hover:text-white transition-colors text-center font-medium"
                >
                  Cancel & Back to Sign In
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TWO-FACTOR AUTHENTICATION (2FA) OTP MODAL */}
      <AnimatePresence>
        {showTwoFactorModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 sm:backdrop-blur-md p-3 sm:p-4 flex items-center justify-center min-h-[100dvh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-[#0e041d] border border-purple-500/60 p-5 sm:p-8 rounded-3xl max-w-md w-full shadow-[0_0_80px_rgba(168,85,247,0.4)] relative overflow-hidden my-auto max-h-[94vh] overflow-y-auto"
            >
              {/* Subtle ambient lighting */}
              <div className="absolute -top-20 -right-20 w-44 h-44 bg-purple-600/25 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-fuchsia-600/20 rounded-full blur-2xl pointer-events-none" />

              {/* Close Button */}
              <button
                type="button"
                onClick={handleCancelTwoFactor}
                className="absolute top-4 right-4 p-2 text-purple-400 hover:text-white rounded-full hover:bg-purple-900/40 transition-colors"
                title="Cancel"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-800/80 to-fuchsia-900/80 border border-purple-400/60 flex items-center justify-center mx-auto mb-3.5 shadow-[0_0_30px_rgba(168,85,247,0.6)]">
                  <ShieldCheck className="w-7 h-7 text-fuchsia-300" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight mb-1">
                  Security Verification
                </h3>
                <p className="text-xs text-purple-200/80 font-light leading-relaxed">
                  We sent a 6-digit verification code to
                </p>
                <div className="inline-block mt-1 px-3 py-1 rounded-full bg-purple-950/90 border border-purple-600/40 text-purple-200 font-bold text-xs tracking-wide break-all max-w-full">
                  {twoFactorEmail}
                </div>
              </div>

              {/* 2FA Alert Status */}
              {twoFactorMessage.type && (
                <div
                  className={`mb-4 p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-medium relative z-10 ${
                    twoFactorMessage.type === "success"
                      ? "bg-green-950/80 border border-green-500/50 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                      : "bg-red-950/80 border border-red-500/50 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                  }`}
                >
                  {twoFactorMessage.type === "success" ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-green-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                  )}
                  <p className="leading-relaxed">{twoFactorMessage.message}</p>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="relative z-10">
                {/* 6 Digit OTP Inputs */}
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5 my-6">
                  {twoFactorOtp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      pattern="[0-9]*"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-full h-12 sm:h-14 text-center text-xl sm:text-2xl font-black text-white bg-[#06010e] border border-purple-700/60 rounded-xl focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all font-mono"
                    />
                  ))}
                </div>

                {/* Verify Button */}
                <button
                  type="submit"
                  disabled={twoFactorLoading || twoFactorOtp.join("").length !== 6}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(168,85,247,0.5)] border border-fuchsia-400/40 disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {twoFactorLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                  ) : (
                    <span>Verify & Continue</span>
                  )}
                </button>

                {/* Resend Code Action */}
                <div className="mt-4 flex items-center justify-between text-xs text-purple-300/80">
                  <span className="font-light">Didn&apos;t get the code?</span>
                  {resendCountdown > 0 ? (
                    <span className="text-purple-400 font-semibold">Resend in {resendCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      disabled={twoFactorSending}
                      onClick={() => triggerSendOtp(twoFactorEmail, twoFactorName)}
                      className="text-fuchsia-300 hover:text-white font-bold flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${twoFactorSending ? "animate-spin" : ""}`} />
                      <span>Resend Code</span>
                    </button>
                  )}
                </div>

                {/* Cancel Button */}
                <button
                  type="button"
                  onClick={handleCancelTwoFactor}
                  className="w-full mt-3 py-2 text-xs text-purple-400/70 hover:text-white transition-colors text-center font-medium"
                >
                  Cancel & Return to Sign In
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
