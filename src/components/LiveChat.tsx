import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Phone } from "lucide-react";
import { useGtmEvents } from "@/hooks/useGtmEvents";

type Msg = { from: "user" | "bot"; text: string; time: string };

const greetings: Msg[] = [
  { from: "bot", text: "👋 Assalamu Alaikum! Welcome to Upayon.", time: "" },
  {
    from: "bot",
    text: "How can we help you today? You can ask about products, delivery, or your order.",
    time: "",
  },
];

const reply = (text: string): string => {
  const t = text.toLowerCase();

  if (/deliver|shipping|kobe/.test(t))
    return "🚚 We deliver same-day within Dhaka and next-day across Bangladesh. Free delivery on orders above ৳1000!";

  if (/refund|return|ferot/.test(t))
    return "💯 You can request a return within 24 hours of delivery. Check Refund Policy page.";

  if (/payment|bkash|nagad|cod/.test(t))
    return "💳 We accept bKash, Nagad, Card, and Cash on Delivery (COD).";

  if (/order|track|tracking/.test(t))
    return "📦 Track your order anytime from the Track Order page using your order ID.";

  if (/price|cost|koto/.test(t))
    return "💰 Check our shop for live prices and flash deals!";

  return "Thanks for your message! Our team will reply soon. For urgent help call 013-2388-1122 📞";
};

