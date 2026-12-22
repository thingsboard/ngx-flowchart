///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { FcModelService } from './model.service';
import { FcConnector, FcEdge, FcModel, FcPoint, FlowchartConstants, ModelvalidationError } from './ngx-flowchart.models';
import { FcEdgeDrawingService } from './edge-drawing.service';
import { FcModelValidationService } from './modelvalidation.service';

export class FcEdgeDraggingService {

  edgeDragging: EdgeDragging = {
    isDragging: false,
    dragPoint1: null,
    dragPoint2: null,
    shadowDragStarted: false
  };

  private draggedEdgeSource: FcConnector | null = null;
  private dragOffset: FcPoint = { x: 0, y: 0 };
  private destinationHtmlElement: HTMLElement | null = null;
  private oldDisplayStyle = '';

  private readonly modelValidation: FcModelValidationService;
  private readonly edgeDrawingService: FcEdgeDrawingService;
  private readonly modelService: FcModelService;
  private readonly isValidEdgeCallback: (source: FcConnector, destination: FcConnector) => boolean;
  private readonly applyFunction: <T>(fn: (...args: any[]) => T) => T;
  private readonly renderFunction: <T>(fn: (...args: any[]) => T) => T;
  private readonly dragAnimation: string;
  private readonly edgeStyle: string;

  constructor(modelValidation: FcModelValidationService,
              edgeDrawingService: FcEdgeDrawingService,
              modelService: FcModelService,
              isValidEdgeCallback: ((source: FcConnector, destination: FcConnector) => boolean) | null,
              applyFunction: <T>(fn: (...args: any[]) => T) => T,
              renderFunction: <T>(fn: (...args: any[]) => T) => T,
              dragAnimation: string,
              edgeStyle: string) {
    this.modelValidation = modelValidation;
    this.edgeDrawingService = edgeDrawingService;
    this.modelService = modelService;
    this.isValidEdgeCallback = isValidEdgeCallback || (() => true);
    this.applyFunction = applyFunction;
    this.renderFunction = renderFunction;
    this.dragAnimation = dragAnimation;
    this.edgeStyle = edgeStyle;
  }

  private get model(): FcModel {
    return this.modelService.model;
  }

  public dragstart(event: Event | any, connector: FcConnector) {
    let swapConnector: FcConnector | undefined;
    let dragLabel: string | undefined;
    let prevEdge: FcEdge | undefined;
    if (connector.type === FlowchartConstants.leftConnectorType) {
      for (const edge of this.model.edges) {
        if (edge.destination === connector.id) {
          swapConnector = this.modelService.connectors.getConnector(edge.source!);
          dragLabel = edge.label;
          prevEdge = edge;
          this.applyFunction(() => {
            this.modelService.edges.delete(edge);
          });
          break;
        }
      }
    }
    this.edgeDragging.isDragging = true;
    if (swapConnector !== undefined) {
      this.draggedEdgeSource = swapConnector;
      this.edgeDragging.dragPoint1 = this.modelService.connectors.getCenteredCoord(swapConnector.id);
      this.edgeDragging.dragLabel = dragLabel;
      this.edgeDragging.prevEdge = prevEdge;
    } else {
      this.draggedEdgeSource = connector;
      this.edgeDragging.dragPoint1 = this.modelService.connectors.getCenteredCoord(connector.id);
    }
    const canvas = this.modelService.canvasHtmlElement;
    if (!canvas) {
      throw new Error('No canvas while edgedraggingService found.');
    }
    const canvasBox = canvas.getBoundingClientRect();
    this.dragOffset.x = -canvasBox.left;
    this.dragOffset.y = -canvasBox.top;

    this.edgeDragging.dragPoint2 = {
      x: event.clientX + this.dragOffset.x,
      y: event.clientY + this.dragOffset.y
    };
    const originalEvent: Event | any = (event as any).originalEvent || event;

    originalEvent.dataTransfer.setData('Text', 'Just to support firefox');
    if (originalEvent.dataTransfer.setDragImage) {
      originalEvent.dataTransfer.setDragImage(this.modelService.getDragImage(), 0, 0);
    } else {
      this.destinationHtmlElement = event.target as HTMLElement;
      this.oldDisplayStyle = this.destinationHtmlElement.style.display;
      this.destinationHtmlElement.style.display = 'none';
      if (this.dragAnimation === FlowchartConstants.dragAnimationShadow) {
        this.edgeDragging.shadowDragStarted = true;
      }
    }
    if (this.dragAnimation === FlowchartConstants.dragAnimationShadow) {
      if (this.edgeDragging.gElement === undefined) {
        // The template always renders this group when the shadow animation is used.
        const gElement = canvas.querySelector<SVGGElement>('.shadow-svg-class')!;
        this.edgeDragging.gElement = gElement;
        this.edgeDragging.pathElement = gElement.querySelector('path')!;
        this.edgeDragging.circleElement = gElement.querySelector('circle')!;
      }

      this.edgeDragging.gElement.style.display = 'block';
      this.updateShadowEdge();
    }
    event.stopPropagation();
  }

