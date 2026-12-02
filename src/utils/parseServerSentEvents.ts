export interface ServerSentEvent {
  event: string;
  data: string;
}

const DEFAULT_EVENT = 'message';

const parseEventBlock = (block: string): ServerSentEvent | null => {
  let event = DEFAULT_EVENT;
  const dataLines: string[] = [];

  block.split('\n').forEach((rawLine) => {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
    if (!line || line.startsWith(':')) {
      return;
    }
    const separatorIndex = line.indexOf(':');
    const field = separatorIndex === -1 ? line : line.slice(0, separatorIndex);
    const value = separatorIndex === -1 ? '' : line.slice(separatorIndex + 1).replace(/^ /, '');
    if (field === 'event') {
      event = value;
    }
    if (field === 'data') {
      dataLines.push(value);
    }
  });

  return dataLines.length ? { event, data: dataLines.join('\n') } : null;
};

/**
 * Splits a text/event-stream chunk buffer into complete events.
 * Returns the parsed events and the trailing incomplete part to prepend to the next chunk.
 */
export const parseServerSentEvents = (buffer: string): { events: ServerSentEvent[]; rest: string } => {
  const blocks = buffer.replace(/\r\n/g, '\n').split('\n\n');
  const rest = blocks.pop() ?? '';
  const events = blocks
    .map(parseEventBlock)
    .filter((event): event is ServerSentEvent => event !== null);

  return { events, rest };
};
