import { useState } from "react";
import UserQuiz from "./components/UserQuiz";
import VoiceAssistant from "./components/VoiceAssistant"; // ✅ import Alex here
import "./index.css";

export default function UserQuizPage() {
  const [submitted, setSubmitted] = useState(false);
  const [userData, setUserData] = useState(null);

  const handleSubmit = (formData) => {
    console.log("User Data Submitted:", formData);
    setUserData(formData);
    setSubmitted(true);
  };

  // If quiz submitted, move to Voice Assistant
  if (submitted && userData) {
    return <VoiceAssistant userInfo={userData} />;
  }

  return <UserQuiz onSubmit={handleSubmit} />;
}
