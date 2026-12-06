import { TextSelection } from 'prosemirror-state';
import { CellSelection } from 'prosemirror-tables';

import Editor from '../Editor';
import { toHTML } from '../parsers';
import LineHeight from './LineHeight';
import ParagraphSpacing from './ParagraphSpacing';

let editor: Editor;

const select = (from: number, to: number): void => {
  const { view } = editor;
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)));
};

const getHTML = (): string => toHTML(editor.view.state.doc.toJSON());

afterEach(() => {
  editor.destroy();
});

describe('LineHeight', () => {
  const command = new LineHeight(1.5);

  const toggle = (): boolean => command.toggle()(editor.view.state, editor.view.dispatch);

  it('should set and remove the line height', () => {
    editor = new Editor({ content: '<p>Hello</p>' });
    select(1, 1);

    expect(command.isActive(editor.view.state)).toBe(false);
    expect(toggle()).toBe(true);
    expect(getHTML()).toBe('<p style="line-height: 1.5;">Hello</p>');
    expect(command.isActive(editor.view.state)).toBe(true);

    toggle();
    expect(getHTML()).toBe('<p>Hello</p>');
    expect(command.isActive(editor.view.state)).toBe(false);
  });

  it('should apply to all blocks when only some of them have the line height', () => {
    editor = new Editor({ content: '<p style="line-height: 1.5">One</p><p>Two</p>' });
    select(1, editor.view.state.doc.content.size - 1);

    toggle();
    const heights = [] as unknown[];
    editor.view.state.doc.forEach((node) => heights.push(node.attrs['lineHeight']));
    expect(heights).toEqual([1.5, 1.5]);

    toggle();
    heights.length = 0;
    editor.view.state.doc.forEach((node) => heights.push(node.attrs['lineHeight']));
    expect(heights).toEqual([null, null]);
  });

  it('should apply to every selected table cell', () => {
    editor = new Editor({
      content: '<table><tr><td><p>A</p></td><td><p>B</p></td></tr></table>',
    });

    const { doc } = editor.view.state;
    const cells: number[] = [];
    doc.descendants((node, pos) => {
      if (node.type.name === 'table_cell') {
        cells.push(pos);
      }
    });

    const selection = CellSelection.create(doc, cells[0], cells[1]);
    editor.view.dispatch(editor.view.state.tr.setSelection(selection));
    toggle();

    const heights = [] as unknown[];
    editor.view.state.doc.descendants((node) => {
      if (node.type.name === 'paragraph') {
        heights.push(node.attrs['lineHeight']);
      }
    });
    expect(heights).toEqual([1.5, 1.5]);
  });

  it('should not touch the cells between non adjacent selected cells', () => {
    editor = new Editor({
      content:
        '<table><tr><td><p>A</p></td><td><p>B</p></td></tr><tr><td><p>C</p></td><td><p>D</p></td></tr></table>',
    });

    const { doc } = editor.view.state;
    const cells: number[] = [];
    doc.descendants((node, pos) => {
      if (node.type.name === 'table_cell') {
        cells.push(pos);
      }
    });

    // first column: A and C, B sits between them in the document
    const selection = CellSelection.create(doc, cells[0], cells[2]);
    editor.view.dispatch(editor.view.state.tr.setSelection(selection));
    toggle();

    const heights = {} as Record<string, unknown>;
    editor.view.state.doc.descendants((node) => {
      if (node.type.name === 'paragraph') {
        heights[node.textContent] = node.attrs['lineHeight'];
      }
    });
    expect(heights).toEqual({ A: 1.5, B: null, C: 1.5, D: null });
  });

  it('should keep the pending marks', () => {
    editor = new Editor({ content: '<p>Hello</p>' });
    select(1, 1);

    const { view } = editor;
    const bold = view.state.schema.marks['strong'];
    view.dispatch(view.state.tr.addStoredMark(bold.create()));

    toggle();
    expect(editor.view.state.storedMarks?.map((mark) => mark.type.name)).toEqual(['strong']);
  });

  it('should replace another line height', () => {
    editor = new Editor({ content: '<p style="line-height: 2">Hello</p>' });
    select(1, 1);

    toggle();
    expect(editor.view.state.doc.firstChild.attrs['lineHeight']).toBe(1.5);
  });

  it('should apply to every paragraph and heading in the selection', () => {
    editor = new Editor({ content: '<h1>Title</h1><p>Hello</p>' });
    select(1, editor.view.state.doc.content.size - 1);

    toggle();
    expect(getHTML()).toBe('<h1 style="line-height: 1.5;">Title</h1><p style="line-height: 1.5;">Hello</p>');
  });

  it('should keep other attributes', () => {
    editor = new Editor({ content: '<p align="center" data-indent="1">Hello</p>' });
    select(1, 1);

    toggle();
    const { attrs } = editor.view.state.doc.firstChild;
    expect(attrs['align']).toBe('center');
    expect(attrs['indent']).toBe(1);
    expect(attrs['lineHeight']).toBe(1.5);
  });

  it('should ignore line heights with units', () => {
    editor = new Editor({ content: '<p style="line-height: 20px">Hello</p>' });

    expect(editor.view.state.doc.firstChild.attrs['lineHeight']).toBeNull();
  });

  it('should not execute without a paragraph or heading', () => {
    editor = new Editor({ content: '<pre>code</pre>' });
    select(1, 1);

    expect(command.canExecute(editor.view.state)).toBe(false);
  });
});

