/**
 * usePoiseCoach — connects to the local Poise backend WebSocket.
 *
 * Runs independently of the existing STT flow. Listens for the same
 * `speech-detected` Tauri events and routes them to ws://localhost:8000/ws.
 * The backend handles STT + classification + cue generation.
 */
import { useEffect, useRef, useState, useCallback } from "react";
import { listen } from "@tauri-apps/api/event";

export interface PoiseCue {
  headline: string;
  bullets: string[];
  anchor: string;
  question_type: string;
  transcript: string;
}

type BackendState = "disconnected" | "connecting" | "ready" | "processing";

const BACKEND_URL = "ws://localhost:8000/ws";
const RECONNECT_DELAY_MS = 3000;

export function usePoiseCoach() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechUnlistenRef = useRef<(() => void) | null>(null);

  const [state, setState] = useState<BackendState>("disconnected");
  const [currentCue, setCurrentCue] = useState<PoiseCue | null>(null);
  const [lastTranscript, setLastTranscript] = useState("");
  const [isEnabled, setIsEnabled] = useState(false);

  const sendJson = useCallback((payload: object) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setState("connecting");
    const ws = new WebSocket(BACKEND_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setState("ready");
      // Send a ping to confirm the connection
      ws.send(JSON.stringify({ type: "ping" }));
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data as string);
        switch (msg.type) {
          case "cue":
            setCurrentCue({
              headline: msg.headline,
              bullets: msg.bullets,
              anchor: msg.anchor,
              question_type: msg.question_type,
              transcript: msg.transcript,
            });
            setState("ready");
            break;
          case "transcript":
            setLastTranscript(msg.text);
            break;
          case "status":
            if (msg.state === "processing") setState("processing");
            if (msg.state === "idle") setState("ready");
            break;
          case "pong":
            break;
          default:
            break;
        }
      } catch {
        // ignore malformed messages
      }
    };

    ws.onerror = () => {
      setState("disconnected");
    };

    ws.onclose = () => {
      wsRef.current = null;
      setState("disconnected");
      if (isEnabled) {
        // Auto-reconnect while Poise coaching is enabled
        reconnectTimerRef.current = setTimeout(connect, RECONNECT_DELAY_MS);
      }
    };
  }, [isEnabled]);

  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    wsRef.current?.close();
    wsRef.current = null;
    setState("disconnected");
  }, []);

  // Enable/disable the backend connection
  const enable = useCallback(() => {
    setIsEnabled(true);
  }, []);

  const disable = useCallback(() => {
    setIsEnabled(false);
    disconnect();
    setCurrentCue(null);
  }, [disconnect]);

  const dismissCue = useCallback(() => {
    setCurrentCue(null);
  }, []);

  // Connect/disconnect when enabled state changes
  useEffect(() => {
    if (isEnabled) {
      connect();
    } else {
      disconnect();
    }
    return () => {
      disconnect();
    };
  }, [isEnabled]);

  // Listen for speech-detected events when enabled — independent of the existing STT flow
  useEffect(() => {
    if (!isEnabled) {
      speechUnlistenRef.current?.();
      speechUnlistenRef.current = null;
      return;
    }

    let active = true;

    listen("speech-detected", (event) => {
      if (!active) return;
      const base64Audio = event.payload as string;
      if (!base64Audio) return;
      sendJson({ type: "audio", data: base64Audio });
    }).then((unlisten) => {
      if (!active) {
        unlisten();
        return;
      }
      speechUnlistenRef.current = unlisten;
    });

    return () => {
      active = false;
      speechUnlistenRef.current?.();
      speechUnlistenRef.current = null;
    };
  }, [isEnabled, sendJson]);

  return {
    state,
    currentCue,
    lastTranscript,
    isEnabled,
    enable,
    disable,
    dismissCue,
    sendJson,
  };
}
