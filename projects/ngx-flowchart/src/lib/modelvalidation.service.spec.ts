///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { describe, expect, it } from 'vitest';
import { FcEdge, FcNode, fcTopSort, ModelvalidationError } from './ngx-flowchart.models';
import { FcModelValidationService } from './modelvalidation.service';

const node = (id: string): FcNode => ({
  id, name: id, x: 0, y: 0,
  connectors: [{ id: `${id}-in`, type: 'leftConnector' }, { id: `${id}-out`, type: 'rightConnector' }]
});
const edge = (from: string, to: string): FcEdge => ({ source: `${from}-out`, destination: `${to}-in` });

describe('FcModelValidationService', () => {
  const service = new FcModelValidationService();
  const nodes = ['a', 'b', 'c'].map(node);

  it('accepts a valid graph and returns the edges', () => {
    const edges = [edge('a', 'b'), edge('b', 'c'), edge('a', 'c')];
    expect(service.validateEdges(edges, nodes)).toBe(edges);
  });

  it.each<[string, FcEdge[], string]>([
    ['a missing source', [{ destination: 'b-in' }], 'Source not valid.'],
    ['a missing destination', [{ source: 'a-out' }], 'Destination not valid.'],
    ['an unknown source', [{ source: 'x', destination: 'b-in' }], 'Source not valid.'],
    ['an unknown destination', [{ source: 'a-out', destination: 'x' }], 'Destination not valid.'],
    ['the same connector twice', [{ source: 'a-out', destination: 'a-out' }], 'Edge with same source and destination connectors.'],
    ['an edge within one node', [edge('a', 'a')], 'Edge with same source and destination nodes.'],
    ['a duplicate', [edge('a', 'b'), edge('a', 'b')], 'Duplicated edge.'],
    ['a reversed duplicate', [edge('a', 'b'), { source: 'b-in', destination: 'a-out' }], 'Duplicated edge.'],
    ['a cycle', [edge('a', 'b'), edge('b', 'c'), edge('c', 'a')], 'Graph has a circle.'],
    ['an invalid edge before a duplicate', [edge('a', 'b'), edge('a', 'b'), edge('a', 'x')], 'Destination not valid.']
  ])('rejects %s', (_name, edges, message) => {
    let error: unknown;
    try {
      service.validateEdges(edges, nodes);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ModelvalidationError);
    expect(error).toBeInstanceOf(Error);
    expect(String(error)).toBe(`ModelvalidationError: ${message}`);
    expect((error as ModelvalidationError).message).toBe(message);
  });

  it('rejects duplicate node and connector ids', () => {
    expect(() => service.validateNodes([node('a'), node('a')])).toThrow('Id not unique.');
    expect(() => service.validateNodes([node('a'), { ...node('b'), connectors: node('a').connectors }])).toThrow('Id not unique.');
  });
});

describe('fcTopSort', () => {
  it('orders nodes along the edges', () => {
    const nodes = ['a', 'b', 'c', 'd'].map(node);
    const edges = [edge('a', 'b'), edge('a', 'c'), edge('b', 'd'), edge('c', 'd')];
    expect(fcTopSort({ nodes, edges })).toEqual(['a', 'c', 'b', 'd']);
  });

  it('returns null for a cycle', () => {
    expect(fcTopSort({ nodes: ['a', 'b'].map(node), edges: [edge('a', 'b'), edge('b', 'a')] })).toBeNull();
  });
});
