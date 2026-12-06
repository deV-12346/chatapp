"use client";

import React, { memo, RefObject, useEffect, useRef, useState } from "react";

import {
  Message,
  Contact,
  AVATAR_COLORS,
  formatTime,
  formatDateDivider,
} from "../types";

interface MessageListProps {
  typing: boolean;
  messages: Message[];
  contact: Contact | null;
  colorIndex: number;
  currentUserId: number | undefined;
  isJoining: boolean;
  isLoading: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  loadMore: boolean;
  onLoadMore: () => void;
   onLoadMoreComplete:()=>void
}

function MessageList({
  typing,
  messages,
  contact,
  colorIndex,
  currentUserId,
  isJoining,
  isLoading,
  bottomRef,
  loadMore,
  onLoadMore,
   onLoadMoreComplete
}: MessageListProps) {
  const avatarColor = AVATAR_COLORS[colorIndex % AVATAR_COLORS.length];
  console.log("message list re redner ")
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);

  const prevLengthRef = useRef(0);
  const prevScrollHeightRef = useRef(0);
  const isInitialLoadRef = useRef(true);
  const isPrependingRef = useRef(false);
  const isAutoScrollingRef = useRef(false);

  const [previewMedia, setPreviewMedia] = useState<{
    url: string;
    type: string;
  } | null>(null);

  // Initial scroll bottom
  useEffect(() => {
    if (isJoining || !messages.length) return;

    if (isInitialLoadRef.current) {
      const container = scrollContainerRef.current;

      if (container) {
        container.scrollTop = container.scrollHeight;
      }

      isInitialLoadRef.current = false;
      prevLengthRef.current = messages.length;
    }
  }, [isJoining, messages.length]);

  // Reset refs on conversation change
  useEffect(() => {
    isInitialLoadRef.current = true;
    isPrependingRef.current = false;
    prevLengthRef.current = 0;
    prevScrollHeightRef.current = 0;
  }, [contact?.u_id]);

  // Scroll logic
  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container || isInitialLoadRef.current) return;

    const newLength = messages.length;
    const oldLength = prevLengthRef.current;

    // prepend restore
    if (isPrependingRef.current) {
      const oldScrollHeight = prevScrollHeightRef.current;

   requestAnimationFrame(() => {
    const newScrollHeight = container.scrollHeight;
   const diff = newScrollHeight - oldScrollHeight;

    if (diff > 0) {
    container.scrollTop += diff;
    }

    isPrependingRef.current = false;

    onLoadMoreComplete(); // ← add this

    prevLengthRef.current = newLength;
   });;

    return; 
    }

    // new message
    if (newLength > oldLength) {
      const lastMsg = messages[newLength - 1];

      const isMine = lastMsg?.sender_id === currentUserId;

      requestAnimationFrame(() => {
        if (isMine) {
          isAutoScrollingRef.current = true;

          container.scrollTo({
            top: container.scrollHeight,
            behavior: "auto",
          });

          setTimeout(() => {
            isAutoScrollingRef.current = false;
          }, 300);

          return;
        }

        const distFromBottom =
          container.scrollHeight - container.scrollTop - container.clientHeight;

        const isNearBottom = distFromBottom < 300;

        if (isNearBottom) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: "smooth",
          });
        }
      });
    }

    prevLengthRef.current = newLength;
  }, [messages.length, currentUserId]);
  
  // Scroll after media load
  const scrollToBottom = () => {
    const container = scrollContainerRef.current;

    if (!container) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    });
  };

  // Load more
  useEffect(() => {
    const sentinel = topSentinelRef.current;
    const container = scrollContainerRef.current;

    if (!sentinel || !container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          loadMore &&
          !isPrependingRef.current &&
          !isAutoScrollingRef.current
        ) {
          prevScrollHeightRef.current = container.scrollHeight;

          isPrependingRef.current = true;

          onLoadMore();
        }
      },
      {
        root: container,
        threshold: 0.1,
        rootMargin: "100px 0px 0px 0px",
      },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [loadMore, onLoadMore]);

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto h-full bg-slate-50 scroll-smooth"
    >
      <div className="max-w-3xl mx-auto px-3 md:px-6 py-4 md:py-6 flex flex-col min-h-full">
        {/* top sentinel */}
        <div ref={topSentinelRef} className="h-[1px]" />

        {/* load more */}
        {loadMore && messages.length > 0 && (
          <div className="flex justify-center py-3">
            <div className="w-5 h-5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
          </div>
        )}

        {/* joining */}
        {isJoining && (
          <div className="flex justify-center py-16">
            <div className="w-6 h-6 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
          </div>
        )}

        {/* messages */}
        {!isJoining &&
          messages.map((msg, i) => {
            const isMe = msg.sender_id === currentUserId;

            const prevMsg = messages[i - 1];
            const nextMsg = messages[i + 1];

            const isFirstInGroup =
              !prevMsg || prevMsg.sender_id !== msg.sender_id;

            const isLastInGroup =
              !nextMsg || nextMsg.sender_id !== msg.sender_id;

            const showDivider =
              !prevMsg ||
              formatDateDivider(msg.created_at) !==
                formatDateDivider(prevMsg.created_at);

            return (
              <React.Fragment key={msg.msg_id}>
                {/* date divider */}
                {showDivider && (
                  <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 h-px bg-slate-200" />

                    <span className="text-[11px] font-medium px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-400">
                      {formatDateDivider(msg.created_at)}
                    </span>

                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                )}

                {/* message row */}
                <div
                  className={`flex items-end gap-2.5 ${
                    isMe ? "flex-row-reverse" : "flex-row"
                  }`}
                  style={{
                    marginTop: isFirstInGroup ? 16 : 2,
                  }}
                >
                  {/* avatar */}
                  <div className="w-8 shrink-0">
                    {!isMe &&
                      isLastInGroup &&
                      (contact?.profile_picture ? (
                        <img
                          src={contact.profile_picture}
                          alt={contact.username}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white text-xs font-semibold`}
                        >
                          {contact?.username?.[0]?.toUpperCase()}
                        </div>
                      ))}
                  </div>

                  {/* bubble */}
                  <div
                    className={`flex flex-col gap-1 ${
                      isMe ? "items-end" : "items-start"
                    }`}
                    style={{ maxWidth: "62%" }}
                  >
                    {!isMe && isFirstInGroup && (
                      <span className="text-[11px] font-semibold text-slate-500 px-1">
                        {contact?.username}
                      </span>
                    )}

                    {/* media */}
                    {(msg.media?.length ?? 0) > 0 && (
                      <div className="flex flex-col gap-4">
                        {msg.media?.map((media, index) => (
                          <div
                            key={media.id || index}
                            className={`
                              overflow-hidden
                              max-w-[280px]
                              border
                              p-1.5
                              shadow-sm
                              ${
                                isMe
                                  ? "bg-indigo-500/10 border-indigo-200"
                                  : "bg-white border-slate-200"
                              }
                            `}
                            style={{
                              borderRadius: isMe
                                ? `${
                                    isFirstInGroup ? "18px" : "10px"
                                  } 4px 18px ${isLastInGroup ? "18px" : "10px"}`
                                : `4px ${isFirstInGroup ? "18px" : "10px"} ${
                                    isLastInGroup ? "18px" : "10px"
                                  } 18px`,
                            }}
                          >
                            {/* video */}
                            {media.type === "video" ? (
                              <video
                                src={media.url}
                                controls
                                onLoadedMetadata={scrollToBottom}
                                onClick={() =>
                                  setPreviewMedia({
                                    url: media.url,
                                    type: media.type,
                                  })
                                }
                                className="
                                  w-full
                                  max-h-[320px]
                                  rounded-xl
                                  bg-black
                                  cursor-pointer
                                "
                              />
                            ) : media.type === "audio" ? (
                              /* audio */
                              <div
                                className={`
                                  flex items-center gap-3
                                  rounded-xl
                                  px-3 py-3
                                  border
                                  ${
                                    isMe
                                      ? "bg-indigo-500 text-white border-indigo-400"
                                      : "bg-slate-100 border-slate-200"
                                  }
                                `}
                              >
                                <div className="text-xl shrink-0">🎵</div>

                                <audio
                                  controls
                                  src={media.url}
                                  onLoadedMetadata={scrollToBottom}
                                  className="w-full h-10"
                                />
                              </div>
                            ) : (
                              /* image */
                              <img
                                src={media.url}
                                alt="media"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onLoad={scrollToBottom}
                                onClick={() =>
                                  setPreviewMedia({
                                    url: media.url,
                                    type: media.type,
                                  })
                                }
                                className="
                                  w-full
                                  max-h-[320px]
                                  object-cover
                                  rounded-xl
                                  cursor-pointer
                                  transition-transform
                                  duration-200
                                  hover:scale-[1.01]
                                "
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* text */}
                    {msg.content && (
                      <div
                        className={`
                        px-4 py-2.5
                        text-sm leading-relaxed
                        break-words
                        shadow-sm
                        ${
                          isMe
                            ? "bg-indigo-500 text-white"
                            : "bg-white text-slate-800"
                        }
                      `}
                        style={{
                          borderRadius: isMe
                            ? `${isFirstInGroup ? "18px" : "10px"} 4px 18px ${
                                isLastInGroup ? "18px" : "10px"
                              }`
                            : `4px ${isFirstInGroup ? "18px" : "10px"} ${
                                isLastInGroup ? "18px" : "10px"
                              } 18px`,
                        }}
                      >
                        {msg.content}
                      </div>
                    )}

                    {/* time */}
                    {isLastInGroup && (
                      <div
                        className={`flex items-center gap-1 px-1 ${
                          isMe ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        <span className="text-[10px] text-slate-400">
                          {formatTime(msg.created_at)}
                        </span>

                        {isMe && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-3 h-3"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={
                              msg.status === "seen" ? "#6366f1" : "#94a3b8"
                            }
                            strokeWidth={2.5}
                          >
                            {msg.status === "seen" ? (
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.5 12.75l4 4 9-9M2 12.75l4 4"
                              />
                            ) : (
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.5 12.75l4 4 9-9"
                              />
                            )}
                          </svg>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}

        {/* typing */}
        {typing && (
          <div className="flex items-end gap-2.5 mt-4">
            {/* <div className="w-8 h-8 rounded-full bg-slate-900" /> */}
             <div className="w-8 shrink-0">
                      {contact?.profile_picture ? (
                        <img
                          src={contact.profile_picture}
                          alt={contact.username}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white text-xs font-semibold`}
                        >
                          {contact?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                  </div>
            <div className="px-4 py-3 rounded-2xl bg-white shadow-sm flex gap-1 items-center">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              <span
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                style={{
                  animationDelay: "150ms",
                }}
              />
              <span
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                style={{
                  animationDelay: "300ms",
                }}
              />
            </div>
          </div>
        )}

        {/* preview modal */}
        {previewMedia && (
          <div
            className="
            fixed inset-0 z-50
            bg-black/80 backdrop-blur-sm
            flex items-center justify-center
            p-4
          "
            onClick={() => setPreviewMedia(null)}
          >
            <button
              className="
              absolute top-5 right-5
              text-white text-4xl
            "
            >
              ×
            </button>

            {previewMedia.type === "video" ? (
              <video
                src={previewMedia.url}
                controls
                autoPlay
                className="
                max-h-[90vh]
                max-w-[90vw]
                rounded-2xl
                bg-black
              "
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <img
                src={previewMedia.url}
                alt="preview"
                className="
                max-h-[90vh]
                max-w-[90vw]
                object-contain
                rounded-2xl
              "
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
export default memo(MessageList)
