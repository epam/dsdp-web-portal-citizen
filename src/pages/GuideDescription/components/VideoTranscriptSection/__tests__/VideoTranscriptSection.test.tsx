import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import VideoTranscriptSection from '../VideoTranscriptSection';

const items = [
  {
    id: 1, timestamp: '0:00', speaker: 'Host', text: 'Welcome to the video.',
  },
  {
    id: 2, timestamp: '0:30', speaker: null, text: 'No speaker here.',
  },
];

describe('VideoTranscriptSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders section title and transcript title', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Additional Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    expect(screen.getByText('Additional Info')).toBeInTheDocument();
    expect(screen.getByText('Transcript')).toBeInTheDocument();
  });

  it('renders transcript items expanded by default', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    expect(screen.getByText('Welcome to the video.')).toBeInTheDocument();
    expect(screen.getByText('No speaker here.')).toBeInTheDocument();
  });

  it('renders timestamps for each item', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    expect(screen.getByText('0:00')).toBeInTheDocument();
    expect(screen.getByText('0:30')).toBeInTheDocument();
  });

  it('renders speaker when provided', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    expect(screen.getByText('Host')).toBeInTheDocument();
  });

  it('does not render speaker element when null', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={[items[1]]}
      />,
    );
    expect(screen.queryByText('Host')).not.toBeInTheDocument();
  });

  it('collapses transcript list when header is clicked', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    fireEvent.click(screen.getByText('Transcript'));
    const summary = screen.getByText('Transcript').closest('[aria-expanded]');
    expect(summary).toHaveAttribute('aria-expanded', 'false');
  });

  it('re-expands transcript on second header click', () => {
    render(
      <VideoTranscriptSection
        sectionTitle="Info"
        transcriptTitle="Transcript"
        items={items}
      />,
    );
    fireEvent.click(screen.getByText('Transcript'));
    fireEvent.click(screen.getByText('Transcript'));
    const summary = screen.getByText('Transcript').closest('[aria-expanded]');
    expect(summary).toHaveAttribute('aria-expanded', 'true');
  });
});
