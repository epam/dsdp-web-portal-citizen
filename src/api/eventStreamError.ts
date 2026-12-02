// Thrown by Api.postEventStream$ for a non-2xx response or one that isn't text/event-stream
export class EventStreamError extends Error {
  status: number;

  response: unknown;

  constructor(status: number, response: unknown) {
    super(`Event stream request failed with status ${status}`);
    this.name = 'EventStreamError';
    this.status = status;
    this.response = response;
  }
}
