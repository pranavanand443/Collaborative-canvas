# Collaborative Canvas

A real-time collaborative drawing application where multiple users can draw on a shared canvas simultaneously using WebSockets.

## Features

- **Real-time Drawing**: Draw and see other users' strokes instantly
- **Drawing Tools**: 
  - Brush - Draw with custom colors and sizes
  - Eraser - Erase parts of the canvas
- **Customization**:
  - Color picker to choose any color
  - Adjustable stroke width (1-20px)
- **Undo/Redo**: Undo and redo actions that sync across all users
- **User Counter**: See how many users are currently online

## Setup Instructions

Quick start with a single command:

```sh
npm install && npm start
```

## How to Use

1.Drawing: Click and drag your mouse on the canvas to draw

2.Switch Tools:
    Click the Brush button to draw
    Click the Eraser button to erase

3.Change Color: Use the color picker to select any drawing color

4.Adjust Size: Use the range slider to change stroke width (1-20px)

5.Undo/Redo: Click ↶ (undo) and ↷ (redo) buttons

6.See Users: Check "Users Online" counter in the toolbar


## Testing with Multiple Users

Local Testing (Same Machine):
    1.Run npm start to start the server
    2.Open http://localhost:3000 in your first browser tab
    3.Open http://localhost:3000 in another browser tab or incognito window
    4.Draw in one tab and see strokes appear instantly in the other tab
    5.Test undo/redo to verify synchronization
    
Remote Testing (Different Machines):
    1.Deploy server to a public URL (e.g., Heroku, Railway, Render)
    2.Share the URL with friends/colleagues
    3.Everyone can draw on the same canvas simultaneously
    4.All changes sync in real-time across all connected users

## Known Limitations & Bugs
- No persistence: Canvas clears when all users disconnect (data not saved to database)
- No user identification: Cannot distinguish which user drew which stroke
- No conflict resolution: If multiple users undo/redo simultaneously, order may be unpredictable
- Single room: All users share the same canvas (no private rooms)
- No authentication: Anyone can access and draw on the canvas
- Browser compatibility: Requires modern browsers with Canvas API support
- Performance: May lag with many users drawing simultaneously on slower connections
- No line smoothing: Drawing may appear pixelated on high-speed strokes    

## Technology Stack
Backend: Node.js + Express + Socket.IO
Frontend: Vanilla JavaScript + HTML5 Canvas
Communication: WebSockets (real-time sync)

## Time Spent on Project
- Planning & Design: 1 hour
- Backend Setup (Express + Socket.IO): 2 hours
- Frontend Canvas Drawing: 2.5 hours
- Real-time Sync Implementation: 2 hours
- UI/Styling: 1.5 hours
- Testing & Debugging: 1.5 hours
- Documentation: 1 hour
- Total Time: ~11.5 hours

## Future Enhancements
- Add database persistence (MongoDB/PostgreSQL)
- Create private drawing rooms with room codes
- User authentication and profiles
- Color palette history
- Text tool
- Shape tools (rectangle, circle, line)
- Export canvas as PNG/JPG
- Layer support
- Chat functionality
