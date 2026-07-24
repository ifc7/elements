export const draft07DefinitionsSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'Pet',
  type: 'object',
  properties: {
    name: {
      type: 'string',
    },
    category: {
      $ref: '#/definitions/Category',
    },
  },
  definitions: {
    Category: {
      title: 'Category',
      type: 'object',
      properties: {
        id: {
          type: 'integer',
        },
        name: {
          type: 'string',
        },
      },
    },
  },
};
