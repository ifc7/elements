import {
  InlineRefResolverProvider,
  NonIdealState,
  RoutingProps,
  useBundleRefsIntoDocument,
  useParsedValue,
  useResponsiveLayout,
  withMosaicProvider,
  withPersistenceBoundary,
  withQueryClientProvider,
  withRouter,
  withStyles,
} from '@ifc7/elements-core';
import { ExtensionAddonRenderer } from '@ifc7/elements-core/components/Docs';
import { Box, Flex, Icon } from '@stoplight/mosaic';
import { flow, isPlainObject } from 'lodash';
import * as React from 'react';
import { useQuery } from 'react-query';
import { useLocation } from 'react-router-dom';

import { JsonSchemaWithResponsiveSidebarLayout } from '../components/JsonSchema/JsonSchemaWithResponsiveSidebarLayout';
import { JsonSchemaWithSidebarLayout } from '../components/JsonSchema/JsonSchemaWithSidebarLayout';
import { JsonSchemaWithStackedLayout } from '../components/JsonSchema/JsonSchemaWithStackedLayout';
import { useExportDocumentProps } from '../hooks/useExportDocumentProps';
import { transformJsonSchemaToDocumentNode } from '../utils/json-schema';

export type JsonSchemaProps = JsonSchemaPropsWithDocument | JsonSchemaPropsWithUrl;

export type JsonSchemaPropsWithUrl = {
  /**
   * Specify the URL of the input JSON Schema document here.
   *
   * Mutually exclusive with `schemaDescriptionDocument`.
   */
  schemaDescriptionUrl: string;
} & CommonJsonSchemaProps;

export type JsonSchemaPropsWithDocument = {
  /**
   * You can specify the input JSON Schema document here directly in JSON or YAML format.
   *
   * Mutually exclusive with `schemaDescriptionUrl`.
   */
  schemaDescriptionDocument: string | object;
  schemaDescriptionUrl?: string;
} & CommonJsonSchemaProps;

export interface CommonJsonSchemaProps extends RoutingProps {
  /**
   * The JsonSchema component supports two layout options.
   *
   * - Sidebar: Navigation on the left side, resembles Stoplight Platform.
   * - Stacked: No sidebar, resembles the structure of Swagger UI.
   *
   * @default "sidebar"
   */
  layout?: 'sidebar' | 'stacked' | 'responsive';
  logo?: string;

  /**
   * Hides models marked as internal
   * @default false
   */
  hideInternal?: boolean;

  /**
   * Hides export button from being displayed in overview page
   * @default false
   */
  hideExport?: boolean;

  /**
   * The amount of references deep should be presented.
   * @default undefined
   */
  maxRefDepth?: number;
  /** Documents referenced by absolute URL (e.g. other hub interfaces), keyed by URL without fragment. */
  externalDocuments?: Record<string, unknown>;

  /**
   * Allows to define renderers for vendor extensions
   */
  renderExtensionAddon?: ExtensionAddonRenderer;

  outerRouter?: boolean;
}

const propsAreWithDocument = (props: JsonSchemaProps): props is JsonSchemaPropsWithDocument => {
  return props.hasOwnProperty('schemaDescriptionDocument');
};

export const JsonSchemaImpl: React.FC<JsonSchemaProps> = props => {
  const {
    layout = 'sidebar',
    schemaDescriptionUrl = '',
    logo,
    hideInternal,
    hideExport,
    maxRefDepth,
    externalDocuments,
    renderExtensionAddon,
    basePath,
    outerRouter = false,
  } = props;
  const location = useLocation();
  const schemaDescriptionDocument = propsAreWithDocument(props) ? props.schemaDescriptionDocument : undefined;
  const { isResponsiveLayoutEnabled } = useResponsiveLayout();

  const { data: fetchedDocument, error } = useQuery(
    [schemaDescriptionUrl],
    () =>
      fetch(schemaDescriptionUrl).then(res => {
        if (res.ok) {
          return res.text();
        }
        throw new Error(`Unable to load description document, status code: ${res.status}`);
      }),
    {
      enabled: schemaDescriptionUrl !== '' && !schemaDescriptionDocument,
    },
  );

  const document = schemaDescriptionDocument || fetchedDocument || '';
  const parsedDocument = useParsedValue(document);
  const bundledDocument = useBundleRefsIntoDocument(parsedDocument, { baseUrl: schemaDescriptionUrl });
  const documentNode = React.useMemo(() => transformJsonSchemaToDocumentNode(bundledDocument), [bundledDocument]);
  const exportProps = useExportDocumentProps({ originalDocument: document, bundledDocument });
  const hasInvalidSchemaDocument = parsedDocument !== '' && parsedDocument != null && !isPlainObject(parsedDocument);

  if (error) {
    return (
      <Flex justify="center" alignItems="center" w="full" minH="screen">
        <NonIdealState
          title="Document could not be loaded"
          description="The JSON Schema document could not be fetched. This could indicate connectivity problems, or issues with the server hosting the spec."
          icon="exclamation-triangle"
        />
      </Flex>
    );
  }

  if (hasInvalidSchemaDocument || (bundledDocument && !documentNode)) {
    return (
      <Flex justify="center" alignItems="center" w="full" minH="screen">
        <NonIdealState
          title="Failed to parse JSON Schema file"
          description="Please make sure your JSON Schema file is valid and try again"
        />
      </Flex>
    );
  }

  if (!bundledDocument || !documentNode) {
    return (
      <Flex justify="center" alignItems="center" w="full" minH="screen" color="light">
        <Box as={Icon} icon={['fal', 'circle-notch']} size="3x" spin />
      </Flex>
    );
  }

  return (
    <InlineRefResolverProvider
      document={parsedDocument}
      maxRefDepth={maxRefDepth}
      externalDocuments={externalDocuments}
    >
      {layout === 'stacked' && (
        <JsonSchemaWithStackedLayout
          documentNode={documentNode}
          hideInternal={hideInternal}
          hideExport={hideExport}
          exportProps={exportProps}
          renderExtensionAddon={renderExtensionAddon}
          location={location}
        />
      )}
      {layout === 'sidebar' && (
        <JsonSchemaWithSidebarLayout
          logo={logo}
          documentNode={documentNode}
          hideInternal={hideInternal}
          hideExport={hideExport}
          exportProps={exportProps}
          renderExtensionAddon={renderExtensionAddon}
          basePath={basePath}
          outerRouter={outerRouter}
        />
      )}
      {layout === 'responsive' && (
        <JsonSchemaWithResponsiveSidebarLayout
          logo={logo}
          documentNode={documentNode}
          hideInternal={hideInternal}
          hideExport={hideExport}
          exportProps={exportProps}
          renderExtensionAddon={renderExtensionAddon}
          compact={isResponsiveLayoutEnabled}
          basePath={basePath}
          outerRouter={outerRouter}
        />
      )}
    </InlineRefResolverProvider>
  );
};

export const JsonSchema = flow(
  withRouter,
  withStyles,
  withPersistenceBoundary,
  withMosaicProvider,
  withQueryClientProvider,
)(JsonSchemaImpl);
