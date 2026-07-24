import { Story } from '@storybook/react';
import * as React from 'react';

import { draft07DefinitionsSchema } from '../__fixtures__/json-schemas/draft07DefinitionsSchema';
import { simpleObjectSchema } from '../__fixtures__/json-schemas/simpleObjectSchema';
import { todoSchema } from '../__fixtures__/json-schemas/todoSchema';
import { JsonSchema, JsonSchemaProps } from './JsonSchema';

export default {
  title: 'Public/JsonSchema',
  component: JsonSchema,
  argTypes: {
    schemaDescriptionDocument: { control: 'text', type: { required: false }, table: { category: 'Input' } },
    schemaDescriptionUrl: { control: 'text', table: { category: 'Input' } },
    layout: {
      control: { type: 'inline-radio' },
      table: { category: 'UI' },
    },
    basePath: { table: { category: 'Routing' } },
    router: { table: { category: 'Routing' } },
  },
  args: {
    router: 'memory',
  },
};

const Template: Story<JsonSchemaProps> = args => <JsonSchema {...args} />;

export const TodoWithDefs = Template.bind({});
TodoWithDefs.args = {
  schemaDescriptionDocument: JSON.stringify(todoSchema, null, 2),
};
TodoWithDefs.storyName = 'Todo Schema with $defs';

export const SimpleObject = Template.bind({});
SimpleObject.args = {
  schemaDescriptionDocument: JSON.stringify(simpleObjectSchema, null, 2),
};
SimpleObject.storyName = 'Simple Object';

export const Draft07Definitions = Template.bind({});
Draft07Definitions.args = {
  schemaDescriptionDocument: JSON.stringify(draft07DefinitionsSchema, null, 2),
};
Draft07Definitions.storyName = 'Draft-07 definitions';

export const StackedLayout = Template.bind({});
StackedLayout.args = {
  schemaDescriptionDocument: JSON.stringify(todoSchema, null, 2),
  layout: 'stacked',
};
StackedLayout.storyName = 'Stacked Layout';

export const HideInternal = Template.bind({});
HideInternal.args = {
  schemaDescriptionDocument: JSON.stringify(todoSchema, null, 2),
  hideInternal: true,
};
HideInternal.storyName = 'Hide Internal';
