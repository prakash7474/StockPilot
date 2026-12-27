import { beforeEach, describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import {
  clearStoreBuilderStorage,
  listSavedStoreConfigurations,
  STORE_BUILDER_STORAGE_KEY,
} from '@/services/storeBuilderStorage';
import { STORE_TEMPLATES } from '@/data/storeBuilderTemplates';

async function renderBuilder(entry = '/store-builder') {
  const result = renderApp(entry);
  await screen.findByRole('heading', { level: 1, name: 'Store Builder' });
  return result;
}

async function completeStoreDetails(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Store name/), 'Pooja General Store');
  await user.type(screen.getByLabelText(/Address/), '14 Temple Road, Malleshwaram');
  await user.click(screen.getByRole('button', { name: /Next: Floors/ }));
  await screen.findByRole('heading', { level: 2, name: 'Floors' });
}

describe('Store Builder — setup wizard', () => {
  beforeEach(() => {
    clearStoreBuilderStorage();
  });

  it('validates store details and shows the empty floors state', async () => {
    const user = userEvent.setup();
    await renderBuilder();

    expect(screen.getByRole('heading', { level: 2, name: 'Store details' })).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of 6/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next: Floors/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a store name.');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the store address.');
    expect(screen.getByRole('heading', { level: 2, name: 'Store details' })).toBeInTheDocument();

    await completeStoreDetails(user);
    expect(screen.getByText('No floors yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next: Departments/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one floor to continue.');
  });

  it('adds the first floor, renames it, describes it and removes it', async () => {
    const user = userEvent.setup();
    await renderBuilder();
    await completeStoreDetails(user);

    await user.type(screen.getByLabelText('Floor name'), 'Ground Floor');
    await user.type(screen.getByLabelText('Floor description'), 'Fresh food and billing');
    await user.click(screen.getByRole('button', { name: 'Add floor' }));

    expect(screen.getByDisplayValue('Ground Floor')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Fresh food and billing')).toBeInTheDocument();
    expect(screen.queryByText('No floors yet')).not.toBeInTheDocument();

    const rename = screen.getByLabelText('Floor 1 name');
    await user.clear(rename);
    await user.type(rename, 'Lower Ground');
    expect(screen.getByRole('button', { name: 'Remove Lower Ground' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Lower Ground' }));
    expect(screen.getByText('No floors yet')).toBeInTheDocument();
  });

  it('creates custom departments, assigns them to floors, edits and removes them', async () => {
    const user = userEvent.setup();
    await renderBuilder();
    await completeStoreDetails(user);

    await user.type(screen.getByLabelText('Floor name'), 'Ground Floor');
    await user.click(screen.getByRole('button', { name: 'Add floor' }));
    await user.click(screen.getByRole('button', { name: /Next: Departments/ }));

    expect(screen.getByText('No departments yet')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Department name'), 'Pooja Essentials');
    await user.click(screen.getByRole('button', { name: 'Add department' }));

    expect(screen.getByDisplayValue('Pooja Essentials')).toBeInTheDocument();
    const edit = screen.getByLabelText('Department name 1');
    await user.clear(edit);
    await user.type(edit, 'Festive Essentials');
    expect(screen.getByRole('button', { name: 'Remove Festive Essentials' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Festive Essentials' }));
    expect(screen.getByText('No departments yet')).toBeInTheDocument();
  });

  it('shows all five store formats and blank template options', async () => {
    await renderBuilder();
    const template = screen.getByLabelText('Start from a template');
    const options = within(template).getAllByRole('option').map((option) => option.textContent ?? '');
    expect(options).toHaveLength(STORE_TEMPLATES.length);
    for (const label of [
      'Supermarket',
      'Grocery shop',
      'Clothing store',
      'Electronics shop',
      'General retail shop',
      'Blank store',
    ]) {
      expect(options.some((option) => option.startsWith(label))).toBe(true);
    }
  });
});

describe('Store Builder — layout editor and preview', () => {
  beforeEach(() => {
    clearStoreBuilderStorage();
  });

  it('loads a template, adds an element, moves it, edits properties and removes it', async () => {
    const user = userEvent.setup();
    await renderBuilder();

    await user.click(screen.getByRole('button', { name: 'Load template' }));
    expect(screen.getByDisplayValue('Green Valley Supermarket')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Physical layout/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Physical layout' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Component palette' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add aisle' }));
    const added = screen.getByRole('button', { name: /^Aisle \d+, aisle/ });
    expect(added).toHaveAttribute('aria-pressed', 'true');

    const xInput = screen.getByLabelText('X position') as HTMLInputElement;
    const before = Number(xInput.value);
    await user.click(screen.getByRole('button', { name: 'Move right' }));
    expect(Number((screen.getByLabelText('X position') as HTMLInputElement).value)).toBe(before + 1);

    const name = screen.getByLabelText('Element name');
    await user.clear(name);
    await user.type(name, 'Fruit Aisle');
    expect(screen.getByRole('button', { name: /^Fruit Aisle, aisle/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove element' }));
    expect(screen.queryByRole('button', { name: /^Fruit Aisle, aisle/ })).not.toBeInTheDocument();
  });

  it('previews the configured store and saves it locally', async () => {
    const user = userEvent.setup();
    await renderBuilder();

    await user.click(screen.getByRole('button', { name: 'Load template' }));
    await user.click(screen.getByRole('button', { name: /Preview/ }));

    expect(screen.getByRole('heading', { level: 2, name: 'Store preview' })).toBeInTheDocument();
    expect(screen.getAllByText('Green Valley Supermarket').length).toBeGreaterThan(0);
    expect(screen.getByText('Preview before save')).toBeInTheDocument();

    const save = screen.getByRole('button', { name: 'Save configuration' });
    await user.click(save);

    expect(screen.getByText('Saved locally')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/saved locally/i);
    expect(window.localStorage.getItem(STORE_BUILDER_STORAGE_KEY)).not.toBeNull();
    expect(listSavedStoreConfigurations()).toHaveLength(1);
    expect(listSavedStoreConfigurations()[0].name).toBe('Green Valley Supermarket');
  });

  it('connects Store Overview to the builder flow through to save', async () => {
    const user = userEvent.setup();
    renderApp('/store');
    await screen.findByRole('heading', { level: 1, name: 'My Store' });

    await user.click(screen.getByRole('link', { name: 'Configure Store' }));
    await screen.findByRole('heading', { level: 1, name: 'Store Builder' });
    await user.type(screen.getByLabelText(/Store name/), 'Corner Stop');
    await user.type(screen.getByLabelText(/Address/), '8 Market Street');
    await user.click(screen.getByRole('button', { name: /Next: Floors/ }));

    await user.type(screen.getByLabelText('Floor name'), 'Main Floor');
    await user.click(screen.getByRole('button', { name: 'Add floor' }));
    await user.click(screen.getByRole('button', { name: /Next: Departments/ }));

    await user.type(screen.getByLabelText('Department name'), 'Household');
    await user.click(screen.getByRole('button', { name: 'Add department' }));
    await user.click(screen.getByRole('button', { name: /Next: Physical layout/ }));

    await user.click(screen.getByRole('button', { name: 'Add shelf' }));
    expect(screen.getByRole('button', { name: /^Shelf 1, shelf/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Preview store' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Store preview' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save configuration' }));
    expect(screen.getByText('Saved locally')).toBeInTheDocument();
    expect(listSavedStoreConfigurations()[0].floors).toHaveLength(1);
    expect(listSavedStoreConfigurations()[0].departments[0].name).toBe('Household');
    expect(listSavedStoreConfigurations()[0].layoutElements[0].name).toBe('Shelf 1');
  });

  it('configures product locations and clothing variant locations', async () => {
    const user = userEvent.setup();
    await renderBuilder();

    await user.selectOptions(screen.getByLabelText('Start from a template'), 'clothing');
    await user.click(screen.getByRole('button', { name: 'Load template' }));
    await user.click(screen.getByRole('button', { name: /Product mapping/ }));

    expect(screen.getByRole('heading', { level: 2, name: 'Product mapping' })).toBeInTheDocument();

    const product = screen.getByText('Classic Cotton T-shirt').closest('li') as HTMLElement;
    const floorSelect = within(product).getByLabelText('Floor for Classic Cotton T-shirt');
    await user.selectOptions(
      floorSelect,
      within(floorSelect).getByRole('option', { name: 'First Floor' }),
    );
    const locationSelect = within(product).getByLabelText('Location for Classic Cotton T-shirt');
    await user.selectOptions(
      locationSelect,
      within(locationSelect).getByRole('option', { name: 'Rack M1 · Shirts' }),
    );
    await user.type(
      within(product).getByLabelText('Shelf position for Classic Cotton T-shirt'),
      'Shelf 2, Position 3',
    );

    const variantSection = within(product).getByRole('region', {
      name: 'Variant locations for Classic Cotton T-shirt',
    });
    const variantLocation = within(variantSection).getByLabelText(
      'Location for Classic Cotton T-shirt Black',
    );
    await user.selectOptions(
      variantLocation,
      within(variantLocation).getByRole('option', { name: 'Rack M1 · Shirts' }),
    );
    await user.type(
      within(variantSection).getByLabelText('Shelf position for Classic Cotton T-shirt Black'),
      'Rack M1, Shelf 3',
    );

    await user.click(screen.getByRole('button', { name: /^Next: Preview$/ }));
    expect(screen.getByText(/Classic Cotton T-shirt/)).toBeInTheDocument();
    expect(screen.getByText(/Variants: 1 configured/)).toBeInTheDocument();
  });
});