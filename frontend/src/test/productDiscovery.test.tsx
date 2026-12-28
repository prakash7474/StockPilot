import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';

async function renderDiscovery(entry = '/inventory') {
  const result = renderApp(entry);
  await screen.findByRole('heading', { level: 1, name: 'Product Discovery' });
  return result;
}

describe('Product Discovery', () => {
  it('searches by name, SKU, barcode and category', async () => {
    const user = userEvent.setup();
    await renderDiscovery();

    const search = screen.getByPlaceholderText('Search products, SKU, barcode or category');
    await user.type(search, 'amul');
    expect(screen.getByText('Amul Gold Full Cream Milk 500ml')).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'DAI-1001');
    expect(screen.getByText('Amul Gold Full Cream Milk 500ml')).toBeInTheDocument();

    const product = DISCOVERY_PRODUCT_BY_NAME('Amul Gold Full Cream Milk 500ml');
    await user.clear(search);
    await user.type(search, product.barcode);
    expect(screen.getByText('Amul Gold Full Cream Milk 500ml')).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'dairy');
    expect(screen.getByText('Amul Gold Full Cream Milk 500ml')).toBeInTheDocument();
  });

  it('shows product details and location hierarchy', async () => {
    await renderDiscovery('/inventory?product=DAI-1001');

    const details = screen.getByRole('complementary', { name: 'Product details' });
    expect(within(details).getByText('Amul Gold Full Cream Milk 500ml')).toBeInTheDocument();
    expect(within(details).getByText('DAI-1001')).toBeInTheDocument();
    expect(within(details).getByText(/890/)).toBeInTheDocument();
    expect(within(details).getAllByText(/Green Valley Market/).length).toBeGreaterThan(0);
    expect(within(details).getByLabelText('Physical location hierarchy')).toBeInTheDocument();
  });

  it('highlights the assigned location on the floor plan', async () => {
    await renderDiscovery('/inventory?product=DAI-1001');

    const plan = screen.getByRole('group', { name: /Interactive floor plan/ });
    const zoneButton = within(plan)
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-pressed') === 'true');
    expect(zoneButton).toBeTruthy();
  });

  it('updates clothing variants, stock and location', async () => {
    const user = userEvent.setup();
    await renderDiscovery('/inventory?product=CLO-5000');

    const details = screen.getByRole('complementary', { name: 'Product details' });
    const navy = within(details).getByRole('button', { name: 'Navy Blue' });
    await user.click(navy);

    expect(navy).toHaveAttribute('aria-pressed', 'true');
    expect(within(details).getByText('Selected colour: Navy Blue')).toBeInTheDocument();
    expect(within(details).getByText(/Variant location/)).toBeInTheDocument();
    const sizeM = within(details).getByRole('button', { name: /Size M/ });
    expect(sizeM).toBeInTheDocument();
  });

  it('shows grocery batch and expiry information', async () => {
    await renderDiscovery('/inventory?product=DAI-1001');

    const details = screen.getByRole('complementary', { name: 'Product details' });
    expect(within(details).getByText(/Batch number:/)).toBeInTheDocument();
    expect(within(details).getByText(/Expiry date:/)).toBeInTheDocument();
    expect(within(details).getByText(/Remaining shelf life:/)).toBeInTheDocument();
    expect(within(details).queryByText(/Clothing/)).not.toBeInTheDocument();
  });
});

import { DISCOVERY_PRODUCTS } from '@/data/productDiscovery';

function DISCOVERY_PRODUCT_BY_NAME(name: string) {
  const product = DISCOVERY_PRODUCTS.find((item) => item.name === name);
  if (!product) throw new Error(`Missing product ${name}`);
  return product;
}