describe('ParagraphSpacing', () => {
  const before = new ParagraphSpacing('before');
  const after = new ParagraphSpacing('after');

  it('should add and remove the space before a paragraph', () => {
    editor = new Editor({ content: '<p>Hello</p>' });
    select(1, 1);

    expect(before.isActive(editor.view.state)).toBe(false);
    before.toggle()(editor.view.state, editor.view.dispatch);
    expect(getHTML()).toBe('<p style="margin-top: 16px;" data-space-before="16">Hello</p>');
    expect(before.isActive(editor.view.state)).toBe(true);
    expect(after.isActive(editor.view.state)).toBe(false);

    before.toggle()(editor.view.state, editor.view.dispatch);
    expect(getHTML()).toBe('<p>Hello</p>');
  });

  it('should add and remove the space after a paragraph', () => {
    editor = new Editor({ content: '<h2>Hello</h2>' });
    select(1, 1);

    after.toggle()(editor.view.state, editor.view.dispatch);
    expect(getHTML()).toBe('<h2 style="margin-bottom: 16px;" data-space-after="16">Hello</h2>');

    after.toggle()(editor.view.state, editor.view.dispatch);
    expect(getHTML()).toBe('<h2>Hello</h2>');
  });

  it('should add the space to all blocks when only some of them have it', () => {
    editor = new Editor({ content: '<p data-space-after="16">One</p><p>Two</p>' });
    select(1, editor.view.state.doc.content.size - 1);

    after.toggle()(editor.view.state, editor.view.dispatch);
    const spaces = [] as unknown[];
    editor.view.state.doc.forEach((node) => spaces.push(node.attrs['spaceAfter']));
    expect(spaces).toEqual([16, 16]);
  });

  it('should round trip through html', () => {
    editor = new Editor({
      content: '<p style="line-height:2;margin-top:16px" data-space-before="16" data-space-after="16">Hello</p>',
    });

    const { attrs } = editor.view.state.doc.firstChild;
    expect(attrs['lineHeight']).toBe(2);
    expect(attrs['spaceBefore']).toBe(16);
    expect(attrs['spaceAfter']).toBe(16);
  });

  it('should not treat arbitrary margins as spacing', () => {
    editor = new Editor({ content: '<p style="margin-bottom: 0">Hello</p>' });

    expect(editor.view.state.doc.firstChild.attrs['spaceAfter']).toBeNull();
  });
});
