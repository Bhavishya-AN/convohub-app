"use client";

import { useState, useRef, useEffect } from "react";
import { usePlaygroundMessages, useSendPlaygroundMessage } from "@/lib/queries";
import { ChatMessageSkeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import { Send, Loader2, MessageSquare, Bot, User } from "lucide-react";
import { ChatMessage } from "@/lib/types";

function Message({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isUser ? "bg-indigo-600" : "bg-gray-700"}`}>
        {isUser ? <User size={13} className="text-white" /> : <Bot size={13} className="text-gray-300" />}
      </div>
      <div
        className={`max-w-[75%] min-w-0 rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-indigo-600 text-white rounded-tr-sm"
            : "bg-gray-800 text-gray-200 rounded-tl-sm"
        }`}
      >
        {msg.content}
        <p className={`text-xs mt-1 ${isUser ? "text-indigo-200" : "text-gray-500"}`}>
          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  );
}

export default function PlaygroundPage({ params }: { params: { id: string } }) {
  const { data, isLoading, isError, error, refetch } = usePlaygroundMessages(params.id);
  const send = useSendPlaygroundMessage(params.id);

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data, send.isPending]);

  async function handleSend() {
    const content = input.trim();
    if (!content || send.isPending) return;
    setInput("");
    textareaRef.current?.focus();
    try {
      await send.mutateAsync(content);
    } catch {
      // shown via send.isError
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-full" style={{ height: "calc(100vh - 130px)" }}>
      {/* Header */}
      <div className="px-5 lg:px-7 py-4 border-b border-gray-800">
        <h2 className="text-base font-bold text-white">Chat Playground</h2>
        <p className="text-xs text-gray-400 mt-0.5">Test your chat API in real time</p>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-5 lg:px-7 py-4">
        {isLoading && (
          <div className="space-y-4">
            <ChatMessageSkeleton align="left" />
            <ChatMessageSkeleton align="right" />
            <ChatMessageSkeleton align="left" />
          </div>
        )}

        {isError && (
          <ErrorState
            title="Failed to load messages"
            message={error?.message}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && data!.length === 0 && !send.isPending && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className="w-14 h-14 rounded-2xl bg-gray-800 flex items-center justify-center mb-4">
              <MessageSquare size={22} className="text-gray-500" />
            </div>
            <p className="text-sm font-medium text-white mb-1">Start a conversation</p>
            <p className="text-xs text-gray-400">Send a message to test your chat API</p>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-3 max-w-2xl mx-auto">
            {data!.map((msg) => <Message key={msg.id} msg={msg} />)}
            {send.isPending && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
                  <Bot size={13} className="text-gray-300" />
                </div>
                <div className="bg-gray-800 rounded-2xl rounded-tl-sm px-3.5 py-3 flex gap-1 items-center">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Send error */}
      {send.isError && (
        <div className="px-5 lg:px-7 py-2 text-xs text-red-400 bg-red-500/10 border-t border-red-500/20">
          Failed to send: {send.error?.message ?? "Unknown error"}
        </div>
      )}

      {/* Input */}
      <div className="px-5 lg:px-7 py-4 border-t border-gray-800">
        <div className="flex gap-2.5 max-w-2xl mx-auto">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message… (Enter to send)"
            rows={1}
            className="flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 resize-none transition-colors"
            style={{ maxHeight: 120, overflowY: "auto" }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || send.isPending}
            className="shrink-0 w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors self-end"
            title="Send message"
          >
            {send.isPending ? <Loader2 size={15} className="animate-spin text-white" /> : <Send size={15} className="text-white" />}
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center max-w-2xl mx-auto">Shift+Enter for new line · Enter to send</p>
      </div>
    </div>
  );
}
