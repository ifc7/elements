import {
  type CustomLinkComponent,
  ElementsOptionsProvider,
  ExportButtonProps,
  Logo,
  ParsedDocs,
  PoweredByLink,
  resolveRelativeLink,
  SidebarLayout,
  TableOfContents,
  TableOfContentsItem,
} from '@stoplight/elements-core';
import { ExtensionAddonRenderer } from '@stoplight/elements-core/components/Docs';
import { Flex, Heading } from '@stoplight/mosaic';
import { NodeType } from '@stoplight/types';
import * as React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';

import { SchemaDocumentNode } from '../../utils/json-schema/types';
import { findFirstNodeSlug, resolveRelativePath } from '../API/utils';
import { computeJsonSchemaTree, isInternalSchemaNode } from './utils';

type SidebarLayoutProps = {
  documentNode: SchemaDocumentNode;
  logo?: string;
  hideInternal?: boolean;
  hideExport?: boolean;
  exportProps?: ExportButtonProps;
  renderExtensionAddon?: ExtensionAddonRenderer;
  basePath?: string;
  outerRouter?: boolean;
};

export const JsonSchemaWithSidebarLayout: React.FC<SidebarLayoutProps> = ({
  documentNode,
  logo,
  hideInternal,
  hideExport,
  exportProps,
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
      hideExport: hideExport || !isRootPath,
    }),
    [hideExport, isRootPath],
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

  const sidebar = (
    <Sidebar documentNode={documentNode} logo={logo} container={container} pathname={relativePath} tree={tree} />
  );

  return (
    <SidebarLayout ref={container} sidebar={sidebar}>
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
    </SidebarLayout>
  );
};

type SidebarProps = {
  documentNode: SchemaDocumentNode;
  logo?: string;
  container: React.RefObject<HTMLElement>;
  pathname: string;
  tree: TableOfContentsItem[];
};

export const Sidebar: React.FC<SidebarProps> = ({ documentNode, logo, container, pathname, tree }) => {
  const handleTocClick = () => {
    if (container.current) {
      container.current.scrollIntoView();
    }
  };

  return (
    <>
      <Flex ml={4} mb={5} alignItems="center">
        {logo ? <Logo logo={{ url: logo, altText: 'logo' }} /> : null}
        <Heading size={4}>{documentNode.name}</Heading>
      </Flex>
      <Flex flexGrow flexShrink overflowY="auto" direction="col">
        <TableOfContents
          tree={tree}
          activeId={pathname}
          Link={Link as CustomLinkComponent}
          onLinkClick={handleTocClick}
        />
      </Flex>
      <PoweredByLink source={documentNode.name} pathname={pathname} packageType="elements" />
    </>
  );
};
Sidebar.displayName = 'JsonSchemaSidebar';
