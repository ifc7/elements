import {
  ElementsOptionsProvider,
  ExportButtonProps,
  ParsedDocs,
  resolveRelativeLink,
  ResponsiveSidebarLayout,
} from '@stoplight/elements-core';
import { ExtensionAddonRenderer } from '@stoplight/elements-core/components/Docs';
import { NodeType } from '@stoplight/types';
import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { SchemaDocumentNode } from '../../utils/json-schema/types';
import { findFirstNodeSlug, resolveRelativePath } from '../API/utils';
import { computeJsonSchemaTree, isInternalSchemaNode } from './utils';

type ResponsiveLayoutProps = {
  documentNode: SchemaDocumentNode;
  logo?: string;
  hideInternal?: boolean;
  hideExport?: boolean;
  exportProps?: ExportButtonProps;
  compact?: number | boolean;
  renderExtensionAddon?: ExtensionAddonRenderer;
  basePath?: string;
  outerRouter?: boolean;
};

export const JsonSchemaWithResponsiveSidebarLayout: React.FC<ResponsiveLayoutProps> = ({
  documentNode,
  logo,
  hideInternal,
  hideExport,
  exportProps,
  compact,
  renderExtensionAddon,
  basePath = '/',
  outerRouter = false,
}) => {
  const container = React.useRef<HTMLDivElement>(null);
  const tree = React.useMemo(() => computeJsonSchemaTree(documentNode, { hideInternal }), [documentNode, hideInternal]);
  const location = useLocation();
  const { pathname: currentPath } = location;
  const relativePath = resolveRelativePath(currentPath, basePath, outerRouter);

  const isRootPath = relativePath === '/';
  const node = isRootPath ? documentNode : documentNode.children.find(child => child.uri === relativePath);

  const layoutOptions = React.useMemo(
    () => ({
      compact,
      hideExport: hideExport || !isRootPath,
    }),
    [compact, hideExport, isRootPath],
  );

  if (!node) {
    const firstSlug = findFirstNodeSlug(tree);

    if (firstSlug) {
      return <Navigate to={resolveRelativeLink(firstSlug)} replace />;
    }
  }

  if (hideInternal && node && isInternalSchemaNode(node)) {
    return <Navigate to={resolveRelativeLink('/')} replace />;
  }

  const handleTocClick = () => {
    if (container.current) {
      container.current.scrollIntoView();
    }
  };

  return (
    <ResponsiveSidebarLayout
      onTocClick={handleTocClick}
      tree={tree}
      logo={logo}
      ref={container}
      name={documentNode.name}
    >
      {node && (
        <ElementsOptionsProvider renderExtensionAddon={renderExtensionAddon}>
          <ParsedDocs
            key={relativePath}
            uri={relativePath}
            node={{ type: NodeType.Model, data: node.data }}
            nodeTitle={node.name}
            layoutOptions={layoutOptions}
            location={location}
            exportProps={exportProps}
            renderExtensionAddon={renderExtensionAddon}
          />
        </ElementsOptionsProvider>
      )}
    </ResponsiveSidebarLayout>
  );
};
