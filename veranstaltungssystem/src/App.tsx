import { useState } from "react";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ user: string; ai: string }[]>([]);

  const sendMessage = async () => {
    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();

    setMessages([...messages, { user: input, ai: data.reply }]);
    setInput("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AI Chat</h1>

      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={sendMessage}>Send</button>

      {messages.map((m, i) => (
        <div key={i}>
          <p>
            <b>You:</b> {m.user}
          </p>
          <p>
            <b>AI:</b> {m.ai}
          </p>
        </div>
      ))}
    </div>
  );
}

export default App;
