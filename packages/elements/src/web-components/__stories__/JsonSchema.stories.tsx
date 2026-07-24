import '../index';

import React from 'react';

import { todoSchema } from '../../__fixtures__/json-schemas/todoSchema';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elements-json-schema': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

const Template = (props: any) => <elements-json-schema {...props} />;

export default {
  title: 'web-components/JsonSchema',
  argTypes: {
    schemaDescriptionUrl: {
      control: 'text',
    },
    schemaDescriptionDocument: { control: 'text' },
    layout: {
      control: { type: 'inline-radio', options: ['sidebar', 'stacked', 'responsive'] },
      defaultValue: 'sidebar',
    },
  },
};

export const TodoSchema = Template.bind({});
TodoSchema.args = {
  schemaDescriptionDocument: JSON.stringify(todoSchema, null, 2),
};
TodoSchema.storyName = 'Todo Schema with $defs';
