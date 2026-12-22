///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { Injectable } from '@angular/core';
import { FcConnector, FcEdge, FcModel, FcNode, fcTopSort, ModelvalidationError } from './ngx-flowchart.models';
import { indexNodesByConnector } from './connector-index';

@Injectable()
export class FcModelValidationService {

  public validateModel(model: FcModel): FcModel {
    this.validateNodes(model.nodes);
    this._validateEdges(model.edges, model.nodes);
    return model;
  }

  public validateNodes(nodes: Array<FcNode>): Array<FcNode> {
    const ids = new Set<string>();
    nodes.forEach((node) => {
      this.validateNode(node);
      if (ids.has(node.id)) {
        throw new ModelvalidationError('Id not unique.');
      }
      ids.add(node.id);
    });
    const connectorIds = new Set<string>();
    nodes.forEach((node) => {
      node.connectors.forEach((connector) => {
        if (connectorIds.has(connector.id)) {
          throw new ModelvalidationError('Id not unique.');
        }
        connectorIds.add(connector.id);
      });
    });
    return nodes;
  }

  public validateNode(node: FcNode): FcNode {
    if (node.id === undefined) {
      throw new ModelvalidationError('Id not valid.');
    }
    if (typeof node.name !== 'string') {
      throw new ModelvalidationError('Name not valid.');
    }
    if (typeof node.x !== 'number' || node.x < 0 || Math.round(node.x) !== node.x) {
      throw new ModelvalidationError('Coordinates not valid.');
    }
    if (typeof node.y !== 'number' || node.y < 0 || Math.round(node.y) !== node.y) {
      throw new ModelvalidationError('Coordinates not valid.');
    }
    if (!Array.isArray(node.connectors)) {
      throw new ModelvalidationError('Connectors not valid.');
    }
    node.connectors.forEach((connector) => {
      this.validateConnector(connector);
    });
    return node;
  }

  private _validateEdges(edges: Array<FcEdge>, nodes: Array<FcNode>): Array<FcEdge> {
    const nodesByConnector = indexNodesByConnector(nodes);
    edges.forEach((edge) => {
      this._validateEdge(edge, nodesByConnector);
    });
    const connected = new Map<string, Set<string>>();
    edges.forEach((edge) => {
      const source = edge.source!;
      const destination = edge.destination!;
      if (connected.get(source)?.has(destination) || connected.get(destination)?.has(source)) {
        throw new ModelvalidationError('Duplicated edge.');
      }
      if (!connected.has(source)) {
        connected.set(source, new Set());
      }
      connected.get(source)!.add(destination);
    });
    if (fcTopSort({nodes, edges}) === null) {
      throw new ModelvalidationError('Graph has a circle.');
    }
    return edges;
  }

  public validateEdges(edges: Array<FcEdge>, nodes: Array<FcNode>): Array<FcEdge> {
    this.validateNodes(nodes);
    return this._validateEdges(edges, nodes);
  }

  private _validateEdge(edge: FcEdge, nodesByConnector: Map<string, FcNode>): FcEdge {
    if (edge.source === undefined) {
      throw new ModelvalidationError('Source not valid.');
    }
    if (edge.destination === undefined) {
      throw new ModelvalidationError('Destination not valid.');
    }
    if (edge.source === edge.destination) {
      throw new ModelvalidationError('Edge with same source and destination connectors.');
    }
    const sourceNode = nodesByConnector.get(edge.source);
    if (sourceNode === undefined) {
      throw new ModelvalidationError('Source not valid.');
    }
    const destinationNode = nodesByConnector.get(edge.destination);
    if (destinationNode === undefined) {
      throw new ModelvalidationError('Destination not valid.');
    }
    if (sourceNode === destinationNode) {
      throw new ModelvalidationError('Edge with same source and destination nodes.');
    }
    return edge;
  }

  public validateEdge(edge: FcEdge, nodes: Array<FcNode>): FcEdge {
    this.validateNodes(nodes);
    return this._validateEdge(edge, indexNodesByConnector(nodes));
  }

  public validateConnector(connector: FcConnector): FcConnector {
    if (connector.id === undefined) {
      throw new ModelvalidationError('Id not valid.');
    }
    if (connector.type === undefined || connector.type === null || typeof connector.type !== 'string') {
      throw new ModelvalidationError('Type not valid.');
    }
    return connector;
  }

}
