import { useState, useRef, useEffect } from "react";
import generateSessionReport from "../report/sessionReport";
import CameraAnalyzer, { captureUserPhoto } from "./cameraAnalyser";
import "./VoiceAssistant.css";

export default function VoiceAssistant({ userInfo }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [conversation, setConversation] = useState([]);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [emotionData, setEmotionData] = useState({
    emotion: "neutral",
    confidence: 0,
  });
  const [userPhoto, setUserPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const cameraRef = useRef(null);
  const recognitionRef = useRef(null);
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const GROQ_API_KEY =
    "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";
  const { name, age, profession, maritalStatus } = userInfo || {};

  // 🎙️ Alex introduces himself once when component mounts
  useEffect(() => {
    const intro = `Hello ${name || "there"}, I’m Alex, your Stocksy AI voice assistant. 
    Since you're a ${age || "young"}-year-old ${profession || "investor"}, 
    how can I help you get closer to your financial goals today?`;
    setResponse(intro);
    speak(intro);
  }, []);

  // 🗣️ Voice output setup
  const speak = (text) => {
    const synth = window.speechSynthesis;
    synth.cancel(); // avoid overlapping speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 1;
    utterance.pitch = 1.05;

    const voices = synth.getVoices();
    const alexVoice =
      voices.find(
        (v) =>
          v.name.toLowerCase().includes("male") ||
          v.name.toLowerCase().includes("alex")
      ) || null;
    if (alexVoice) utterance.voice = alexVoice;

    synth.speak(utterance);
  };

  // 🎧 Start listening
  const startListening = () => {
    if (!SpeechRecognition) {
      alert("SpeechRecognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const userSpeech = event.results[0][0].transcript;
      setTranscript(userSpeech);
      generateAIResponse(userSpeech);
    };

    recognition.onerror = (err) => {
      console.error("Speech recognition error:", err);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  // 💬 Groq API Response
  const generateAIResponse = async (prompt) => {
    try {
      const newMessage = { role: "user", content: prompt };
      const updatedConversation = [...conversation, newMessage];

      setResponse("Alex is thinking...");
      const res = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [
              {
                role: "system",
                content: `You are Alex, a friendly financial advisor for Stocksy AI.
                You’re speaking with ${name || "a user"}, ${age || "N/A"} years old, 
                currently ${maritalStatus || "single"}, and a ${profession || "professional"}.
                Be warm, professional, and end every answer with a guiding question.`,
              },
              ...updatedConversation,
            ],
            temperature: 0.7,
            max_tokens: 512,
          }),
        }
      );

      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content?.trim() ||
        "Sorry, I got no response.";

      const aiMessage = { role: "assistant", content: reply };
      setConversation([...updatedConversation, aiMessage]);

      setResponse(reply);
      speak(reply);
    } catch (err) {
      console.error("Groq API error:", err);
      setResponse("Something went wrong connecting to Groq.");
    }
  };

  // 📞 End session + generate PDF
  const endSession = () => {
    stopListening();

    const includePhoto = window.confirm(
      "Would you like to include your photo in the report?"
    );
    if (includePhoto) {
      const photo = captureUserPhoto(cameraRef);
      setUserPhoto(photo);
    }

    setSessionEnded(true);
    speak(
      `Thank you ${name || "Sir"}. It was great assisting you today. I've prepared a summary of our session.`
    );
  };

  const handleDownloadReport = async () => {
    setLoading(true);
    await generateSessionReport(userInfo, conversation, emotionData, userPhoto);
    setLoading(false);
  };

  // 🎬 Ended session screen
  if (sessionEnded) {
    return (
      <div className="voice-assistant-page">
        <div className="va-glass-card va-session-ended">
          <div className="va-logo-badge" aria-hidden="true">
            <span>Stocksy AI</span>
          </div>

          <div className="va-header">
            <p className="va-tagline">Voice Consultation Wrapped</p>
            <h2 className="va-title">Session Ended</h2>
            <p className="va-subtitle">
              Download your personalized Stocksy AI consultation report to revisit
              Alex’s guidance anytime.
            </p>
          </div>

          <button
            onClick={handleDownloadReport}
            disabled={loading}
            className={`va-button va-button--primary va-button--wide ${
              loading ? "va-button--disabled" : ""
            }`}
          >
            {loading ? "Generating Report..." : "Download Report"}
          </button>
        </div>
      </div>
    );
  }

  // 🎤 Active session UI
  return (
    <div className="voice-assistant-page">
      <div
        className="va-glass-card"
        role="region"
        aria-label="Stocksy AI Voice Assistant session"
      >
        <div className="va-logo-badge" aria-hidden="true">
          <span>Stocksy AI</span>
        </div>

        <header className="va-header">
          <p className="va-tagline">Welcome to Stocksy AI</p>
          <h1 className="va-title">Alex — Your Voice Assistant</h1>
          <p className="va-subtitle">
            Engage in a conversational financial coaching session, powered by live
            sentiment and personalized insights.
          </p>
        </header>

        <div className="va-control-panel">
          <button
            onClick={listening ? stopListening : startListening}
            className={`va-button ${
              listening ? "va-button--listening" : "va-button--primary"
            }`}
          >
            {listening ? "Stop Listening" : "Talk to Alex"}
          </button>

          <button
            onClick={endSession}
            className="va-button va-button--outline"
          >
            End Call
          </button>
        </div>

        <div className="va-layout">
          <div className="va-camera-card">
            <h3 className="va-section-title">Live Emotion Tracking</h3>
            <CameraAnalyzer
              webcamRef={cameraRef}
              onEmotionData={(data) => setEmotionData(data)}
            />
            <div className="va-emotion-chip">
              <span className="va-chip-label">Mood</span>
              <span className="va-chip-value">
                {emotionData.emotion} · {(emotionData.confidence * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="va-chat-card">
            <h3 className="va-section-title">Conversation Feed</h3>

            <div className="va-chat-bubble va-chat-bubble--user">
              <span className="va-chat-label">You said</span>
              <p className="va-chat-text">{transcript || "..."}</p>
            </div>

            <div className="va-chat-bubble va-chat-bubble--assistant">
              <span className="va-chat-label">Alex replied</span>
              <p className="va-chat-text">{response || "..."}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
