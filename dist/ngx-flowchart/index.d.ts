/*!
 * ngx-flowchart
 * SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
 * SPDX-License-Identifier: Apache-2.0
 *
 * Angular port of ngFlowchart, Copyright (c) 2015 ONE LOGIC, MIT licensed.
 * See LICENSE, NOTICE and licenses/LICENSE-ngFlowchart in this package.
 */
import * as i0 from '@angular/core';
import { EventEmitter, OnInit, AfterViewInit, OnChanges, ViewContainerRef, ElementRef, SimpleChanges, InjectionToken, Type, DoCheck, OnDestroy, IterableDiffers, ChangeDetectorRef, NgZone } from '@angular/core';
import { Observable, Subject } from 'rxjs';

declare class FcModelValidationService {
    validateModel(model: FcModel): FcModel;
    validateNodes(nodes: Array<FcNode>): Array<FcNode>;
    validateNode(node: FcNode): FcNode;
    private _validateEdges;
    validateEdges(edges: Array<FcEdge>, nodes: Array<FcNode>): Array<FcEdge>;
    private _validateEdge;
    validateEdge(edge: FcEdge, nodes: Array<FcNode>): FcEdge;
    validateConnector(connector: FcConnector): FcConnector;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcModelValidationService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<FcModelValidationService>;
}

interface HtmlElementMap {
    [id: string]: HTMLElement;
}
interface ConnectorRectInfoMap {
    [id: string]: FcConnectorRectInfo;
}
declare abstract class AbstractFcModel<T> {
    modelService: FcModelService;
    protected constructor(modelService: FcModelService);
    select(object: T): void;
    deselect(object: T): void;
    toggleSelected(object: T): void;
    isSelected(object: T): boolean;
    isEdit(object: T): boolean;
}
declare class ConnectorsModel extends AbstractFcModel<FcConnector> {
    constructor(modelService: FcModelService);
    getConnector(connectorId: string): FcConnector | undefined;
    getConnectorRectInfo(connectorId: string): FcConnectorRectInfo | undefined;
    setConnectorRectInfo(connectorId: string, connectorRectInfo: FcConnectorRectInfo): void;
    private _getCoords;
    getCoords(connectorId: string): FcPoint;
    getCenteredCoord(connectorId: string): FcPoint;
}
declare class NodesModel extends AbstractFcModel<FcNode> {
    constructor(modelService: FcModelService);
    getConnectorsByType(node: FcNode, type: string): Array<FcConnector>;
    private _addConnector;
    delete(node: FcNode): void;
    getSelectedNodes(): Array<FcNode>;
    handleClicked(node: FcNode, ctrlKey?: boolean): void;
    private _addNode;
    getConnectorIds(node: FcNode): Array<string>;
    getNodeByConnectorId(connectorId: string): FcNode | null;
    getHtmlElement(nodeId: string): HTMLElement | undefined;
    setHtmlElement(nodeId: string, element: HTMLElement): void;
}
declare class EdgesModel extends AbstractFcModel<FcEdge> {
    constructor(modelService: FcModelService);
    sourceCoord(edge: FcEdge): FcPoint;
    destCoord(edge: FcEdge): FcPoint;
    delete(edge: FcEdge): void;
    getSelectedEdges(): Array<FcEdge>;
    handleEdgeMouseClick(edge: FcEdge, ctrlKey?: boolean): void;
    putEdge(edge: FcEdge): void;
    _addEdge(event: Event, sourceConnector: FcConnector, destConnector: FcConnector, label: string | undefined): void;
}
declare class NotesModel extends AbstractFcModel<FcNote> {
    constructor(modelService: FcModelService);
    delete(note: FcNote): void;
    getSelectedNotes(): Array<FcNote>;
    handleClicked(note: FcNote, ctrlKey?: boolean): void;
}
declare class FcModelService {
    modelValidation: FcModelValidationService;
    model: FcModel;
    private readonly detectChangesSubject;
    selectedObjects: any[];
    connectorsRectInfos: ConnectorRectInfoMap;
    nodesHtmlElements: HtmlElementMap;
    canvasHtmlElement: HTMLElement;
    dragImage: HTMLImageElement | null;
    svgHtmlElement: SVGElement | null;
    dropNode: (event: Event, node: FcNode) => void;
    createEdge: (event: Event, edge: FcEdge) => Observable<FcEdge>;
    edgeAddedCallback: (edge: FcEdge) => void;
    nodeRemovedCallback: (node: FcNode) => void;
    edgeRemovedCallback: (edge: FcEdge) => void;
    noteRemovedCallback: (note: FcNote) => void;
    dropTargetId?: string;
    private readonly modelChanged;
    private readonly debouncer;
    private readonly debouncerSubscription;
    private detectChangesTimeout;
    connectors: ConnectorsModel;
    nodes: NodesModel;
    edges: EdgesModel;
    notes: NotesModel;
    constructor(modelValidation: FcModelValidationService, model: FcModel, modelChanged: EventEmitter<any>, detectChangesSubject: Subject<any>, selectedObjects: any[], dropNode: ((event: Event, node: FcNode) => void) | undefined, createEdge: ((event: Event, edge: FcEdge) => Observable<FcEdge>) | undefined, edgeAddedCallback: ((edge: FcEdge) => void) | undefined, nodeRemovedCallback: ((node: FcNode) => void) | undefined, edgeRemovedCallback: ((edge: FcEdge) => void) | undefined, canvasHtmlElement: HTMLElement, svgHtmlElement: SVGElement | null, noteRemovedCallback?: (note: FcNote) => void, applyFunction?: <T>(fn: (...args: any[]) => T) => T);
    notifyModelChanged(): void;
    detectChanges(): void;
    setModel(model: FcModel): void;
    destroy(): void;
    selectObject(object: any): void;
    deselectObject(object: any): void;
    toggleSelectedObject(object: any): void;
    isSelectedObject(object: any): boolean;
    selectAll(): void;
    deselectAll(): void;
    isEditObject(object: any): boolean;
    private inRectBox;
    getItemInfoAtPoint(x: number, y: number): FcItemInfo;
    getNoteAtPoint(x: number, y: number): FcNote | null;
    getNodesInNoteBounds(note: FcNote): FcNode[];
    getNotesInNoteBounds(note: FcNote): FcNote[];
    getNodeAtPoint(x: number, y: number): FcNode | null;
    getEdgeAtPoint(x: number, y: number): FcEdge | null;
    selectAllInRect(rectBox: FcRectBox): void;
    deleteSelected(): void;
    isEditable(): boolean;
    isDropSource(): boolean;
    getDragImage(): HTMLImageElement;
}

