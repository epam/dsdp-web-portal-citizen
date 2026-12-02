import { describe, it, expect } from 'vitest';
import { stripMarkdown } from '../markdown';

describe('stripMarkdown', () => {
  it('returns plain text unchanged', () => {
    expect(stripMarkdown('Hello world')).toBe('Hello world');
  });

  it('strips headings', () => {
    expect(stripMarkdown('# Heading 1')).toBe('Heading 1');
    expect(stripMarkdown('## Heading 2')).toBe('Heading 2');
    expect(stripMarkdown('### Heading 3')).toBe('Heading 3');
  });

  it('strips bold syntax', () => {
    expect(stripMarkdown('**bold text**')).toBe('bold text');
    expect(stripMarkdown('__bold text__')).toBe('bold text');
  });

  it('strips italic syntax', () => {
    expect(stripMarkdown('*italic text*')).toBe('italic text');
    expect(stripMarkdown('_italic text_')).toBe('italic text');
  });

  it('strips bold+italic combined', () => {
    expect(stripMarkdown('***bold italic***')).toBe('bold italic');
    expect(stripMarkdown('___bold italic___')).toBe('bold italic');
  });

  it('strips strikethrough', () => {
    expect(stripMarkdown('~~strikethrough~~')).toBe('strikethrough');
  });

  it('strips inline code', () => {
    expect(stripMarkdown('use `const` here')).toBe('use const here');
  });

  it('strips fenced code block markers, keeping content', () => {
    expect(stripMarkdown('text\n```\ncode here\n```\nmore text')).toBe('text code here more text');
  });

  it('strips images and keeps alt text', () => {
    expect(stripMarkdown('![my image](https://example.com/img.png)')).toBe('my image');
    expect(stripMarkdown('![](https://example.com/img.png)')).toBe('');
  });

  it('strips links and keeps link text', () => {
    expect(stripMarkdown('[click here](https://example.com)')).toBe('click here');
  });

  it('strips blockquotes', () => {
    expect(stripMarkdown('> quoted text')).toBe('quoted text');
  });

  it('strips unordered list markers', () => {
    expect(stripMarkdown('- item one\n- item two')).toBe('item one item two');
    expect(stripMarkdown('* item\n+ item')).toBe('item item');
  });

  it('strips ordered list markers', () => {
    expect(stripMarkdown('1. first\n2. second')).toBe('first second');
  });

  it('strips horizontal rules', () => {
    expect(stripMarkdown('text\n---\nmore')).toBe('text more');
    expect(stripMarkdown('text\n***\nmore')).toBe('text more');
  });

  it('collapses newlines into spaces', () => {
    expect(stripMarkdown('line one\nline two\nline three')).toBe('line one line two line three');
  });

  it('handles a realistic markdown article excerpt', () => {
    const input = '## Introduction\n\nThis is **important** information about _something_.'
      + '\n\n- Point one\n- Point two\n\n[Read more](https://example.com)';
    const result = stripMarkdown(input);
    const expected = 'Introduction This is important information about something. Point one Point two Read more';
    expect(result).toBe(expected);
  });

  it('returns empty string for empty input', () => {
    expect(stripMarkdown('')).toBe('');
  });
});
