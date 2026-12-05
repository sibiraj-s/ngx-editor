import type { EditorState, Transaction, Command } from 'prosemirror-state';
import type { Node } from 'prosemirror-model';

import { getSelectionNodes } from 'ngx-editor/helpers';

import { ToggleCommand } from './types';

class LineHeight implements ToggleCommand {
  lineHeight: number;

  constructor(lineHeight: number) {
    this.lineHeight = lineHeight;
  }

  toggle(): Command {
    return (state: EditorState, dispatch?: (tr: Transaction) => void): boolean => {
      const { doc, selection, tr, schema } = state;
      const { from, to } = selection;

      let applicable = false;

      doc.nodesBetween(from, to, (node, pos) => {
        const nodeType = node.type;
        if ([schema.nodes['paragraph'], schema.nodes['heading']].includes(nodeType)) {
          applicable = true;
          const lineHeight = node.attrs['lineHeight'] === this.lineHeight ? null : this.lineHeight;
          tr.setNodeMarkup(pos, nodeType, { ...node.attrs, lineHeight });
        }
        return true;
      });

      if (!applicable) {
        return false;
      }

      if (tr.docChanged) {
        dispatch?.(tr);
      }

      return true;
    };
  }

  isActive(state: EditorState): boolean {
    const nodes = getSelectionNodes(state);

    const active = nodes.find((node: Node) => {
      return node.attrs['lineHeight'] === this.lineHeight;
    });

    return Boolean(active);
  }

  canExecute(state: EditorState): boolean {
    return this.toggle()(state);
  }
}

export default LineHeight;
