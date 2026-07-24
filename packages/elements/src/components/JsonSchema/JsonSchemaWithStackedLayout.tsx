import { Docs, ExportButtonProps } from '@stoplight/elements-core';
import { ExtensionAddonRenderer } from '@stoplight/elements-core/components/Docs';
import { Box, Flex, Heading } from '@stoplight/mosaic';
import { NodeType } from '@stoplight/types';
import * as React from 'react';

import { SchemaDocumentNode } from '../../utils/json-schema/types';
import { isInternalSchemaNode } from './utils';

interface Location {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
  key: string;
}

type StackedLayoutProps = {
  documentNode: SchemaDocumentNode;
  hideInternal?: boolean;
  hideExport?: boolean;
  exportProps?: ExportButtonProps;
  showPoweredByLink?: boolean;
  location: Location;
  renderExtensionAddon?: ExtensionAddonRenderer;
};

export const JsonSchemaWithStackedLayout: React.FC<StackedLayoutProps> = ({
  documentNode,
  hideInternal,
  hideExport,
  exportProps,
  renderExtensionAddon,
  showPoweredByLink = true,
  location,
}) => {
  const childNodes = hideInternal
    ? documentNode.children.filter(node => !isInternalSchemaNode(node))
    : documentNode.children;

  return (
    <Flex w="full" flexDirection="col" m="auto" className="sl-max-w-4xl">
      <Box w="full" borderB>
        <Docs
          className="sl-mx-auto"
          nodeData={documentNode.data}
          nodeTitle={documentNode.name}
          nodeType={NodeType.Model}
          location={location}
          layoutOptions={{ showPoweredByLink, hideExport }}
          exportProps={exportProps}
          renderExtensionAddon={renderExtensionAddon}
        />
      </Box>

      {childNodes.length > 0 ? (
        <Heading size={2} mt={10} mb={4}>
          Schemas
        </Heading>
      ) : null}

      {childNodes.map(node => (
        <Box key={node.uri} w="full" borderB py={10}>
          <Docs
            className="sl-mx-auto"
            nodeData={node.data}
            nodeTitle={node.name}
            nodeType={NodeType.Model}
            location={location}
            layoutOptions={{ hideExport: true }}
            renderExtensionAddon={renderExtensionAddon}
          />
        </Box>
      ))}
    </Flex>
  );
};