declare class FcNodeContainerComponent implements OnInit, AfterViewInit, OnChanges {
    private nodeComponentConfig;
    private elementRef;
    callbacks: FcCallbacks;
    userNodeCallbacks: UserNodeCallbacks | undefined;
    node: FcNode;
    selected: boolean;
    edit: boolean;
    underMouse: boolean;
    mouseOverConnector: FcConnector | null;
    modelservice: FcModelService;
    dragging: boolean;
    get nodeId(): string;
    get top(): string;
    get left(): string;
    nodeComponent: FcNodeComponent;
    nodeContentContainer: ViewContainerRef;
    constructor(nodeComponentConfig: FcNodeComponentConfig, elementRef: ElementRef<HTMLElement>);
    ngOnInit(): void;
    ngAfterViewInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private updateNodeClass;
    private updateNodeComponent;
    mousedown(event: MouseEvent): void;
    dragstart(event: Event | any): void;
    dragend(event: Event | any): void;
    click(event: MouseEvent): void;
    mouseover(event: MouseEvent): void;
    mouseout(event: MouseEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcNodeContainerComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<FcNodeContainerComponent, "fc-node", never, { "callbacks": { "alias": "callbacks"; "required": false; }; "userNodeCallbacks": { "alias": "userNodeCallbacks"; "required": false; }; "node": { "alias": "node"; "required": false; }; "selected": { "alias": "selected"; "required": false; }; "edit": { "alias": "edit"; "required": false; }; "underMouse": { "alias": "underMouse"; "required": false; }; "mouseOverConnector": { "alias": "mouseOverConnector"; "required": false; }; "modelservice": { "alias": "modelservice"; "required": false; }; "dragging": { "alias": "dragging"; "required": false; }; }, {}, never, never, false, never>;
}
declare abstract class FcNodeComponent implements OnInit {
    callbacks: FcCallbacks;
    userNodeCallbacks: UserNodeCallbacks;
    node: FcNode;
    selected: boolean;
    edit: boolean;
    underMouse: boolean;
    mouseOverConnector: FcConnector | null;
    modelservice: FcModelService;
    dragging: boolean;
    flowchartConstants: {
        htmlPrefix: string;
        leftConnectorType: string;
        rightConnectorType: string;
        curvedStyle: string;
        lineStyle: string;
        dragAnimationRepaint: string;
        dragAnimationShadow: string;
        canvasClass: string;
        selectedClass: string;
        editClass: string;
        activeClass: string;
        hoverClass: string;
        draggingClass: string;
        edgeClass: string;
        edgeLabelClass: string;
        connectorClass: string;
        magnetClass: string;
        nodeClass: string;
        nodeOverlayClass: string;
        leftConnectorClass: string;
        rightConnectorClass: string;
        canvasResizeThreshold: number;
        canvasResizeStep: number;
        noteClass: string;
    };
    width: number;
    height: number;
    nodeRectInfo: FcNodeRectInfo;
    ngOnInit(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcNodeComponent, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<FcNodeComponent, never, never, { "callbacks": { "alias": "callbacks"; "required": false; }; "userNodeCallbacks": { "alias": "userNodeCallbacks"; "required": false; }; "node": { "alias": "node"; "required": false; }; "selected": { "alias": "selected"; "required": false; }; "edit": { "alias": "edit"; "required": false; }; "underMouse": { "alias": "underMouse"; "required": false; }; "mouseOverConnector": { "alias": "mouseOverConnector"; "required": false; }; "modelservice": { "alias": "modelservice"; "required": false; }; "dragging": { "alias": "dragging"; "required": false; }; }, {}, never, never, true, never>;
}

declare enum NoteDragMode {
    None = "none",
    Pending = "pending",// mousedown recorded, waiting for drag threshold
    Move = "move",
    ResizeN = "resize-n",
    ResizeNE = "resize-ne",
    ResizeE = "resize-e",
    ResizeSE = "resize-se",
    ResizeS = "resize-s",
    ResizeSW = "resize-sw",
    ResizeW = "resize-w",
    ResizeNW = "resize-nw"
}
declare class FcNoteDraggingService {
    private readonly modelService;
    private readonly automaticResize;
    private readonly applyFunction;
    private readonly renderFunction;
    private readonly runOutsideFunction;
    private readonly scrollParent;
    private state;
    private readonly onMouseMove;
    private readonly onMouseUp;
    constructor(modelService: FcModelService, applyFunction: <T>(fn: (...args: any[]) => T) => T, renderFunction: <T>(fn: (...args: any[]) => T) => T, runOutsideFunction: <T>(fn: (...args: any[]) => T) => T, automaticResize: boolean);
    private updateScroll;
    private resizeCanvas;
    isDraggingNote(note: FcNote): boolean;
    startMove(event: MouseEvent, note: FcNote): void;
    private listen;
    private commitMove;
    startResize(event: MouseEvent, note: FcNote, mode: NoteDragMode): void;
    private mousemove;
    destroy(): void;
    private mouseup;
}

declare class FcNoteContainerComponent implements OnInit, AfterViewInit, OnChanges {
    private noteComponentConfig;
    private elementRef;
    note: FcNote;
    modelservice: FcModelService;
    noteDraggingService: FcNoteDraggingService;
    userNoteCallbacks: UserNoteCallbacks;
    selected: boolean;
    edit: boolean;
    dragging: boolean;
    noteComponent: FcNoteComponent;
    noteContentContainer: ViewContainerRef;
    get noteId(): string;
    get top(): string;
    get left(): string;
    get width(): string;
    get height(): string;
    constructor(noteComponentConfig: FcNoteComponentConfig, elementRef: ElementRef<HTMLElement>);
    ngOnInit(): void;
    ngAfterViewInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private updateNoteClass;
    private updateNoteComponent;
    private toggleClass;
    mousedown(event: MouseEvent): void;
    click(event: MouseEvent): void;
    mouseenter(event: MouseEvent): void;
    mouseleave(event: MouseEvent): void;
    startResize(event: MouseEvent, mode: NoteDragMode): void;
    get noteDragMode(): typeof NoteDragMode;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcNoteContainerComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<FcNoteContainerComponent, "fc-note", never, { "note": { "alias": "note"; "required": false; }; "modelservice": { "alias": "modelservice"; "required": false; }; "noteDraggingService": { "alias": "noteDraggingService"; "required": false; }; "userNoteCallbacks": { "alias": "userNoteCallbacks"; "required": false; }; "selected": { "alias": "selected"; "required": false; }; "edit": { "alias": "edit"; "required": false; }; "dragging": { "alias": "dragging"; "required": false; }; }, {}, never, never, false, never>;
}
declare abstract class FcNoteComponent implements OnInit {
    note: FcNote;
    selected: boolean;
    edit: boolean;
    modelservice: FcModelService;
    userNoteCallbacks: UserNoteCallbacks;
    flowchartConstants: {
        htmlPrefix: string;
        leftConnectorType: string;
        rightConnectorType: string;
        curvedStyle: string;
        lineStyle: string;
        dragAnimationRepaint: string;
        dragAnimationShadow: string;
        canvasClass: string;
        selectedClass: string;
        editClass: string;
        activeClass: string;
        hoverClass: string;
        draggingClass: string;
        edgeClass: string;
        edgeLabelClass: string;
        connectorClass: string;
        magnetClass: string;
        nodeClass: string;
        nodeOverlayClass: string;
        leftConnectorClass: string;
        rightConnectorClass: string;
        canvasResizeThreshold: number;
        canvasResizeStep: number;
        noteClass: string;
    };
    ngOnInit(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcNoteComponent, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<FcNoteComponent, never, never, { "note": { "alias": "note"; "required": false; }; "selected": { "alias": "selected"; "required": false; }; "edit": { "alias": "edit"; "required": false; }; "modelservice": { "alias": "modelservice"; "required": false; }; "userNoteCallbacks": { "alias": "userNoteCallbacks"; "required": false; }; }, {}, never, never, true, never>;
}

declare const FC_NODE_COMPONENT_CONFIG: InjectionToken<FcNodeComponentConfig>;
interface FcNodeComponentConfig {
    nodeComponentType: Type<FcNodeComponent>;
}
declare const FC_NOTE_COMPONENT_CONFIG: InjectionToken<FcNoteComponentConfig>;
interface FcNoteComponentConfig {
    noteComponentType: Type<FcNoteComponent>;
}
declare const FlowchartConstants: {
    htmlPrefix: string;
    leftConnectorType: string;
    rightConnectorType: string;
    curvedStyle: string;
    lineStyle: string;
    dragAnimationRepaint: string;
    dragAnimationShadow: string;
    canvasClass: string;
    selectedClass: string;
    editClass: string;
    activeClass: string;
    hoverClass: string;
    draggingClass: string;
    edgeClass: string;
    edgeLabelClass: string;
    connectorClass: string;
    magnetClass: string;
    nodeClass: string;
    nodeOverlayClass: string;
    leftConnectorClass: string;
    rightConnectorClass: string;
    canvasResizeThreshold: number;
    canvasResizeStep: number;
    noteClass: string;
};
interface FcCoords {
    x?: number;
    y?: number;
}
/** A point whose coordinates are both known. */
type FcPoint = Required<FcCoords>;
interface FcRectBox {
    top: number;
    left: number;
    right: number;
    bottom: number;
}
interface FcNote extends FcPoint {
    id: string;
    width: number;
    height: number;
    readonly?: boolean;
    content?: string;
    [key: string]: any;
}
interface FcConnector {
    id: string;
    type: string;
}
interface FcNode extends FcCoords {
    id: string;
    name: string;
    connectors: Array<FcConnector>;
    readonly?: boolean;
    [key: string]: any;
}
interface FcNodeRectInfo {
    width(): number;
    height(): number;
    top(): number;
    left(): number;
    right(): number;
    bottom(): number;
}
interface FcConnectorRectInfo {
    type: string;
    width: number;
    height: number;
    nodeRectInfo: FcNodeRectInfo;
}
interface FcEdge {
    label?: string;
    source?: string;
    destination?: string;
    active?: boolean;
}
interface FcItemInfo {
    node?: FcNode | null;
    edge?: FcEdge | null;
    note?: FcNote | null;
}
interface FcModel {
    nodes: Array<FcNode>;
    edges: Array<FcEdge>;
    notes?: Array<FcNote>;
}
interface UserNoteCallbacks {
    noteEdit?: (event: MouseEvent, note: FcNote) => void;
    doubleClick?: (event: MouseEvent, note: FcNote) => void;
    mouseEnter?: (event: MouseEvent, note: FcNote) => void;
    mouseLeave?: (event: MouseEvent, note: FcNote) => void;
}
interface UserCallbacks {
    dropNode?: (event: Event, node: FcNode) => void;
    createEdge?: (event: Event, edge: FcEdge) => Observable<FcEdge>;
    edgeAdded?: (edge: FcEdge) => void;
    nodeRemoved?: (node: FcNode) => void;
    edgeRemoved?: (edge: FcEdge) => void;
    noteRemoved?: (note: FcNote) => void;
    edgeDoubleClick?: (event: MouseEvent, edge: FcEdge) => void;
    edgeMouseOver?: (event: MouseEvent, edge: FcEdge) => void;
    isValidEdge?: (source: FcConnector, destination: FcConnector) => boolean;
    edgeEdit?: (event: Event, edge: FcEdge) => void;
    nodeCallbacks?: UserNodeCallbacks;
    noteCallbacks?: UserNoteCallbacks;
}
interface UserNodeCallbacks {
    nodeEdit?: (event: MouseEvent, node: FcNode) => void;
    doubleClick?: (event: MouseEvent, node: FcNode) => void;
    mouseDown?: (event: MouseEvent, node: FcNode) => void;
    mouseEnter?: (event: MouseEvent, node: FcNode) => void;
    mouseLeave?: (event: MouseEvent, node: FcNode) => void;
}
interface FcCallbacks {
    nodeDragstart: (event: Event | any, node: FcNode) => void;
    nodeDragend: (event: Event | any) => void;
    edgeDragstart: (event: Event | any, connector: FcConnector) => void;
    edgeDragend: (event: Event | any) => void;
    edgeDrop: (event: Event | any, targetConnector: FcConnector) => boolean | undefined;
    edgeDragoverConnector: (event: Event | any, connector: FcConnector) => boolean | undefined;
    edgeDragoverMagnet: (event: Event | any, connector: FcConnector) => boolean | undefined;
    edgeDragleaveMagnet: (event: Event | any) => void;
    nodeMouseOver: (event: MouseEvent, node: FcNode) => void;
    nodeMouseOut: (event: MouseEvent, node: FcNode) => void;
    connectorMouseEnter: (event: MouseEvent, connector: FcConnector) => void;
    connectorMouseLeave: (event: MouseEvent, connector: FcConnector) => void;
    nodeClicked: (event: MouseEvent, node: FcNode) => void;
}
interface FcAdjacentList {
    [id: string]: {
        incoming: number;
        outgoing: Array<string>;
    };
}
declare class ModelvalidationError extends Error {
    readonly name = "ModelvalidationError";
}
declare const fcTopSort: (graph: FcModel) => Array<string> | null;

declare class FcNodeDraggingService {
    nodeDraggingScope: NodeDraggingScope;
    private dragOffsets;
    private draggedElements;
    private destinationHtmlElements;
    private oldDisplayStyles;
    private readonly modelService;
    private readonly automaticResize;
    private readonly dragAnimation;
    private readonly applyFunction;
    private readonly renderFunction;
    private readonly scrollParent;
    private lastScrollLeft;
    private lastScrollTop;
    constructor(modelService: FcModelService, applyFunction: <T>(fn: (...args: any[]) => T) => T, renderFunction: <T>(fn: (...args: any[]) => T) => T, automaticResize: boolean, dragAnimation: string);
    private getCoordinate;
    private getXCoordinate;
    private getYCoordinate;
    private getCanvasOffset;
    private createShadowElement;
    private compensateScrollDrift;
    private resizeCanvas;
    isDraggingNode(node: FcNode): boolean;
    dragstart(event: Event | any, node: FcNode): void;
    destroy(): void;
    private removeDropElement;
    drop(event: Event | any): boolean | undefined;
    dragover(event: Event | any): boolean | undefined;
    dragend(_event: Event | any): void;
}
interface NodeDraggingScope {
    draggedNodes: Array<FcNode>;
    shadowElements: Array<HTMLElement>;
    shadowDragStarted: boolean;
    dropElement: HTMLElement | null;
}

declare class FcEdgeDrawingService {
    getEdgeDAttribute(pt1: FcPoint, pt2: FcPoint, style: string): string;
    getEdgeCenter(pt1: FcPoint, pt2: FcPoint): FcPoint;
    private computeEdgeTangentOffset;
    private computeEdgeSourceTangent;
    private computeEdgeDestinationTangent;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcEdgeDrawingService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<FcEdgeDrawingService>;
}

declare class FcEdgeDraggingService {
    edgeDragging: EdgeDragging;
    private draggedEdgeSource;
    private dragOffset;
    private destinationHtmlElement;
    private oldDisplayStyle;
    private readonly modelValidation;
    private readonly edgeDrawingService;
    private readonly modelService;
    private readonly isValidEdgeCallback;
    private readonly applyFunction;
    private readonly renderFunction;
    private readonly dragAnimation;
    private readonly edgeStyle;
    constructor(modelValidation: FcModelValidationService, edgeDrawingService: FcEdgeDrawingService, modelService: FcModelService, isValidEdgeCallback: ((source: FcConnector, destination: FcConnector) => boolean) | null, applyFunction: <T>(fn: (...args: any[]) => T) => T, renderFunction: <T>(fn: (...args: any[]) => T) => T, dragAnimation: string, edgeStyle: string);
    private get model();
    dragstart(event: Event | any, connector: FcConnector): void;
    private updateShadowEdge;
    dragover(event: Event | any): void;
    dragoverConnector(event: Event | any, connector: FcConnector): boolean | undefined;
    dragleaveMagnet(_event: Event | any): void;
    dragoverMagnet(event: Event | any, connector: FcConnector): boolean | undefined;
    dragend(event: Event | any): void;
    drop(event: Event | any, targetConnector: FcConnector): boolean | undefined;
}
interface EdgeDragging {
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

declare class FcMouseOverService {
    mouseoverscope: MouseOverScope;
    private readonly applyFunction;
    constructor(applyFunction: <T>(fn: (...args: any[]) => T) => T);
    nodeMouseOver(_event: MouseEvent, node: FcNode): void;
    nodeMouseOut(_event: MouseEvent, _node: FcNode): void;
    connectorMouseEnter(_event: MouseEvent, connector: FcConnector): void;
    connectorMouseLeave(_event: MouseEvent, _connector: FcConnector): void;
    edgeMouseEnter(_event: MouseEvent, edge: FcEdge): void;
    edgeMouseLeave(_event: MouseEvent, _edge: FcEdge): void;
}
interface MouseOverScope {
    connector: FcConnector | null;
    edge: FcEdge | null;
    node: FcNode | null;
}

declare class FcRectangleSelectService {
    private readonly selectRect;
    private readonly modelService;
    private readonly selectElement;
    private readonly scrollParent;
    private readonly applyFunction;
    private readonly onDocumentMouseUp;
    constructor(modelService: FcModelService, selectElement: HTMLElement, applyFunction: <T>(fn: (...args: any[]) => T) => T);
    mousedown(e: MouseEvent): void;
    mousemove(e: MouseEvent): void;
    private updateScroll;
    mouseup(e: MouseEvent): void;
    destroy(): void;
    private updateSelectRect;
    private selectObjects;
}

declare class NgxFlowchartComponent implements OnInit, OnChanges, DoCheck, OnDestroy {
    private elementRef;
    private differs;
    private modelValidation;
    edgeDrawingService: FcEdgeDrawingService;
    private cd;
    private zone;
    get canvasClass(): string;
    model: FcModel;
    selectedObjects: any[];
    edgeStyle: string;
    userCallbacks: UserCallbacks;
    automaticResize: boolean;
    dragAnimation: string;
    nodeWidth: number;
    nodeHeight: number;
    dropTargetId?: string;
    modelChanged: EventEmitter<any>;
    fitModelSizeByDefault: boolean;
    callbacks: FcCallbacks;
    userNodeCallbacks?: UserNodeCallbacks;
    userNoteCallbacks: UserNoteCallbacks;
    modelService: FcModelService;
    nodeDraggingService: FcNodeDraggingService;
    noteDraggingService: FcNoteDraggingService;
    edgeDraggingService: FcEdgeDraggingService;
    mouseoverService: FcMouseOverService;
    rectangleSelectService: FcRectangleSelectService;
    arrowDefId: string;
    arrowDefIdSelected: string;
    flowchartConstants: {
        htmlPrefix: string;
        leftConnectorType: string;
        rightConnectorType: string;
        curvedStyle: string;
        lineStyle: string;
        dragAnimationRepaint: string;
        dragAnimationShadow: string;
        canvasClass: string;
        selectedClass: string;
        editClass: string;
        activeClass: string;
        hoverClass: string;
        draggingClass: string;
        edgeClass: string;
        edgeLabelClass: string;
        connectorClass: string;
        magnetClass: string;
        nodeClass: string;
        nodeOverlayClass: string;
        leftConnectorClass: string;
        rightConnectorClass: string;
        canvasResizeThreshold: number;
        canvasResizeStep: number;
        noteClass: string;
    };
    private nodesDiffer;
    private edgesDiffer;
    private notesDiffer;
    private readonly detectChangesSubject;
    private readonly detectChangesSubscription;
    private readonly mousemoveListener;
    private readonly dragoverListener;
    private renderFrame;
    constructor(elementRef: ElementRef<HTMLElement>, differs: IterableDiffers, modelValidation: FcModelValidationService, edgeDrawingService: FcEdgeDrawingService, cd: ChangeDetectorRef, zone: NgZone);
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    ngOnDestroy(): void;
    private scheduleRender;
    ngDoCheck(): void;
    getEdgeDAttribute(edge: FcEdge): string;
    getEdgeLabelPosition(edge: FcEdge): FcPoint;
    adjustCanvasSize(fit?: boolean): void;
    edgeMouseDown(event: MouseEvent, _edge: FcEdge): void;
    edgeClick(event: MouseEvent, edge: FcEdge): void;
    edgeRemove(event: Event, edge: FcEdge): void;
    edgeEdit(event: Event, edge: FcEdge): void;
    edgeDoubleClick(event: MouseEvent, edge: FcEdge): void;
    edgeMouseOver(event: MouseEvent, edge: FcEdge): void;
    edgeMouseEnter(event: MouseEvent, edge: FcEdge): void;
    edgeMouseLeave(event: MouseEvent, edge: FcEdge): void;
    dragover(event: Event | any): void;
    drop(event: Event | any): void;
    mouseenter(): void;
    mousedown(event: MouseEvent): void;
    mousemove(event: MouseEvent): void;
    mouseup(event: MouseEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<NgxFlowchartComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<NgxFlowchartComponent, "fc-canvas", never, { "model": { "alias": "model"; "required": false; }; "selectedObjects": { "alias": "selectedObjects"; "required": false; }; "edgeStyle": { "alias": "edgeStyle"; "required": false; }; "userCallbacks": { "alias": "userCallbacks"; "required": false; }; "automaticResize": { "alias": "automaticResize"; "required": false; }; "dragAnimation": { "alias": "dragAnimation"; "required": false; }; "nodeWidth": { "alias": "nodeWidth"; "required": false; }; "nodeHeight": { "alias": "nodeHeight"; "required": false; }; "dropTargetId": { "alias": "dropTargetId"; "required": false; }; "fitModelSizeByDefault": { "alias": "fitModelSizeByDefault"; "required": false; }; }, { "modelChanged": "modelChanged"; }, never, never, false, never>;
    static ngAcceptInputType_fitModelSizeByDefault: unknown;
}

declare class FcMagnetDirective implements OnInit {
    elementRef: ElementRef<HTMLElement>;
    callbacks: FcCallbacks;
    connector: FcConnector;
    constructor(elementRef: ElementRef<HTMLElement>);
    ngOnInit(): void;
    dragover(event: Event | any): boolean | undefined;
    dragleave(event: Event | any): void;
    drop(event: Event | any): boolean | undefined;
    dragend(event: Event | any): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcMagnetDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<FcMagnetDirective, "[fc-magnet]", never, { "callbacks": { "alias": "callbacks"; "required": false; }; "connector": { "alias": "connector"; "required": false; }; }, {}, never, never, false, never>;
}

declare class FcConnectorDirective implements OnInit, OnChanges {
    elementRef: ElementRef<HTMLElement>;
    callbacks: FcCallbacks;
    modelservice: FcModelService;
    connector: FcConnector;
    nodeRectInfo: FcNodeRectInfo;
    mouseOverConnector: FcConnector | null;
    constructor(elementRef: ElementRef<HTMLElement>);
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private updateConnectorClass;
    drop(event: Event | any): boolean | undefined;
    dragend(event: Event | any): void;
    dragstart(event: Event | any): void;
    mouseenter(event: MouseEvent): void;
    mouseleave(event: MouseEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<FcConnectorDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<FcConnectorDirective, "[fc-connector]", never, { "callbacks": { "alias": "callbacks"; "required": false; }; "modelservice": { "alias": "modelservice"; "required": false; }; "connector": { "alias": "connector"; "required": false; }; "nodeRectInfo": { "alias": "nodeRectInfo"; "required": false; }; "mouseOverConnector": { "alias": "mouseOverConnector"; "required": false; }; }, {}, never, never, false, never>;
}

declare class DefaultFcNodeComponent extends FcNodeComponent {
    constructor();
    static ɵfac: i0.ɵɵFactoryDeclaration<DefaultFcNodeComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<DefaultFcNodeComponent, "fc-default-node", never, {}, {}, never, never, false, never>;
}

declare class DefaultFcNoteComponent extends FcNoteComponent {
    constructor();
    noteEdit(event: MouseEvent): void;
    noteDelete(event: MouseEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<DefaultFcNoteComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<DefaultFcNoteComponent, "fc-default-note", never, {}, {}, never, never, false, never>;
}

declare class NgxFlowchartModule {
    static ɵfac: i0.ɵɵFactoryDeclaration<NgxFlowchartModule, never>;
    static ɵmod: i0.ɵɵNgModuleDeclaration<NgxFlowchartModule, [typeof NgxFlowchartComponent, typeof FcMagnetDirective, typeof FcConnectorDirective, typeof FcNodeContainerComponent, typeof DefaultFcNodeComponent, typeof FcNoteContainerComponent, typeof DefaultFcNoteComponent], never, [typeof NgxFlowchartComponent, typeof FcMagnetDirective, typeof FcConnectorDirective, typeof DefaultFcNodeComponent, typeof FcNoteContainerComponent, typeof DefaultFcNoteComponent]>;
    static ɵinj: i0.ɵɵInjectorDeclaration<NgxFlowchartModule>;
}

export { DefaultFcNodeComponent, DefaultFcNoteComponent, FC_NODE_COMPONENT_CONFIG, FC_NOTE_COMPONENT_CONFIG, FcConnectorDirective, FcMagnetDirective, FcNodeComponent, FcNoteComponent, FcNoteContainerComponent, FlowchartConstants, ModelvalidationError, NgxFlowchartComponent, NgxFlowchartModule, NoteDragMode, fcTopSort };
export type { FcAdjacentList, FcCallbacks, FcConnector, FcConnectorRectInfo, FcCoords, FcEdge, FcItemInfo, FcModel, FcNode, FcNodeComponentConfig, FcNodeRectInfo, FcNote, FcNoteComponentConfig, FcPoint, FcRectBox, UserCallbacks, UserNodeCallbacks, UserNoteCallbacks };
