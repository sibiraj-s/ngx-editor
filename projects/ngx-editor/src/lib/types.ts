/* eslint-disable @typescript-eslint/consistent-type-definitions */
import { IconsKeys } from './icons';
import { LocalsKeys } from './Locals';
import { Observable } from 'rxjs';
import { LinkOptions } from './modules/menu/link/link.component';

export type TBHeadingItems = 'paragraph' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type TBLineHeightItems = 'line_height_1'
| 'line_height_1_15'
| 'line_height_1_5'
| 'line_height_2'
| 'line_height_2_5'
| 'line_height_3'
| 'space_before'
| 'space_after';
export type TBTableItems='addColumnBefore'
| 'addColumnAfter'
| 'deleteColumn'
| 'addRowBefore'
| 'addRowAfter'
| 'deleteRow'
| 'deleteTable'
| 'mergeCells'
| 'splitCell'
| 'toggleHeaderRow'
| 'toggleHeaderColumn'
| 'toggleHeaderCell'
| 'setCellBackgroundGreen'
| 'clearCellBackground';
export type TBItems = 'bold'
| 'italic'
| 'code'
| 'blockquote'
| 'underline'
| 'strike'
| 'ordered_list'
| 'bullet_list'
| 'task_list'
| 'link'
| 'image'
| 'table'
| 'text_color'
| 'background_color'
| 'align_left'
| 'align_center'
| 'align_right'
| 'align_justify'
| 'horizontal_rule'
| 'format_clear'
| 'indent'
| 'outdent'
| 'superscript'
| 'subscript'
| 'undo'
| 'redo';

export type ToolbarDropdown = {
  heading?: TBHeadingItems[];
  table?: TBTableItems[];
  line_height?: TBLineHeightItems[];
};
export type ToolbarLinkOptions = Partial<LinkOptions>;
export type ToolbarLink = { link: ToolbarLinkOptions };
export type ToolbarDropdownGroupKeys = keyof ToolbarDropdown;
export type ToolbarDropdownGroupValues = ToolbarDropdown[ToolbarDropdownGroupKeys];
export type ToolbarItem = TBItems | ToolbarDropdown | ToolbarLink;
export type Toolbar = ToolbarItem[][];

export interface NgxEditorConfig {
  locals?: Partial<Record<LocalsKeys, string | Observable<string>>>;
  icons?: Partial<Record<IconsKeys, string>>;
}
