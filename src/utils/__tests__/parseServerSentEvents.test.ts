import { describe, it, expect } from 'vitest';
import { parseServerSentEvents } from '../parseServerSentEvents';

describe('parseServerSentEvents', () => {
  it('parses complete events and returns the incomplete tail', () => {
    const { events, rest } = parseServerSentEvents(
      'event: message.start\ndata: {"messageId":"a_1"}\n\nevent: message.delta\ndata: {"text":"Hi"}\n\nevent: mess',
    );

    expect(events).toEqual([
      { event: 'message.start', data: '{"messageId":"a_1"}' },
      { event: 'message.delta', data: '{"text":"Hi"}' },
    ]);
    expect(rest).toBe('event: mess');
  });

  it('uses the default event name and joins multi-line data', () => {
    const { events } = parseServerSentEvents('data: first\ndata: second\n\n');

    expect(events).toEqual([{ event: 'message', data: 'first\nsecond' }]);
  });

  it('handles CRLF line endings, comments and fields without a value', () => {
    const { events, rest } = parseServerSentEvents(': keep-alive\r\nevent: ping\r\nretry\r\ndata:raw\r\n\r\n');

    expect(events).toEqual([{ event: 'ping', data: 'raw' }]);
    expect(rest).toBe('');
  });

  it('drops blocks without data', () => {
    const { events } = parseServerSentEvents('event: message.start\n\n: comment only\n\n');

    expect(events).toEqual([]);
  });
});
