import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import { applyPatch, defaultConfig } from '../domain/config';
import { DesignProvider } from '../state/DesignContext';

beforeAll(() => {
  // jsdom lacks these browser APIs.
  URL.createObjectURL = vi.fn(() => 'blob:mock');
  URL.revokeObjectURL = vi.fn();
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
beforeEach(() => localStorage.clear());

function renderAt(path: string, config = defaultConfig) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DesignProvider initialConfig={config}>
        <App />
      </DesignProvider>
    </MemoryRouter>,
  );
}

describe('routes', () => {
  it.each([
    ['/', /Curtains drawn for/],
    ['/collections', /^Collections$/],
    ['/studio', /Design Studio/],
    ['/fabrics', /Fabric Library/],
    ['/measuring', /Measuring Guide/],
    ['/how-it-works', /How it works/],
    ['/submit', /Submit your design/],
    ['/about', /About the studio/],
    ['/nowhere', /isn’t here/],
  ])('%s renders', (path, heading) => {
    renderAt(path);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });
});

describe('design studio', () => {
  it('flags an eyelet heading on a ceiling track and fixes it on request', async () => {
    const user = userEvent.setup();
    renderAt('/studio?step=heading');
    await user.click(screen.getByRole('radio', { name: 'Eyelet' }));
    expect(screen.getByRole('radio', { name: 'Eyelet' })).toBeChecked();
    expect(screen.getAllByText(/Needs a change/)[0]).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Switch to wall-mounted pole' }));
    expect(screen.queryByText(/Needs a change/)).not.toBeInTheDocument();
  });

  it('blocks continuing from review while the design is invalid', () => {
    renderAt('/studio?step=review', applyPatch(defaultConfig, { main: { heading: 'tab-top' } }));
    expect(screen.getByRole('button', { name: /Continue to upload and measure/ })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('link', { name: /Continue to upload and measure/ })).not.toBeInTheDocument();
  });

  it('updates the opening slider', async () => {
    renderAt('/studio');
    const slider = screen.getByRole('slider', { name: 'Opening' });
    await userEvent.setup().click(slider);
    // fireEvent-style change for range inputs
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.change(slider, { target: { value: '100' } });
    expect(screen.getByText('100%')).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '0' } });
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('starts a design from a collection', async () => {
    const user = userEvent.setup();
    renderAt('/collections');
    const card = screen.getByRole('article', { name: 'Evening Velvet' });
    await user.click(within(card).getByRole('button', { name: /Start with this design/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Design Studio' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Pinch pleat' })).toBeChecked();
  });
});

describe('submission flow', () => {
  it('shows errors, then a demo confirmation that says nothing was sent', async () => {
    const user = userEvent.setup();
    renderAt('/submit');
    await user.click(screen.getByRole('button', { name: /Submit design \(demo\)/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/things to fix/);

    const input = document.getElementById('photo-input') as HTMLInputElement;
    await user.upload(input, new File(['x'], 'window.png', { type: 'image/png' }));
    expect(screen.getByRole('img', { name: /Your photo 1/ })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Window width/), '120');
    await user.type(screen.getByLabelText(/Window height/), '150');
    await user.type(screen.getByLabelText(/Desired drop/), '240');
    await user.selectOptions(screen.getByLabelText(/Hanging from/), 'ceiling');
    await user.type(screen.getByRole('textbox', { name: /^Name/ }), 'Sam Example');
    await user.type(screen.getByRole('textbox', { name: /^Email/ }), 'sam@example.com');
    await user.click(screen.getByLabelText(/I understand this is a demonstration/));
    await user.click(screen.getByRole('button', { name: /Submit design \(demo\)/ }));

    expect(await screen.findByText(/Nothing has been sent/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText(/DEMO-/)).toBeInTheDocument();
  });

  it('removes a photo and revokes its preview URL', async () => {
    const user = userEvent.setup();
    renderAt('/submit');
    await user.upload(document.getElementById('photo-input') as HTMLInputElement, new File(['x'], 'w.jpg', { type: 'image/jpeg' }));
    await user.click(screen.getByRole('button', { name: /Remove photo 1/ }));
    expect(URL.revokeObjectURL).toHaveBeenCalled();
    expect(screen.queryByRole('img', { name: /Your photo 1/ })).not.toBeInTheDocument();
  });
});
