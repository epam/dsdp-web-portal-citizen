import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import EligibilityRequirementsSection from '../EligibilityRequirementsSection';

vi.mock('../EligibilityRequirementsSection.styles', () => ({ useStyles: () => ({}) }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../SeeMoreToggleButton/SeeMoreToggleButton', () => ({
  default: ({ expanded, expandedLabel, collapsedLabel, onClick }: {
    expanded: boolean; expandedLabel: string; collapsedLabel: string; onClick: () => void;
  }) => (
    <button type="button" data-xpath="see-more-toggle" onClick={onClick}>
      {expanded ? expandedLabel : collapsedLabel}
    </button>
  ),
}));

const makeRequirements = (count: number) => Array.from({ length: count }, (_, i) => ({
  id: i + 1,
  value: `Requirement ${i + 1}`,
}));

describe('EligibilityRequirementsSection', () => {
  it('renders nothing for an empty requirements list', () => {
    const { container } = render(
      <EligibilityRequirementsSection eligibilityTitle="Who can apply" eligibilityRequirements={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the title and all items without a toggle for short lists', () => {
    render(
      <EligibilityRequirementsSection
        eligibilityTitle="Who can apply"
        eligibilityRequirements={makeRequirements(3)}
      />,
    );
    expect(screen.getByText('Who can apply')).toBeInTheDocument();
    expect(screen.getByText('Requirement 1')).toBeInTheDocument();
    expect(screen.getByText('Requirement 3')).toBeInTheDocument();
    expect(screen.queryByTestId('see-more-toggle')).not.toBeInTheDocument();
  });

  it('skips the title when it is null', () => {
    render(
      <EligibilityRequirementsSection eligibilityTitle={null} eligibilityRequirements={makeRequirements(2)} />,
    );
    expect(screen.getByText('Requirement 1')).toBeInTheDocument();
  });

  it('collapses items beyond the initial six and expands on toggle', () => {
    render(
      <EligibilityRequirementsSection
        eligibilityTitle="Who can apply"
        eligibilityRequirements={makeRequirements(8)}
      />,
    );
    expect(screen.getByText('Requirement 6')).toBeInTheDocument();
    expect(screen.queryByText('Requirement 7')).not.toBeInTheDocument();

    const toggle = screen.getByTestId('see-more-toggle');
    expect(toggle).toHaveTextContent('servicePage.seeMoreRequirementsLabel');

    fireEvent.click(toggle);
    expect(screen.getByText('Requirement 7')).toBeInTheDocument();
    expect(screen.getByText('Requirement 8')).toBeInTheDocument();
    expect(toggle).toHaveTextContent('servicePage.seeLessRequirementsLabel');
  });
});
