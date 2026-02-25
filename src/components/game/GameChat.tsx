import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ChatMessage {
  id: string;
  username: string;
  text: string;
  timestamp: number;
}

interface GameChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  username: string;
}

export function GameChat({ messages, onSendMessage, username }: GameChatProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <MessageCircle className="w-4 h-4 text-primary" />
        <span className="text-sm font-display font-semibold text-foreground">Chat</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-sm ${msg.username === username ? 'text-right' : ''}`}
            >
              <span className="font-mono text-xs text-primary">{msg.username}</span>
              <div className={`
                inline-block mt-0.5 px-3 py-1.5 rounded-lg max-w-[85%]
                ${msg.username === username ? 'bg-primary/20 text-foreground ml-auto' : 'bg-secondary text-secondary-foreground'}
              `}>
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">Hali xabar yo'q...</p>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 p-3 border-t border-border">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Xabar yozing..."
          className="bg-secondary border-border text-sm"
        />
        <Button size="icon" onClick={handleSend} className="shrink-0">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
