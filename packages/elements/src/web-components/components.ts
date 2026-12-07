import { createElementClass } from '@ifc7/elements-core';

import { API, JsonSchema } from '../index';

export const ApiElement = createElementClass(API, {
  apiDescriptionUrl: { type: 'string', defaultValue: '' },
  apiDescriptionDocument: { type: 'string', defaultValue: '' },
  basePath: { type: 'string' },
  staticRouterPath: { type: 'string' },
  router: { type: 'string' },
  layout: { type: 'string' },
  hideTryItPanel: { type: 'boolean' },
  hideTryIt: { type: 'boolean' },
  hideSamples: { type: 'boolean' },
  hideServerInfo: { type: 'boolean' },
  hideSecurityInfo: { type: 'boolean' },
  hideSchemas: { type: 'boolean' },
  hideInternal: { type: 'boolean' },
  hideExport: { type: 'boolean' },
  logo: { type: 'string' },
  tryItCredentialsPolicy: { type: 'string' },
  tryItCorsProxy: { type: 'string' },
  maxRefDepth: { type: 'number' },
  externalDocuments: { type: 'object', defaultValue: {} },
  renderExtensionAddon: { type: 'function' },
  outerRouter: { type: 'boolean' },
});

export const JsonSchemaElement = createElementClass(JsonSchema, {
  schemaDescriptionUrl: { type: 'string', defaultValue: '' },
  schemaDescriptionDocument: { type: 'string', defaultValue: '' },
  basePath: { type: 'string' },
  staticRouterPath: { type: 'string' },
  router: { type: 'string' },
  layout: { type: 'string' },
  hideInternal: { type: 'boolean' },
  hideExport: { type: 'boolean' },
  logo: { type: 'string' },
  maxRefDepth: { type: 'number' },
  externalDocuments: { type: 'object', defaultValue: {} },
  renderExtensionAddon: { type: 'function' },
  outerRouter: { type: 'boolean' },
});