  private updateShadowEdge() {
    const { pathElement, circleElement } = this.edgeDragging;
    const dragPoint1 = this.edgeDragging.dragPoint1!;
    const dragPoint2 = this.edgeDragging.dragPoint2!;
    pathElement!.setAttribute('d', this.edgeDrawingService.getEdgeDAttribute(dragPoint1, dragPoint2, this.edgeStyle));
    circleElement!.setAttribute('cx', `${dragPoint2.x}`);
    circleElement!.setAttribute('cy', `${dragPoint2.y}`);
  }

  public dragover(event: Event | any) {
    if (this.edgeDragging.isDragging) {
      if (!this.edgeDragging.magnetActive && this.dragAnimation === FlowchartConstants.dragAnimationShadow) {
        if (this.destinationHtmlElement !== null) {
          this.destinationHtmlElement.style.display = this.oldDisplayStyle;
        }

        if (this.edgeDragging.shadowDragStarted) {
          this.applyFunction(() => {
            this.edgeDragging.shadowDragStarted = false;
          });
        }

        this.edgeDragging.dragPoint2 = {
          x: event.clientX + this.dragOffset.x,
          y: event.clientY + this.dragOffset.y
        };

        this.updateShadowEdge();

      } else if (this.dragAnimation === FlowchartConstants.dragAnimationRepaint) {
        return this.renderFunction(() => {
          if (this.destinationHtmlElement !== null) {
            this.destinationHtmlElement.style.display = this.oldDisplayStyle;
          }

          this.edgeDragging.dragPoint2 = {
            x: event.clientX + this.dragOffset.x,
            y: event.clientY + this.dragOffset.y
          };
        });
      }
    }
  }

  public dragoverConnector(event: Event | any, connector: FcConnector): boolean | undefined {
    if (this.edgeDragging.isDragging) {
      this.dragover(event);
      try {
        this.modelValidation.validateEdges(this.model.edges.concat([{
          source: this.draggedEdgeSource!.id,
          destination: connector.id
        }]), this.model.nodes);
      } catch (error) {
        if (error instanceof ModelvalidationError) {
          return true;
        } else {
          throw error;
        }
      }
      if (this.isValidEdgeCallback(this.draggedEdgeSource!, connector)) {
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    }
  }

  public dragleaveMagnet(_event: Event | any) {
    this.edgeDragging.magnetActive = false;
  }

  public dragoverMagnet(event: Event | any, connector: FcConnector): boolean | undefined {
    if (this.edgeDragging.isDragging) {
      this.dragover(event);
      try {
        this.modelValidation.validateEdges(this.model.edges.concat([{
          source: this.draggedEdgeSource!.id,
          destination: connector.id
        }]), this.model.nodes);
      } catch (error) {
        if (error instanceof ModelvalidationError) {
          return true;
        } else {
          throw error;
        }
      }
      if (this.isValidEdgeCallback(this.draggedEdgeSource!, connector)) {
        if (this.dragAnimation === FlowchartConstants.dragAnimationShadow) {

          this.edgeDragging.magnetActive = true;

          this.edgeDragging.dragPoint2 = this.modelService.connectors.getCenteredCoord(connector.id);
          this.updateShadowEdge();

          event.preventDefault();
          event.stopPropagation();
          return false;
        } else if (this.dragAnimation === FlowchartConstants.dragAnimationRepaint) {
          return this.applyFunction(() => {
            this.edgeDragging.dragPoint2 = this.modelService.connectors.getCenteredCoord(connector.id);
            event.preventDefault();
            event.stopPropagation();
            return false;
          });
        }
      }
    }
  }

  public dragend(event: Event | any) {
    if (this.edgeDragging.isDragging) {
      this.edgeDragging.isDragging = false;
      this.edgeDragging.dragPoint1 = null;
      this.edgeDragging.dragPoint2 = null;
      this.edgeDragging.dragLabel = undefined;
      event.stopPropagation();

      if (this.dragAnimation === FlowchartConstants.dragAnimationShadow) {
        this.edgeDragging.gElement!.style.display = 'none';
      }
      if (this.edgeDragging.prevEdge) {
        const edge = this.edgeDragging.prevEdge;
        this.edgeDragging.prevEdge = undefined;
        this.applyFunction(() => {
          this.modelService.edges.putEdge(edge);
        });
      }
    }
  }

  public drop(event: Event | any, targetConnector: FcConnector): boolean | undefined {
    if (this.edgeDragging.isDragging) {
      try {
        this.modelValidation.validateEdges(this.model.edges.concat([{
          source: this.draggedEdgeSource!.id,
          destination: targetConnector.id
        }]), this.model.nodes);
      } catch (error) {
        if (error instanceof ModelvalidationError) {
          return true;
        } else {
          throw error;
        }
      }

      if (this.isValidEdgeCallback(this.draggedEdgeSource!, targetConnector)) {
        this.edgeDragging.prevEdge = undefined;
        this.modelService.edges._addEdge(event, this.draggedEdgeSource!, targetConnector, this.edgeDragging.dragLabel);
        event.stopPropagation();
        event.preventDefault();
        return false;
      }
    }
  }
}

export interface EdgeDragging {
  isDragging: boolean;
  shadowDragStarted: boolean;
  dragPoint1: FcPoint | null;
  dragPoint2: FcPoint | null;
  dragLabel?: string;
  prevEdge?: FcEdge;
  magnetActive?: boolean;
  gElement?: SVGGElement;
  pathElement?: SVGPathElement;
  circleElement?: SVGCircleElement;
}
