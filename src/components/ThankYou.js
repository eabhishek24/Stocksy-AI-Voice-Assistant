export default function ThankYou({ name }) {
  const firstName = name.split(" ")[0] || "there";
  return (
    <div className="quiz-container">
      <div className="thank-you-screen">
        <div className="icon">Checkmark</div>
        <h1 className="title">Thank You, {firstName}!</h1>
        <p className="subtitle">Alex will be joining you shortly.</p>
      </div>
    </div>
  );
}