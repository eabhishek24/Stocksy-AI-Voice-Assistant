import { useState, useRef, useEffect } from "react";
import generateSessionReport from "../report/sessionReport";
import CameraAnalyzer, { captureUserPhoto } from "./cameraAnalyser"

export default function VoiceAssistant({ userInfo }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [conversation, setConversation] = useState([]);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [emotionData, setEmotionData] = useState({ emotion: "neutral", confidence: 0 });
  const [userPhoto, setUserPhoto] = useState(null);
  const cameraRef = useRef(null);

  const recognitionRef = useRef(null);
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const GROQ_API_KEY = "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";
  const { name, age, profession, maritalStatus } = userInfo || {};

  // 🎙️ Alex introduces himself once when component mounts
  useEffect(() => {
    const intro = `Hello ${name || "there"}, I’m Alex, your Zerodha voice assistant. 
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
                content: `You are Alex, a friendly financial advisor for Zerodha.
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

  const includePhoto = window.confirm("Would you like to include your photo in the report?");
  if (includePhoto) {
    const photo = captureUserPhoto(cameraRef);
    setUserPhoto(photo);
  }

  setSessionEnded(true);
  speak(`Thank you ${name || "Sir"}. It was great assisting you today. I've prepared a summary of our session.`);
};


  const [loading, setLoading] = useState(false);

  const handleDownloadReport = async () => {
  setLoading(true);
  await generateSessionReport(userInfo, conversation, emotionData,userPhoto);
  setLoading(false);
};


  // 🎬 Ended session screen
  if (sessionEnded) {
    return (
      <div
        style={{
          fontFamily: "system-ui",
          textAlign: "center",
          marginTop: 100,
        }}
      >
        <h2>📄 Session Ended</h2>
        <p>Click below to download your personalized Zerodha consultation report.</p>

        <button
          onClick={handleDownloadReport}
          disabled={loading}
          style={{
            marginTop: 20,
            padding: "10px 25px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: loading ? "#94a3b8" : "#2563eb",
            color: "white",
            fontSize: "16px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
        {loading ? "Generating Report..." : "Download Report"}
        </button>
      </div>
    );
  }

  // 🎤 Active session UI
  return (
    <div
      style={{
        fontFamily: "system-ui",
        textAlign: "center",
        marginTop: 80,
      }}
    >
      <h1>🎙️ Alex — Your Zerodha AI Voice Assistant</h1>

      <div style={{ margin: "20px 0" }}>
        <button
          onClick={listening ? stopListening : startListening}
          style={{
            padding: "10px 25px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: listening ? "crimson" : "#4caf50",
            color: "white",
            fontSize: "16px",
            cursor: "pointer",
            marginRight: "10px",
          }}
        >
          {listening ? "Stop Listening" : "Talk to Alex"}
        </button>
        
        <button
          onClick={endSession}
          style={{
            padding: "10px 25px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "#2563eb",
            color: "white",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          End Call
        </button>
      </div>

      <CameraAnalyzer webcamRef={cameraRef} onEmotionData={(data) => setEmotionData(data)} />

      <div
        style={{
          marginTop: "40px",
          textAlign: "left",
          maxWidth: "600px",
          margin: "40px auto",
          border: "1px solid #ccc",
          borderRadius: "12px",
          padding: "20px",
          background: "#f9f9f9",
        }}
      >
        <h3>🗣️ You said:</h3>
        <p>{transcript || "..."}</p>
        <h3>🤖 Alex replied:</h3>
        <p>{response || "..."}</p>
      </div>

      <p style={{ fontSize: 12, opacity: 0.6 }}>
        (Alex is powered by Groq + Web Speech API — no paid key needed 🎉)
      </p>
    </div>
  );
}
