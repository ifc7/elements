import { NodeType } from '@stoplight/types';
import { JSONSchema7 } from 'json-schema';

import { SchemaNode } from '../oas/types';

export type SchemaDocumentNode = {
  type: NodeType.Model;
  uri: '/';
  name: string;
  data: JSONSchema7;
  tags: string[];
  children: SchemaNode[];
};
