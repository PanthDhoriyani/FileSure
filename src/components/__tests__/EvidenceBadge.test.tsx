import { render, screen } from '@testing-library/react';
import { EvidenceBadge } from '../EvidenceBadge';

describe('EvidenceBadge', () => {
  it('renders the three approved evidence categories with textual labels', () => {
    const { rerender } = render(<EvidenceBadge level="verified" />);
    expect(screen.getByText('Verified')).toBeInTheDocument();

    rerender(<EvidenceBadge level="potential_anomaly" />);
    expect(screen.getByText('Potential anomaly')).toBeInTheDocument();

    rerender(<EvidenceBadge level="missing_conflicting" subKind="missing" />);
    expect(screen.getByText('Missing / conflicting')).toBeInTheDocument();
    expect(screen.getByText('· Missing')).toBeInTheDocument();

    rerender(<EvidenceBadge level="missing_conflicting" subKind="conflicting" />);
    expect(screen.getByText('Missing / conflicting')).toBeInTheDocument();
    expect(screen.getByText('· Conflict')).toBeInTheDocument();
  });
});
