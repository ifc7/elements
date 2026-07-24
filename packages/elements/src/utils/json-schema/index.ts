import { encodePointerFragment } from '@stoplight/json';
import { NodeType } from '@stoplight/types';
import { isPlainObject } from 'lodash';
import { JSONSchema7 } from 'json-schema';

import { SchemaNode } from '../oas/types';
import { SchemaDocumentNode } from './types';

const isJsonSchemaDocument = (parsed: unknown): parsed is JSONSchema7 => isPlainObject(parsed);

const getSchemaName = (schema: JSONSchema7): string => {
  if (typeof schema.title === 'string' && schema.title.length > 0) {
    return schema.title;
  }

  if (typeof schema.$id === 'string' && schema.$id.length > 0) {
    return schema.$id;
  }

  return 'Schema';
};

const getSchemaTags = (schema: JSONSchema7): string[] => {
  const tags = schema['x-tags' as keyof JSONSchema7];
  if (!Array.isArray(tags)) return [];
  return (tags as unknown[]).filter((tag): tag is string => typeof tag === 'string');
};

const getDefinitions = (
  schema: JSONSchema7,
): { containerKey: 'defs' | 'definitions'; definitions: Record<string, unknown> } | null => {
  // Prefer $defs (2019-09+) over definitions (draft-04/07)
  const defs = schema['$defs' as keyof JSONSchema7];
  if (isPlainObject(defs) && Object.keys(defs as object).length > 0) {
    return { containerKey: 'defs', definitions: defs as Record<string, unknown> };
  }

  const definitions = schema.definitions;
  if (isPlainObject(definitions) && Object.keys(definitions as object).length > 0) {
    return { containerKey: 'definitions', definitions: definitions as Record<string, unknown> };
  }

  return null;
};

const computeChildNodes = (schema: JSONSchema7): SchemaNode[] => {
  const definitions = getDefinitions(schema);
  if (!definitions) return [];

  const nodes: SchemaNode[] = [];

  for (const [key, value] of Object.entries(definitions.definitions)) {
    if (!isPlainObject(value) || key.startsWith('x-')) continue;

    const childSchema = value as JSONSchema7;
    const encodedKey = encodePointerFragment(key);

    nodes.push({
      type: NodeType.Model,
      uri: `/${definitions.containerKey}/${encodedKey}`,
      data: childSchema,
      name: typeof childSchema.title === 'string' && childSchema.title.length > 0 ? childSchema.title : key,
      tags: getSchemaTags(childSchema),
    });
  }

  return nodes;
};

export function transformJsonSchemaToDocumentNode(document: unknown): SchemaDocumentNode | null {
  if (!isJsonSchemaDocument(document)) {
    return null;
  }

  return {
    type: NodeType.Model,
    uri: '/',
    name: getSchemaName(document),
    data: document,
    tags: getSchemaTags(document),
    children: computeChildNodes(document),
  };
}

export type { SchemaDocumentNode } from './types';
