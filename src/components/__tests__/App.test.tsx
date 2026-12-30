import { render, screen } from '@testing-library/react';
import App from '../../App';

describe('App integration with filings.json', () => {
  it('renders FileSure branding and the source company name', () => {
    render(<App />);

    expect(screen.getByText('FileSure')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Tarangini Packaging Private Limited' }),
    ).toBeInTheDocument();
  });
});
