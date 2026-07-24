import { transformJsonSchemaToDocumentNode } from '../';

describe('transformJsonSchemaToDocumentNode', () => {
  it('should return null for non-object documents', () => {
    expect(transformJsonSchemaToDocumentNode(null)).toBeNull();
    expect(transformJsonSchemaToDocumentNode('schema')).toBeNull();
    expect(transformJsonSchemaToDocumentNode(42)).toBeNull();
    expect(transformJsonSchemaToDocumentNode([])).toBeNull();
  });

  it('should transform a schema without definitions', () => {
    expect(
      transformJsonSchemaToDocumentNode({
        title: 'Simple',
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      }),
    ).toStrictEqual({
      type: 'model',
      uri: '/',
      name: 'Simple',
      data: {
        title: 'Simple',
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      tags: [],
      children: [],
    });
  });

  it('should use $id when title is missing', () => {
    expect(
      transformJsonSchemaToDocumentNode({
        $id: 'https://example.com/schema.json',
        type: 'string',
      }),
    ).toMatchObject({
      name: 'https://example.com/schema.json',
    });
  });

  it('should fall back to Schema when title and $id are missing', () => {
    expect(transformJsonSchemaToDocumentNode({ type: 'string' })).toMatchObject({
      name: 'Schema',
    });
  });

  it('should extract $defs as child model nodes', () => {
    expect(
      transformJsonSchemaToDocumentNode({
        title: 'Todo',
        type: 'object',
        $defs: {
          User: {
            title: 'User',
            type: 'object',
            'x-tags': ['people'],
          },
          InternalMeta: {
            type: 'object',
            'x-internal': true,
          },
        },
      }),
    ).toStrictEqual({
      type: 'model',
      uri: '/',
      name: 'Todo',
      data: {
        title: 'Todo',
        type: 'object',
        $defs: {
          User: {
            title: 'User',
            type: 'object',
            'x-tags': ['people'],
          },
          InternalMeta: {
            type: 'object',
            'x-internal': true,
          },
        },
      },
      tags: [],
      children: [
        {
          type: 'model',
          uri: '/defs/User',
          name: 'User',
          data: {
            title: 'User',
            type: 'object',
            'x-tags': ['people'],
          },
          tags: ['people'],
        },
        {
          type: 'model',
          uri: '/defs/InternalMeta',
          name: 'InternalMeta',
          data: {
            type: 'object',
            'x-internal': true,
          },
          tags: [],
        },
      ],
    });
  });

  it('should extract definitions when $defs is absent', () => {
    expect(
      transformJsonSchemaToDocumentNode({
        title: 'Pet',
        definitions: {
          Category: {
            title: 'Category',
            type: 'object',
          },
        },
      }),
    ).toMatchObject({
      children: [
        {
          type: 'model',
          uri: '/definitions/Category',
          name: 'Category',
        },
      ],
    });
  });

  it('should prefer $defs over definitions', () => {
    const node = transformJsonSchemaToDocumentNode({
      title: 'Both',
      $defs: {
        FromDefs: { type: 'string' },
      },
      definitions: {
        FromDefinitions: { type: 'string' },
      },
    });

    expect(node?.children).toHaveLength(1);
    expect(node?.children[0].uri).toBe('/defs/FromDefs');
  });
});
