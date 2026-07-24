import { computeJsonSchemaTree, isInternalSchemaNode } from '../utils';
import { transformJsonSchemaToDocumentNode } from '../../../utils/json-schema';
import { todoSchema } from '../../../__fixtures__/json-schemas/todoSchema';

describe('JsonSchema utils', () => {
  const documentNode = transformJsonSchemaToDocumentNode(todoSchema)!;

  describe('isInternalSchemaNode', () => {
    it('detects x-internal on schema nodes', () => {
      const internal = documentNode.children.find(child => child.name === 'InternalMeta')!;
      const external = documentNode.children.find(child => child.name === 'User')!;

      expect(isInternalSchemaNode(internal)).toBe(true);
      expect(isInternalSchemaNode(external)).toBe(false);
    });
  });

  describe('computeJsonSchemaTree', () => {
    it('includes overview and schema nodes', () => {
      expect(computeJsonSchemaTree(documentNode)).toEqual([
        {
          id: '/',
          slug: '/',
          title: 'Overview',
          type: 'overview',
          meta: '',
          index: '0-',
        },
        {
          title: 'Schemas',
        },
        {
          id: '/defs/InternalMeta',
          slug: '/defs/InternalMeta',
          title: 'InternalMeta',
          type: 'model',
          meta: '',
          index: '0-',
        },
        {
          title: 'people',
          items: [
            {
              id: '/defs/User',
              slug: '/defs/User',
              title: 'User',
              type: 'model',
              meta: '',
              index: '0-',
            },
          ],
          itemsType: 'model',
        },
      ]);
    });

    it('hides internal schemas when hideInternal is true', () => {
      const tree = computeJsonSchemaTree(documentNode, { hideInternal: true });
      expect(tree).not.toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            title: 'InternalMeta',
          }),
        ]),
      );
      expect(tree).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            title: 'people',
          }),
        ]),
      );
    });
  });
});
