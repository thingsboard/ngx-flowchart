///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { EventEmitter } from '@angular/core';
import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FcModelService } from './model.service';
import { FcModelValidationService } from './modelvalidation.service';
import { FcModel } from './ngx-flowchart.models';
import { FcRectangleSelectService } from './rectangleselect.service';

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

describe('FcModelService', () => {
  let canvas: HTMLElement;
  let model: FcModel;
  let selected: any[];
  let changes: Subject<any>;
  let modelChanged: EventEmitter<any>;
  let service: FcModelService;

  beforeEach(() => {
    vi.useFakeTimers();
    canvas = document.createElement('div');
    document.body.appendChild(canvas);
    model = {
      nodes: ['a', 'b'].map((id, i) => ({
        id, name: id, x: i * 200, y: 0,
        connectors: [{ id: `${id}-in`, type: 'leftConnector' }, { id: `${id}-out`, type: 'rightConnector' }]
      })),
      edges: [{ source: 'a-out', destination: 'b-in' }],
      notes: [{ id: 'n', x: 0, y: 300, width: 100, height: 100 }]
    };
    selected = [];
    changes = new Subject();
    modelChanged = new EventEmitter();
    service = new FcModelService(new FcModelValidationService(), model, modelChanged, changes, selected,
      null, null, null, null, null, canvas, null);
    model.nodes.forEach(node => {
      const element = document.createElement('div');
      element.getBoundingClientRect = () => rect(node.x, node.y, 100, 50);
      service.nodes.setHtmlElement(node.id, element);
      node.connectors.forEach(({ id, type }) => service.connectors.setConnectorRectInfo(id, {
        type, width: 10, height: 10,
        nodeRectInfo: {
          left: () => node.x, top: () => node.y, width: () => 100, height: () => 50,
          right: () => node.x + 100, bottom: () => node.y + 50
        }
      }));
    });
    vi.runAllTimers();
  });

  afterEach(() => {
    canvas.remove();
    vi.useRealTimers();
  });

  it('replaces the selection on click and toggles it with ctrl', () => {
    const [a, b] = model.nodes;
    service.nodes.handleClicked(a);
    service.nodes.handleClicked(b);
    expect(selected).toEqual([b]);
    service.nodes.handleClicked(a, true);
    expect(selected).toEqual([b, a]);
    service.nodes.handleClicked(b, true);
    expect(selected).toEqual([a]);
  });

  it('selects only what is inside the rectangle', () => {
    service.selectAll();
    service.selectAllInRect({ left: 0, top: 0, right: 120, bottom: 60 });
    expect(selected).toEqual([model.nodes[0]]);
  });

  it('deletes a node together with its edges and emits one change', () => {
    const emitted = vi.fn();
    modelChanged.subscribe(emitted);
    service.nodes.delete(model.nodes[0]);
    vi.runAllTimers();
    expect(model.nodes.map(node => node.id)).toEqual(['b']);
    expect(model.edges).toEqual([]);
    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it('finds the node under a point', () => {
    expect(service.getNodeAtPoint(210, 10)).toBe(model.nodes[1]);
    expect(service.getNodeAtPoint(900, 900)).toBeNull();
  });

  it('merges change detection requests into one', () => {
    const detected = vi.fn();
    changes.subscribe(detected);
    for (let i = 0; i < 100; i++) {
      service.detectChanges();
    }
    vi.runAllTimers();
    expect(detected).toHaveBeenCalledTimes(1);
    service.detectChanges();
    vi.runAllTimers();
    expect(detected).toHaveBeenCalledTimes(2);
  });

  describe('rectangle selection', () => {
    let element: HTMLElement;
    let rectangle: FcRectangleSelectService;

    beforeEach(() => {
      element = document.createElement('div');
      element.hidden = true;
      element.getBoundingClientRect = () => rect(0, 0, 120, 60);
      rectangle = new FcRectangleSelectService(service, element, fn => fn());
    });

    it('selects on release over the canvas', () => {
      rectangle.mousedown(new MouseEvent('mousedown', { button: 0 }));
      expect(element.hidden).toBe(false);
      rectangle.mouseup(new MouseEvent('mouseup', { button: 0 }));
      expect(element.hidden).toBe(true);
      expect(selected).toEqual([model.nodes[0]]);
    });

    it('does not start with ctrl pressed', () => {
      rectangle.mousedown(new MouseEvent('mousedown', { button: 0, ctrlKey: true }));
      expect(element.hidden).toBe(true);
    });
  });
});
