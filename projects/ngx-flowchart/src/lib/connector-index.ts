///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { FcNode } from './ngx-flowchart.models';

/** Maps every connector id to the node that owns it, so edges resolve without scanning all nodes. */
export const indexNodesByConnector = (nodes: Array<FcNode>): Map<string, FcNode> => {
  const index = new Map<string, FcNode>();
  for (const node of nodes) {
    for (const connector of node.connectors) {
      if (!index.has(connector.id)) {
        index.set(connector.id, node);
      }
    }
  }
  return index;
};
