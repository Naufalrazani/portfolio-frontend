import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import {
  listContactMessages,
  getContactMessageById,
  markContactMessageAsRead,
} from "../../services/api/contact-messages.api";
import { formatDateRange } from "../../utils/date";

function formatDateTime(isoString) {
  return formatDateRange(isoString, null);
}

export default function AdminMessagesPage() {
  const { token, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const abortRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await listContactMessages({ token, signal: controller.signal });
        if (!controller.signal.aborted) setMessages(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        handleAuthError(err, logout);
        if (!(err instanceof Error && err.name === "AbortError")) {
          setError("Failed to load messages. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [token, logout, retryKey]);

  const handleSelectMessage = useCallback(
    async (message) => {
      setIsLoadingDetail(true);
      try {
        const detail = await getContactMessageById(message.id, { token });

        if (!message.isRead) {
          const updated = await markContactMessageAsRead(message.id, { token });
          setMessages((prev) =>
            prev.map((m) => (m.id === message.id ? updated : m)),
          );
          setSelectedMessage(updated);
        } else {
          setSelectedMessage(detail);
        }
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) {
          setError("Failed to load message detail.");
        }
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [token, logout],
  );

  const handleCloseDetail = useCallback(() => {
    setSelectedMessage(null);
  }, []);

  const unreadMessages = messages.filter((m) => !m.isRead);
  const readMessages = messages.filter((m) => m.isRead);

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Messages
        </h1>
        <div className="py-8 text-xs text-muted">Loading messages...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Messages
        </h1>
        <div className="py-8 text-xs text-error" role="alert">
          {error}
        </div>
        <button
          type="button"
          onClick={() => setRetryKey((k) => k + 1)}
          className="text-xs text-primary hover:text-primary-dark"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <div className="flex-1">
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Messages
        </h1>
        <p className="mb-6 text-sm text-muted/70">
          {messages.length === 0
            ? "No messages yet."
            : `${messages.length} message${messages.length !== 1 ? "s" : ""}`}
        </p>

        {messages.length > 0 && (
          <div>
            {unreadMessages.length > 0 && (
              <div className="mb-6">
                <h2 className="mb-3 text-[10px] font-semibold tracking-widest uppercase text-primary">
                  Unread
                </h2>
                <ul className="flex flex-col">
                  {unreadMessages.map((message) => (
                    <li key={message.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectMessage(message)}
                        className="w-full border-t border-border py-4 text-left transition-colors hover:bg-surface"
                      >
                        <div className="mb-0.5 flex items-baseline gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {message.name}
                          </span>
                          <span className="text-xs text-muted/60">
                            {message.email}
                          </span>
                        </div>
                        {message.subject && (
                          <p className="mb-0.5 text-xs text-muted">
                            {message.subject}
                          </p>
                        )}
                        <p className="mb-1 line-clamp-1 text-xs text-muted/70">
                          {message.message}
                        </p>
                        <time className="text-[10px] text-muted/50">
                          {formatDateTime(message.createdAt)}
                        </time>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {readMessages.length > 0 && (
              <div>
                <h2 className="mb-3 text-[10px] font-semibold tracking-widest uppercase text-muted">
                  Read
                </h2>
                <ul className="flex flex-col">
                  {readMessages.map((message) => (
                    <li key={message.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectMessage(message)}
                        className="w-full border-t border-border py-4 text-left transition-colors hover:bg-surface"
                      >
                        <div className="mb-0.5 flex items-baseline gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {message.name}
                          </span>
                          <span className="text-xs text-muted/60">
                            {message.email}
                          </span>
                        </div>
                        {message.subject && (
                          <p className="mb-0.5 text-xs text-muted">
                            {message.subject}
                          </p>
                        )}
                        <p className="mb-1 line-clamp-1 text-xs text-muted/70">
                          {message.message}
                        </p>
                        <time className="text-[10px] text-muted/50">
                          {formatDateTime(message.createdAt)}
                        </time>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedMessage && (
        <div className="w-full lg:w-96 lg:shrink-0">
          <div className="sticky top-6 border-t border-border pt-6 lg:border-t-0 lg:pt-0">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-muted">
                Message
              </h2>
              <button
                type="button"
                onClick={handleCloseDetail}
                className="text-xs text-muted/60 transition-colors hover:text-foreground"
              >
                Close
              </button>
            </div>

            {isLoadingDetail ? (
              <div className="py-4 text-xs text-muted">Loading...</div>
            ) : (
              <div>
                <div className="mb-4 border-t border-border pt-4">
                  <div className="mb-0.5 text-sm font-medium text-foreground">
                    {selectedMessage.name}
                  </div>
                  <div className="text-xs text-muted/70">
                    {selectedMessage.email}
                  </div>
                  {selectedMessage.subject && (
                    <div className="mt-2 text-xs text-muted">
                      {selectedMessage.subject}
                    </div>
                  )}
                </div>

                <div className="mb-4 border-t border-border pt-4">
                   <p className="whitespace-pre-wrap break-words text-sm text-foreground/80">
                    {selectedMessage.message}
                  </p>
                </div>

                <div className="border-t border-border pt-4">
                  <time className="text-[10px] text-muted/50">
                    {formatDateTime(selectedMessage.createdAt)}
                  </time>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
