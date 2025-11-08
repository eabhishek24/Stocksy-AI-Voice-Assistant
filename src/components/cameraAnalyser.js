import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";
import * as faceapi from "face-api.js";

// 🧠 Exported helper to capture photo (used by VoiceAssistant)
export function captureUserPhoto(ref) {
  if (!ref?.current) return null;
  return ref.current.getScreenshot(); // returns a base64 PNG string
}

export default function CameraAnalyzer({ onEmotionData, webcamRef }) {
  const localRef = useRef(null);
  const camRef = webcamRef || localRef; // ✅ allows external ref access if provided

  const [initialized, setInitialized] = useState(false);
  const [emotion, setEmotion] = useState("neutral");
  const [confidence, setConfidence] = useState(0);

  // 🧠 Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);
      setInitialized(true);
    };
    loadModels();
  }, []);

  // 🎯 Analyze face every 2 seconds
  useEffect(() => {
    if (!initialized) return;

    const analyze = async () => {
      const video = camRef.current?.video;
      if (video && video.readyState === 4) {
        const detections = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections?.expressions) {
          const expressions = detections.expressions;
          const topEmotion = Object.keys(expressions).reduce((a, b) =>
            expressions[a] > expressions[b] ? a : b
          );

          const confidenceScore = parseFloat(expressions[topEmotion]).toFixed(2);
          setEmotion(topEmotion);
          setConfidence(confidenceScore);

          onEmotionData?.({
            emotion: topEmotion,
            confidence: confidenceScore,
          });
        }
      }
    };

    const interval = setInterval(analyze, 2000);
    return () => clearInterval(interval);
  }, [initialized]);

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "20px",
      }}
    >
      <h3>📸 Emotion Analysis (Live)</h3>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Webcam
          ref={camRef}
          audio={false}
          mirrored
          screenshotFormat="image/jpeg"
          screenshotQuality={1}            // <-- crisp
          videoConstraints={{ width: 640, height: 480 }}  // <-- higher res feed
          style={{ width: 300, height: 230, borderRadius: "12px", border: "3px solid #2563eb", marginBottom: "10px" }}
        />
        <p>
          <b>Emotion:</b> {emotion} | <b>Confidence:</b> {confidence}
        </p>
      </div>
    </div>
  );
}
