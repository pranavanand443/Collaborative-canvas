/**
 * MAIN.JS - Client-Side State & Event Management
 * Handles: Drawing tools, canvas interactions, WebSocket communication, undo/redo
 */

import { CanvasManager } from "./canvas.js";
import { setupSocket } from "./websocket.js";

// ========================================
// DOM ELEMENTS & INITIALIZATION
// ========================================

const canvas = document.getElementById("canvas");
const cm = new CanvasManager(canvas); // Manages all canvas drawing operations
const colorPicker = document.getElementById("colorPicker"); // Color selection input
const strokeWidth = document.getElementById("strokeWidth"); // Brush size slider (1-20px)

// ========================================
// STATE VARIABLES
// ========================================

let tool = "brush"; // Current tool: "brush" or "eraser"
let strokes = []; // Local stroke history (server is authoritative)
let undone = []; // Undone strokes for redo functionality
let lastEmitTime = 0; // Throttle timer for mousemove events (60 FPS = 16ms)

// Initialize WebSocket connection with event handler callback
const socket = setupSocket(handleSocketEvent);

// ========================================
// MOUSE DOWN - START DRAWING
// ========================================

canvas.addEventListener("mousedown", e => {
  // Set drawing flag and canvas properties for immediate visual feedback
  cm.isDrawing = true;
  cm.ctx.strokeStyle = colorPicker.value; // Set brush color
  cm.ctx.lineWidth = strokeWidth.value; // Set brush width
  cm.ctx.lineCap = "round"; // Rounded line endings look better

  // Begin new stroke on local canvas (instant feedback, no server wait)
  cm.startStroke({
    x: e.offsetX,
    y: e.offsetY,
    color: colorPicker.value,
    width: strokeWidth.value,
    tool
  });

  // Broadcast draw_start event to server → all clients get it via handleSocketEvent
  socket.emit("draw_start", {
    x: e.offsetX,
    y: e.offsetY,
    color: colorPicker.value,
    size: strokeWidth.value,
    tool
  });
});

// ========================================
// MOUSE MOVE - CONTINUE DRAWING
// ========================================

canvas.addEventListener("mousemove", e => {
  // Only draw if mouse button is held down
  if (!cm.isDrawing) return;

  const x = e.offsetX;
  const y = e.offsetY;

  // Draw immediately on local canvas for instant feedback
  cm.draw(x, y);

  // THROTTLE: Only send to server every 16ms (60 FPS) to reduce bandwidth 50%
  const now = Date.now();
  if (now - lastEmitTime >= 16) {
    // Broadcast draw event to server → all clients redraw the line
    socket.emit("draw", {
      x,
      y,
      color: colorPicker.value,
      size: strokeWidth.value,
      tool
    });
    lastEmitTime = now;
  }
});

// ========================================
// MOUSE UP - END DRAWING
// ========================================

document.addEventListener("mouseup", e => {
  // Stop drawing only if we were actively drawing
  if (!cm.isDrawing) return;

  cm.isDrawing = false;

  // Broadcast draw_end event to mark stroke completion for all clients
  socket.emit("draw_end", {
    x: e.offsetX,
    y: e.offsetY
  });

  // Clear redo stack (new stroke invalidates redo history - standard behavior)
  undone = [];
});

// ========================================
// TOOL SELECTION BUTTONS
// ========================================

// Switch to brush tool when button clicked
document.getElementById("brushBtn").addEventListener("click", () => {
  tool = "brush";
  document.getElementById("brushBtn").classList.add("active");
  document.getElementById("eraserBtn").classList.remove("active");
});

// Switch to eraser tool when button clicked
document.getElementById("eraserBtn").addEventListener("click", () => {
  tool = "eraser";
  document.getElementById("eraserBtn").classList.add("active");
  document.getElementById("brushBtn").classList.remove("active");
});

// ========================================
// UNDO BUTTON
// ========================================

document.getElementById("undoBtn").addEventListener("click", () => {
  // Send undo request to server (server is authority, removes last stroke from global state, broadcasts to all clients)
  socket.emit("undo");
});

// ========================================
// REDO BUTTON
// ========================================

document.getElementById("redoBtn").addEventListener("click", () => {
  // Send redo request to server (server restores last undone stroke to global state, broadcasts to all clients)
  socket.emit("redo");
});

// ========================================
// CLEAR CANVAS BUTTON
// ========================================

document.getElementById("clearBtn").addEventListener("click", () => {
  // Confirm before clearing (destructive action affecting all users)
  if (confirm("Clear entire canvas? This will clear for all users.")) {
    socket.emit("clear"); // Broadcast clear event to server
    strokes = []; // Clear local state
    undone = [];
    cm.clearCanvas(); // Clear canvas visually
  }
});

// ========================================
// SERVER EVENT HANDLER
// ========================================

/**
 * handleSocketEvent() - Receives all broadcasts from server
 * Cases: draw_start, draw, draw_end (drawing events), undo, redo (state events), user_count, canvas_state (on new user join)
 * For draw events: redraw on canvas using received coordinates
 * For undo/redo: redraw entire canvas using complete drawingState from server
 */
function handleSocketEvent(event, data) {
  switch (event) {
    case "draw_start": // Another user started drawing
      cm.startStroke(data);
      break;

    case "draw": // Another user is drawing
      cm.draw(data.x, data.y);
      break;

    case "draw_end": // Another user finished drawing
      cm.endStroke();
      break;

    case "undo": // Server processed undo, broadcast new global state
      strokes = data.drawingState;
      cm.redrawCanvas(strokes);
      undone = [];
      break;

    case "redo": // Server processed redo, broadcast new global state
      strokes = data.drawingState;
      cm.redrawCanvas(strokes);
      break;

    case "user_count": // Update user count display
      document.getElementById("userCount").textContent = data.count;
      break;

    case "canvas_state": // New user joined or page refreshed, receive full drawing history
      strokes = data.drawing;
      cm.redrawCanvas(strokes);
      break;
  }
}



