import { resolveInlineRef } from '@stoplight/json';
import { Dictionary } from '@stoplight/types';
import { isArray, isPlainObject } from 'lodash';

export type ReferenceInfo = {
  source: string | null;
  pointer: string | null;
};

export type ReferenceResolver = (ref: ReferenceInfo, propertyPath: string[] | null, currentObject?: object) => any;

/**
 * Documents the current document may reference by absolute URL, keyed by URL without fragment,
 * e.g. `https://hub.example/i/acme/schemas`.
 */
export type ExternalDocuments = Record<string, unknown>;

const ABSOLUTE_URL = /^https?:\/\//i;

const normalizeSource = (source: string) => source.replace(/\/+$/, '');

/**
 * Splits a `$ref` value into its source and pointer. Only absolute http(s) URLs are split:
 * `https://host/i/owner/name#/$defs/X` becomes `{ source: 'https://host/i/owner/name', pointer: '#/$defs/X' }`.
 * Any other ref (e.g. `#/components/schemas/X`) is returned unchanged as a pointer with no source.
 */
export const parseRef = (ref: string): ReferenceInfo => {
  if (!ABSOLUTE_URL.test(ref)) {
    return { source: null, pointer: ref };
  }
  const hashIndex = ref.indexOf('#');
  if (hashIndex === -1) {
    return { source: ref, pointer: '#' };
  }
  return { source: ref.slice(0, hashIndex), pointer: ref.slice(hashIndex) };
};

// Refs inside an external document are relative to that document, so make them absolute
// to keep them resolvable once the content is read from the referencing document.
const absolutizeRefs = (value: unknown, source: string): unknown => {
  if (isArray(value)) return value.map(item => absolutizeRefs(item, source));
  if (!isPlainObject(value)) return value;

  const result: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    result[key] =
      key === '$ref' && typeof child === 'string' && child.startsWith('#')
        ? `${source}${child}`
        : absolutizeRefs(child, source);
  }
  return result;
};

export const defaultResolver = (contextObject: object, externalDocuments?: ExternalDocuments): ReferenceResolver => {
  const absolutized = new Map<string, object>();

  const getExternalDocument = (source: string): object | undefined => {
    const key = normalizeSource(source);
    const cached = absolutized.get(key);
    if (cached) return cached;

    const entry = Object.entries(externalDocuments ?? {}).find(([url]) => normalizeSource(url) === key);
    if (!entry || !isPlainObject(entry[1])) return undefined;

    const doc = absolutizeRefs(entry[1], key) as object;
    absolutized.set(key, doc);
    return doc;
  };

  return ({ pointer, source }, _, currentObject) => {
    let activeObject = contextObject ?? currentObject;

    if (pointer === null) {
      return null;
    }

    if (source) {
      const externalDocument = getExternalDocument(source);
      if (!externalDocument) {
        throw new ReferenceError(`Could not resolve '${source}${pointer}': interface is not available`);
      }
      activeObject = externalDocument;
    }

    if (pointer === '#') {
      return activeObject;
    }

    const resolved = resolveInlineRef(activeObject as Dictionary<string>, pointer);

    if (resolved) return resolved;

    throw new ReferenceError(`Could not resolve '${source ?? ''}${pointer}`);
  };
};
