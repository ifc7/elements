export const simpleObjectSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'SimpleObject',
  description: 'A simple object without definitions.',
  type: 'object',
  properties: {
    name: {
      type: 'string',
    },
    age: {
      type: 'integer',
      minimum: 0,
    },
  },
};
