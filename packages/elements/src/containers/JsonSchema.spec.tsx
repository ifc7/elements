import '@testing-library/jest-dom';

import { render, screen } from '@testing-library/react';
import * as React from 'react';
import { MemoryRouter } from 'react-router-dom';

import { simpleObjectSchema } from '../__fixtures__/json-schemas/simpleObjectSchema';
import { todoSchema } from '../__fixtures__/json-schemas/todoSchema';
import { JsonSchema } from './JsonSchema';

describe('JsonSchema', () => {
  Element.prototype.scrollTo = () => {};

  it('renders the root schema title', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={todoSchema} />);

    expect(await screen.findByRole('heading', { name: 'Todo', level: 1 })).toBeInTheDocument();
  });

  it('renders schemas from $defs in the table of contents', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={todoSchema} />);

    // Ungrouped defs are visible immediately; tagged defs sit under a collapsed group.
    expect(await screen.findByText('InternalMeta')).toBeInTheDocument();
    expect(screen.getByText('people')).toBeInTheDocument();
  });

  it('hides internal schemas when hideInternal is on', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={todoSchema} hideInternal />);

    expect(await screen.findByText('people')).toBeInTheDocument();
    expect(screen.queryByText('InternalMeta')).not.toBeInTheDocument();
  });

  it('navigates to a definition model page', async () => {
    render(
      <MemoryRouter initialEntries={['/defs/User']}>
        <JsonSchema layout="sidebar" schemaDescriptionDocument={todoSchema} />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'User', level: 1 })).toBeInTheDocument();
  });

  it('reroutes away from internal models when hideInternal is on', async () => {
    render(
      <MemoryRouter initialEntries={['/defs/InternalMeta']}>
        <JsonSchema layout="sidebar" schemaDescriptionDocument={todoSchema} hideInternal />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Todo', level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'InternalMeta', level: 1 })).not.toBeInTheDocument();
  });

  it('renders a schema without definitions', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={simpleObjectSchema} />);

    expect(await screen.findByRole('heading', { name: 'SimpleObject', level: 1 })).toBeInTheDocument();
    expect(screen.queryByText('Schemas')).not.toBeInTheDocument();
  });

  it('shows an error when the document is not a schema object', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={'["not","a","schema"]'} />);

    expect(await screen.findByText('Failed to parse JSON Schema file')).toBeInTheDocument();
  });

  it('shows an error when the document is a primitive value', async () => {
    render(<JsonSchema layout="sidebar" schemaDescriptionDocument={'42'} />);

    expect(await screen.findByText('Failed to parse JSON Schema file')).toBeInTheDocument();
  });
});
