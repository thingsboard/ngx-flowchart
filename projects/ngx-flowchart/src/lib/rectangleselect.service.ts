///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import { FcModelService } from './model.service';
import { FcRectBox } from './ngx-flowchart.models';
import scrollparent from './scrollparent';

interface Rectangle {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export class FcRectangleSelectService {

  private readonly selectRect: Rectangle = {
    x1: 0,
    x2: 0,
    y1: 0,
    y2: 0
  };

  private readonly modelService: FcModelService;
  private readonly selectElement: HTMLElement;
  private readonly scrollParent: HTMLElement;
  private readonly applyFunction: <T>(fn: (...args: any[]) => T) => T;

  private readonly onDocumentMouseUp = (e: MouseEvent) => this.mouseup(e);

  constructor(modelService: FcModelService,
              selectElement: HTMLElement,
              applyFunction: <T>(fn: (...args: any[]) => T) => T) {
    this.modelService = modelService;
    this.selectElement = selectElement;
    this.scrollParent = scrollparent(this.modelService.canvasHtmlElement);
    this.applyFunction = applyFunction;
  }

  public mousedown(e: MouseEvent) {
    if (this.modelService.isEditable() && !e.ctrlKey && !e.metaKey && e.button === 0
      && this.selectElement.hidden) {
      this.selectElement.hidden = false;
      const canvasBox = this.modelService.canvasHtmlElement.getBoundingClientRect();
      this.selectRect.x1 = Math.round(e.clientX - canvasBox.left);
      this.selectRect.y1 = Math.round(e.clientY - canvasBox.top);
      this.selectRect.x2 = this.selectRect.x1;
      this.selectRect.y2 = this.selectRect.y1;
      this.updateSelectRect();
      // The button may be released outside the canvas, where its own handler does not fire.
      document.addEventListener('mouseup', this.onDocumentMouseUp, true);
    }
  }

  public mousemove(e: MouseEvent) {
    if (this.modelService.isEditable() && !e.ctrlKey && !e.metaKey && e.button === 0
      && !this.selectElement.hidden) {
      const canvasBox = this.modelService.canvasHtmlElement.getBoundingClientRect();
      this.selectRect.x2 = Math.round(e.clientX - canvasBox.left);
      this.selectRect.y2 = Math.round(e.clientY - canvasBox.top);
      this.updateScroll(canvasBox);
      this.updateSelectRect();
    }
  }

  private updateScroll(canvasBox: DOMRect) {
    const rect = this.scrollParent.getBoundingClientRect();
    const bottom = rect.bottom - canvasBox.top;
    const right = rect.right - canvasBox.left;
    const top = rect.top - canvasBox.top;
    const left = rect.left - canvasBox.left;
    if (this.selectRect.y2 - top < 25) {
      const topScroll = 25 - (this.selectRect.y2 - top);
      this.scrollParent.scrollTop -= topScroll;
    } else if (bottom - this.selectRect.y2 < 40) {
      const bottomScroll = 40 - (bottom - this.selectRect.y2);
      this.scrollParent.scrollTop += bottomScroll;
    }
    if (this.selectRect.x2 - left < 25) {
      const leftScroll = 25 - (this.selectRect.x2 - left);
      this.scrollParent.scrollLeft -= leftScroll;
    } else if (right - this.selectRect.x2 < 40) {
      const rightScroll = 40 - (right - this.selectRect.x2);
      this.scrollParent.scrollLeft += rightScroll;
    }
  }

  public mouseup(e: MouseEvent) {
    if (e.button === 0 && !this.selectElement.hidden) {
      document.removeEventListener('mouseup', this.onDocumentMouseUp, true);
      const rectBox = this.selectElement.getBoundingClientRect() as FcRectBox;
      this.selectElement.hidden = true;
      this.selectObjects(rectBox);
    }
  }

  public destroy() {
    document.removeEventListener('mouseup', this.onDocumentMouseUp, true);
  }

  private updateSelectRect() {
    const x3 = Math.min(this.selectRect.x1, this.selectRect.x2);
    const x4 = Math.max(this.selectRect.x1, this.selectRect.x2);
    const y3 = Math.min(this.selectRect.y1, this.selectRect.y2);
    const y4 = Math.max(this.selectRect.y1, this.selectRect.y2);
    this.selectElement.style.left = x3 + 'px';
    this.selectElement.style.top = y3 + 'px';
    this.selectElement.style.width = x4 - x3 + 'px';
    this.selectElement.style.height = y4 - y3 + 'px';
  }

  private selectObjects(rectBox: FcRectBox) {
    this.applyFunction(() => {
      this.modelService.selectAllInRect(rectBox);
    });
  }

}

