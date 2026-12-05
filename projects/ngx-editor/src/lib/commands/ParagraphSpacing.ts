import type { EditorState, Transaction, Command } from 'prosemirror-state';
import type { Node } from 'prosemirror-model';

import { getSelectionNodes } from 'ngx-editor/helpers';

import { ToggleCommand } from './types';

export type SpacingPosition = 'before' | 'after';

// space (in px) added by the command, 12pt like in word processors
const SPACE = 16;

class ParagraphSpacing implements ToggleCommand {
  private attr: 'spaceBefore' | 'spaceAfter';

  constructor(position: SpacingPosition) {
    this.attr = position === 'before' ? 'spaceBefore' : 'spaceAfter';
  }

  toggle(): Command {
    return (state: EditorState, dispatch?: (tr: Transaction) => void): boolean => {
      const { doc, selection, tr, schema } = state;
      const { from, to } = selection;

      const types = [schema.nodes['paragraph'], schema.nodes['heading']];
      const blocks: { node: Node; pos: number }[] = [];

      doc.nodesBetween(from, to, (node, pos) => {
        if (types.includes(node.type)) {
          blocks.push({ node, pos });
        }
        return true;
      });

      if (!blocks.length) {
        return false;
      }

      // remove the space only when every block in the selection has it
      const remove = blocks.every(({ node }) => Boolean(node.attrs[this.attr]));

      blocks.forEach(({ node, pos }) => {
        tr.setNodeMarkup(pos, node.type, { ...node.attrs, [this.attr]: remove ? null : SPACE });
      });

      if (tr.docChanged) {
        dispatch?.(tr);
      }

      return true;
    };
  }

  isActive(state: EditorState): boolean {
    const nodes = getSelectionNodes(state);

    const active = nodes.find((node: Node) => {
      return Boolean(node.attrs[this.attr]);
    });

    return Boolean(active);
  }

  canExecute(state: EditorState): boolean {
    return this.toggle()(state);
  }
}

export default ParagraphSpacing;
