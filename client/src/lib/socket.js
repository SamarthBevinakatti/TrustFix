// IMPORTANT:
// Vite still tries to pre-bundle / analyze dynamic imports. If a package doesn't exist,
// it can fail the dev server with "Failed to resolve import".
// So we keep realtime chat behind a very small shim that doesn't import socket.io-client.
// If you want full Socket.IO realtime, install `socket.io-client` in /client and then
// replace this shim with a real io(...) client.

let socket = null

function createNoop(){
  return {
    emit: () => {},
    on: () => {},
    off: () => {},
    disconnect: () => {},
  }
}

export function getSocket(){
  if (socket) return socket
  socket = createNoop()
  return socket
}

// Placeholder: keeps API stable for Chat.jsx
export async function connectSocket(){
  return getSocket()
}

export function resetSocket(){
  try { socket?.disconnect?.() } catch {}
  socket = null
}
