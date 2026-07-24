import { TableOfContentsItem } from '@stoplight/elements-core';
import { NodeType } from '@stoplight/types';
import { JSONSchema7 } from 'json-schema';
import { defaults } from 'lodash';

import { SchemaDocumentNode } from '../../utils/json-schema/types';
import { SchemaNode } from '../../utils/oas/types';
import { TagGroup } from '../API/utils';

interface ComputeJsonSchemaTreeConfig {
  hideInternal?: boolean;
}

const defaultComputeJsonSchemaTreeConfig = {
  hideInternal: false,
};

export const isInternalSchemaNode = (node: SchemaDocumentNode | SchemaNode): boolean => {
  return !!node.data['x-internal' as keyof JSONSchema7];
};

const computeSchemaTagGroups = (documentNode: SchemaDocumentNode): { groups: TagGroup<SchemaNode>[]; ungrouped: SchemaNode[] } => {
  const groupsByTagId: { [tagId: string]: TagGroup<SchemaNode> } = {};
  const ungrouped: SchemaNode[] = [];
  const lowerCaseDocumentTags = documentNode.tags.map(tn => tn.toLowerCase());

  for (const node of documentNode.children) {
    for (const tagName of node.tags) {
      const tagId = tagName.toLowerCase();
      if (groupsByTagId[tagId]) {
        groupsByTagId[tagId].items.push(node);
      } else {
        const documentTagIndex = lowerCaseDocumentTags.findIndex(tn => tn === tagId);
        const documentTagName = documentNode.tags[documentTagIndex];
        groupsByTagId[tagId] = {
          title: documentTagName || tagName,
          items: [node],
        };
      }
    }
    if (node.tags.length === 0) {
      ungrouped.push(node);
    }
  }

  const orderedTagGroups = Object.entries(groupsByTagId)
    .sort(([g1], [g2]) => {
      const g1LC = g1.toLowerCase();
      const g2LC = g2.toLowerCase();
      const g1Idx = lowerCaseDocumentTags.findIndex(tn => tn === g1LC);
      const g2Idx = lowerCaseDocumentTags.findIndex(tn => tn === g2LC);

      if (g1Idx < 0 && g2Idx < 0) return 0;
      if (g1Idx < 0) return 1;
      if (g2Idx < 0) return -1;

      return g1Idx - g2Idx;
    })
    .map(([, tagGroup]) => tagGroup);

  return { groups: orderedTagGroups, ungrouped };
};

export const computeJsonSchemaTree = (documentNode: SchemaDocumentNode, config: ComputeJsonSchemaTreeConfig = {}) => {
  const mergedConfig = defaults(config, defaultComputeJsonSchemaTreeConfig);
  const tree: TableOfContentsItem[] = [];

  tree.push({
    id: '/',
    slug: '/',
    title: 'Overview',
    type: 'overview',
    meta: '',
    index: '0-',
  });

  let schemaNodes = [...documentNode.children];
  if (mergedConfig.hideInternal) {
    schemaNodes = schemaNodes.filter(n => !isInternalSchemaNode(n));
  }

  if (schemaNodes.length === 0) {
    return tree;
  }

  tree.push({
    title: 'Schemas',
  });

  const scopedDocumentNode: SchemaDocumentNode = {
    ...documentNode,
    children: schemaNodes,
  };

  const { groups, ungrouped } = computeSchemaTagGroups(scopedDocumentNode);

  ungrouped.forEach(node => {
    tree.push({
      id: node.uri,
      slug: node.uri,
      title: node.name,
      type: NodeType.Model,
      meta: '',
      index: '0-',
    });
  });

  groups.forEach(group => {
    const items = group.items.map(node => ({
      id: node.uri,
      slug: node.uri,
      title: node.name,
      type: NodeType.Model as const,
      meta: '',
      index: '0-',
    }));

    if (items.length > 0) {
      tree.push({
        title: group.title,
        items,
        itemsType: NodeType.Model,
      });
    }
  });

  return tree;
};
