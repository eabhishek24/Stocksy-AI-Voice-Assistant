import { useState, useEffect, useRef } from "react";

const questions = [
  {
    id: "name",
    label: "What's your full name?",
    type: "text",
    placeholder: "e.g. Abhishek Dubey",
    icon: "User",
  },
  {
    id: "age",
    label: "How old are you?",
    type: "number",
    placeholder: "e.g. 25",
    icon: "Birthday Cake",
  },
  {
    id: "profession",
    label: "Are you a working professional?",
    type: "select",
    options: [
      { value: "", label: "Select your status..." },
      { value: "Working Professional", label: "Working Professional" },
      { value: "Student", label: "Student" },
      { value: "Self Employed", label: "Self Employed" },
      { value: "Other", label: "Other" },
    ],
    icon: "Briefcase",
  },
  {
    id: "maritalStatus",
    label: "What's your marital status?",
    type: "select",
    options: [
      { value: "", label: "Select..." },
      { value: "Married", label: "Married" },
      { value: "Single", label: "Single" },
      { value: "Prefer not to say", label: "Prefer not to say" },
    ],
    icon: "Two Hearts",
  },
];

export default function UserQuiz({ onSubmit }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "",
    age: "",
    profession: "",
    maritalStatus: "",
  });
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const q = questions[step];
  const progress = ((step + 1) / questions.length) * 100;

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, [step]);

  const handleChange = (value) => {
    setForm((p) => ({ ...p, [q.id]: value }));
    if (error) setError("");
  };

  const validate = (value, id) => {
    if (!value || (typeof value === "string" && value.trim() === "")) {
      return "This field is required";
    }
    if (id === "age") {
      const n = Number(value);
      if (isNaN(n) || n < 18 || n > 100) return "Please enter a valid age (18–100)";
    }
    return "";
  };

  const next = () => {
    const err = validate(form[q.id], q.id);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    if (step < questions.length - 1) setStep(step + 1);
    else onSubmit(form);
  };

  const back = () => {
    if (step > 0) {
      setError("");
      setStep(step - 1);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !error) {
      e.preventDefault();
      next();
    }
  };

  return (
    <div className="quiz-container">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="header">
        <div className="icon">{q.icon}</div>
        <h1 className="title">Welcome to Zerodha AI</h1>
        <p className="subtitle">
          Question {step + 1} of {questions.length}
        </p>
      </div>

      <div className="question-container">
        <label className="question-label">{q.label}</label>

        {q.type === "text" && (
          <input
            ref={inputRef}
            type="text"
            value={form[q.id]}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={onKey}
            className="input-field"
            placeholder={q.placeholder}
          />
        )}

        {q.type === "number" && (
          <input
            ref={inputRef}
            type="number"
            value={form[q.id]}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={onKey}
            className="input-field"
            placeholder={q.placeholder}
            min="18"
            max="100"
          />
        )}

        {q.type === "select" && (
          <select
            ref={inputRef}
            value={form[q.id]}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={onKey}
            className="select-field"
          >
            {q.options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.value === ""}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {error && <p className="error-message">{error}</p>}
      </div>

      <div className="button-group">
        {step > 0 && (
          <button onClick={back} className="btn btn-back">
            Back
          </button>
        )}
        <button
          onClick={next}
          className={step === 0 ? "btn btn-next full-width" : "btn btn-next"}
        >
          {step === questions.length - 1 ? "Continue to Alex" : "Next"}
        </button>
      </div>

      <div className="progress-dots">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`dot ${i === step ? "active" : i < step ? "completed" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}