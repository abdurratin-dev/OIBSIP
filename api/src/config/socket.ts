/**
 * Socket.IO server setup.
 * Creates and configures the Socket.IO server instance attached to the HTTP server.
 * Placeholder — Socket.IO integration will be implemented in a later step.
 */

let io: { on: (event: string, handler: () => void) => void } | null = null;

/**
 * Initialize Socket.IO on the given HTTP server.
 * Placeholder implementation — actual Socket.IO server will be wired later.
 */
export function initSocketIO(httpServer: unknown): { on: (event: string, handler: () => void) => void } {
  if (io) {
    return io;
  }

  io = {
    on: (_event: string, _handler: () => void) => {
      // Placeholder
    },
  };

  console.log("Socket.IO server initialized (placeholder)");
  return io;
}

/**
 * Get the Socket.IO server instance.
 * Throws if Socket.IO has not been initialized.
 */
export function getSocketIO(): { on: (event: string, handler: () => void) => void } {
  if (!io) {
    throw new Error("Socket.IO has not been initialized. Call initSocketIO first.");
  }
  return io;
}

export default { initSocketIO, getSocketIO };
