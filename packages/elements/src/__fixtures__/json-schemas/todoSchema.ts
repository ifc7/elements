export const todoSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  $id: 'https://example.com/todo.schema.json',
  title: 'Todo',
  description: 'A todo item used across the application.',
  type: 'object',
  required: ['id', 'title'],
  properties: {
    id: {
      type: 'integer',
      description: 'Unique identifier for the todo.',
    },
    title: {
      type: 'string',
      description: 'Title of the todo.',
      minLength: 1,
    },
    completed: {
      type: 'boolean',
      default: false,
    },
    assignee: {
      $ref: '#/$defs/User',
    },
  },
  $defs: {
    User: {
      title: 'User',
      type: 'object',
      required: ['id', 'name'],
      properties: {
        id: {
          type: 'integer',
        },
        name: {
          type: 'string',
        },
        email: {
          type: 'string',
          format: 'email',
        },
      },
      'x-tags': ['people'],
    },
    InternalMeta: {
      title: 'InternalMeta',
      type: 'object',
      properties: {
        source: {
          type: 'string',
        },
      },
      'x-internal': true,
    },
  },
};
