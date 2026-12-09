import io from 'socket.io-client';

export const socket = io('localhost:3000');

export function addListeners(listeners) {
    for (const event in listeners) {
        socket.on(event, listeners[event]);
    }
    return function removeListeners() {
        for (const event in listeners) {
            socket.off(event, listeners[event]);
        }
    };
}