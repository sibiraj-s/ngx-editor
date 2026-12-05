import {
  Component, OnDestroy, OnInit, ChangeDetectorRef, ChangeDetectionStrategy, inject,
  input
} from '@angular/core';
import { EditorView } from 'prosemirror-view';
import type { Command } from 'prosemirror-state';
import { Observable, Subscription } from 'rxjs';

import { AsyncPipe, CommonModule } from '@angular/common';
import { NgxEditorService } from '../../../editor.service';
import { TBHeadingItems, TBLineHeightItems, TBTableItems } from '../../../types';
import { MenuService } from '../menu.service';
import { outsideClick } from '../outside-click';
import { PopupPositionDirective } from '../popup-position.directive';
import { SanitizeHtmlPipe } from '../../../pipes/sanitize/sanitize-html.pipe';
import { HTML } from '../../../trustedTypesUtil';
import { ToggleCommands } from '../MenuCommands';
import {
  addColumnAfter, addColumnBefore, deleteColumn, addRowAfter, addRowBefore, deleteRow,
  mergeCells, splitCell, setCellAttr, toggleHeaderRow, toggleHeaderColumn, toggleHeaderCell, deleteTable
} from 'prosemirror-tables';

type DropdownItem = TBHeadingItems | TBTableItems | TBLineHeightItems;

// toggles that are highlighted when set, but don't represent the dropdown value
// dropdowns that show an icon instead of a text, the name is used as the title
const ICON_GROUPS = ['line_height'];

const TOGGLE_ONLY_ITEMS: DropdownItem[] = ['space_before', 'space_after'];

@Component({
  selector: 'ngx-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AsyncPipe, CommonModule, PopupPositionDirective, SanitizeHtmlPipe],
})
export class DropdownComponent implements OnInit, OnDestroy {
  private ngxeService = inject(NgxEditorService);
  private menuService = inject(MenuService);
  private cdr = inject(ChangeDetectorRef);

  private editorView: EditorView;
  private updateSubscription: Subscription;

  readonly group = input<string>(undefined);
  readonly items = input<DropdownItem[]>([]);

  private outsideClick = outsideClick(() => {
    this.isDropdownOpen = false;
  });
  private popupOpen = false;

  get isDropdownOpen(): boolean {
    return this.popupOpen;
  }

  set isDropdownOpen(value: boolean) {
    this.popupOpen = value;
    this.outsideClick.toggle(value);
  }

  icon: HTML | null = null;
  disabledItems: DropdownItem[] = [];
  activeToggles: DropdownItem[] = [];
  activeItem: DropdownItem | null;

  get isSelected(): boolean {
    return Boolean(this.activeItem || this.isDropdownOpen);
  }

  get isDropdownDisabled(): boolean {
    return this.disabledItems.length === this.items().length;
  }

  getName(key: string): Observable<string> {
    return this.ngxeService.locals.get(key);
  }

  getIsDropdownActive(item: DropdownItem): boolean {
    return TOGGLE_ONLY_ITEMS.includes(item) ? this.activeToggles.includes(item) : this.activeItem === item;
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  onToggleDropdownMouseClick(e: MouseEvent): void {
    e.preventDefault();

    if (e.button !== 0) {
      return;
    }

    this.toggleDropdown();
  }

  onToggleDropdownKeydown(): void {
    this.toggleDropdown();
  }

  selectItem(item: DropdownItem): void {
    if (this.group() === 'table') {
      const tableCommands: Record<TBTableItems, Command> = {
        addColumnBefore,
        addColumnAfter,
        deleteColumn,
        addRowBefore,
        addRowAfter,
        deleteRow,
        deleteTable,
        mergeCells,
        splitCell,
        toggleHeaderRow,
        toggleHeaderColumn,
        toggleHeaderCell,
        setCellBackgroundGreen: setCellAttr('background', '#dfd'),
        clearCellBackground: setCellAttr('background', null),
      };
      const command = tableCommands[item as TBTableItems];
      const { state, dispatch } = this.editorView;
      command(state, dispatch);
    } else {
      const command = ToggleCommands[item as TBHeadingItems];
      const { state, dispatch } = this.editorView;
      command.toggle()(state, dispatch);
    }

    this.isDropdownOpen = false;
  }

  onDropdownItemMouseClick(e: MouseEvent, item: DropdownItem): void {
    e.preventDefault();

    // consider only left click
    if (e.button !== 0) {
      return;
    }

    this.selectItem(item);
  }

  onDropdownItemKeydown(event: Event, item: DropdownItem): void {
    const e = event as KeyboardEvent;
    e.preventDefault();
    this.selectItem(item);
  }

  private update = (view: EditorView) => {
    const { state } = view;
    this.disabledItems = [];
    const activeItems: DropdownItem[] = [];

    this.items().forEach((item: DropdownItem) => {
      let isActive = false;
      let canExecute = false;

      if(this.group() === 'table'){
          const tableCommands: Record<TBTableItems, Command> = {
          addColumnBefore,
          addColumnAfter,
          deleteColumn,
          addRowBefore,
          addRowAfter,
          deleteRow,
          deleteTable,
          mergeCells,
          splitCell,
          toggleHeaderRow,
          toggleHeaderColumn,
          toggleHeaderCell,
          setCellBackgroundGreen: setCellAttr('background', '#dfd'),
          clearCellBackground: setCellAttr('background', null),
        };
        const command = tableCommands[item as TBTableItems];
        if (command) {
          // Table commands lack 'isActive', so defaulting to false.
          isActive = false; 
          canExecute = command(state);
        }
      }else{
        const command = ToggleCommands[item as TBHeadingItems];
        if(command){
          isActive = command.isActive(state);
          canExecute = command.canExecute(state);
        }
      }

      if (isActive) {
        activeItems.push(item);
      }

      if (!canExecute) {
        this.disabledItems.push(item);
      }
    });
    this.activeToggles = activeItems.filter((item) => TOGGLE_ONLY_ITEMS.includes(item));
    const valueItems = activeItems.filter((item) => !TOGGLE_ONLY_ITEMS.includes(item));
    if (valueItems.length === 1) {
      [this.activeItem] = valueItems;
    } else {
      this.activeItem = null;
    }
  };

  ngOnInit(): void {
    this.icon = ICON_GROUPS.includes(this.group()) ? this.ngxeService.getIcon(this.group()) : null;
    this.editorView = this.menuService.editor.view;
    this.update(this.editorView);
    this.updateSubscription = this.menuService.editor.update.subscribe((view: EditorView) => {
      this.update(view);
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.updateSubscription.unsubscribe();
  }
}