export const LiveChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(greetings);
  const [input, setInput] = useState("");

  const endRef = useRef<HTMLDivElement>(null);

  const { trackEvent } = useGtmEvents();

  // ✅ scroll fix
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  // ✅ chat open tracking
  useEffect(() => {
    if (open) {
      trackEvent("chat_open");
    } else {
      trackEvent("chat_close");
    }
  }, [open]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userText = input;

    setMessages((m) => [...m, { from: "user", text: userText, time: now }]);

    setInput("");

    // ✅ track user message
    trackEvent("chat_message_sent", {
      message: userText,
    });

    setTimeout(() => {
      const botReply = reply(userText);

      setMessages((m) => [
        ...m,
        {
          from: "bot",
          text: botReply,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);

      // optional tracking
      trackEvent("chat_bot_reply", {
        reply: botReply,
      });
    }, 700);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full gradient-hero shadow-hover grid place-items-center text-primary-foreground hover:scale-110 transition-transform"
        aria-label="Live chat"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}

        {!open && (
          <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-secondary border-2 border-background animate-pulse" />
        )}
      </button>

      {/* Chat Box */}
      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm h-[500px] bg-card rounded-2xl shadow-hover border border-border flex flex-col overflow-hidden animate-scale-in origin-bottom-right">
          {/* Header */}
          <div className="gradient-hero text-primary-foreground p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-card/20 grid place-items-center font-bold">
              BC
            </div>

            <div className="flex-1">
              <div className="font-bold">Upayon</div>

              <div className="text-xs opacity-90 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary-glow" />
                Online · Reply within minutes
              </div>
            </div>

            <a
              href="tel:01323881122"
              className="p-2 rounded-full hover:bg-card/20 transition-colors"
              aria-label="Call"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-muted/20">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${
                  m.from === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-sm ${
                    m.from === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-card border border-border rounded-bl-sm"
                  }`}
                >
                  {m.text}

                  {m.time && (
                    <div className="text-[10px] opacity-60 mt-0.5">
                      {m.time}
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={send}
            className="p-3 border-t border-border flex gap-2 bg-card"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message…"
              className="flex-1 h-10 px-4 rounded-full bg-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />

            <button
              type="submit"
              className="h-10 w-10 rounded-full bg-primary text-primary-foreground grid place-items-center hover:bg-primary/90 transition-colors"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

// import { useState, useRef, useEffect } from "react";
// import { MessageCircle, X, Send, Phone } from "lucide-react";

// type Msg = { from: "user" | "bot"; text: string; time: string };

// const greetings: Msg[] = [
//   { from: "bot", text: "👋 Assalamu Alaikum! Welcome to Upayon.", time: "" },
//   { from: "bot", text: "How can we help you today? You can ask about products, delivery, or your order.", time: "" },
// ];

// const reply = (text: string): string => {
//   const t = text.toLowerCase();
//   if (/deliver|shipping|kobe/.test(t)) return "🚚 We deliver same-day within Dhaka and next-day across Bangladesh. Free delivery on orders above ৳1000!";
//   if (/refund|return|ferot/.test(t)) return "💯 No worries! You can request a return within 24 hours of delivery. Visit our Refund Policy page for details.";
//   if (/payment|bkash|nagad|cod/.test(t)) return "💳 We accept bKash, Nagad, Card payment, and Cash on Delivery (COD).";
//   if (/order|track|tracking/.test(t)) return "📦 You can track your order anytime from the Track Order page using your order ID.";
//   if (/price|cost|koto/.test(t)) return "💰 Browse our shop for live prices. We offer the best market rates with regular flash sales!";
//   return "Thanks for your message! Our team will reply shortly. For urgent help, please call us at 013-2388-1122 📞";
// };

// export const LiveChat = () => {
//   const [open, setOpen] = useState(false);
//   const [messages, setMessages] = useState<Msg[]>(greetings);
//   const [input, setInput] = useState("");
//   const endRef = useRef<HTMLDivElement>(null);

//   useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

//   const send = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!input.trim()) return;
//     const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//     setMessages((m) => [...m, { from: "user", text: input, time: now }]);
//     const userText = input;
//     setInput("");
//     setTimeout(() => {
//       setMessages((m) => [...m, { from: "bot", text: reply(userText), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
//     }, 700);
//   };

//   return (
//     <>
//       <button
//         onClick={() => setOpen(!open)}
//         className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full gradient-hero shadow-hover grid place-items-center text-primary-foreground hover:scale-110 transition-transform"
//         aria-label="Live chat"
//       >
//         {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
//         {!open && <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-secondary border-2 border-background animate-pulse" />}
//       </button>

//       {open && (
//         <div className="fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm h-[500px] bg-card rounded-2xl shadow-hover border border-border flex flex-col overflow-hidden animate-scale-in origin-bottom-right">
//           <div className="gradient-hero text-primary-foreground p-4 flex items-center gap-3">
//             <div className="h-10 w-10 rounded-full bg-card/20 grid place-items-center font-bold">BC</div>
//             <div className="flex-1">
//               <div className="font-bold">Upayon</div>
//               <div className="text-xs opacity-90 flex items-center gap-1.5">
//                 <span className="h-1.5 w-1.5 rounded-full bg-secondary-glow" /> Online · Reply within minutes
//               </div>
//             </div>
//             <a href="tel:01323881122" className="p-2 rounded-full hover:bg-card/20 transition-colors" aria-label="Call">
//               <Phone className="h-4 w-4" />
//             </a>
//           </div>

//           <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-muted/20">
//             {messages.map((m, i) => (
//               <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
//                 <div className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-sm ${
//                   m.from === "user"
//                     ? "bg-primary text-primary-foreground rounded-br-sm"
//                     : "bg-card border border-border rounded-bl-sm"
//                 }`}>
//                   {m.text}
//                   {m.time && <div className="text-[10px] opacity-60 mt-0.5">{m.time}</div>}
//                 </div>
//               </div>
//             ))}
//             <div ref={endRef} />
//           </div>

//           <form onSubmit={send} className="p-3 border-t border-border flex gap-2 bg-card">
//             <input
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               placeholder="Type your message…"
//               className="flex-1 h-10 px-4 rounded-full bg-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary"
//             />
//             <button type="submit" className="h-10 w-10 rounded-full bg-primary text-primary-foreground grid place-items-center hover:bg-primary/90 transition-colors" aria-label="Send">
//               <Send className="h-4 w-4" />
//             </button>
//           </form>
//         </div>
//       )}
//     </>
//   );
// };
