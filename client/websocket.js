/**
 * WEBSOCKET.JS - Socket.IO Connection Setup
 * Establishes real-time connection to server and routes all incoming events to main.js handler
 */

export function setupSocket(onEvent) {
  // Create Socket.IO connection to server (automatically connects to same host)
  const socket = io();

  // Log when connection established successfully
  socket.on("connect", () => {
    console.log("Connected to server:", socket.id);
  });

  // Listen for draw_start event from server (another user started drawing)
  socket.on("draw_start", data => onEvent("draw_start", data));

  // Listen for draw event from server (another user drawing line) - throttled at 60 FPS
  socket.on("draw", data => onEvent("draw", data));

  // Listen for draw_end event from server (another user finished drawing)
  socket.on("draw_end", data => onEvent("draw_end", data));

  // Listen for undo event from server (another user or system executed undo) - receives complete new state
  socket.on("undo", data => onEvent("undo", data));

  // Listen for redo event from server (another user or system executed redo) - receives complete new state
  socket.on("redo", data => onEvent("redo", data));

  // Listen for user_count event from server (user joined or left)
  socket.on("user_count", data => onEvent("user_count", data));

  // Listen for canvas_state event from server (new user joined, receive full drawing history)
  socket.on("canvas_state", data => onEvent("canvas_state", data));

  // Handle disconnection (optional)
  socket.on("disconnect", () => {
    console.log("Disconnected from server");
  });

  // Return socket object so main.js can emit events back to server
  return socket;
}

/**
 * FLOW:
 * setupSocket() called from main.js with handleSocketEvent callback
 *           → Connects to server via WebSocket
 *           → Sets up listeners for each event type
 *           → When server broadcasts event, onEvent() called with event name + data
 *           → main.js handleSocketEvent() receives and processes
 *           → Canvas redrawn with received data
 *           → ALL CLIENTS SYNCHRONIZED ✓
 */