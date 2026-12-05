import type { EditorState, Transaction, Command } from 'prosemirror-state';

import { findSpacingBlocks, setSpacingAttr } from './spacingBlocks';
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
      const blocks = findSpacingBlocks(state);

      if (!blocks.length) {
        return false;
      }

      // remove the space only when every block in the selection has it
      const remove = blocks.every(({ node }) => Boolean(node.attrs[this.attr]));

      setSpacingAttr(state, blocks, { [this.attr]: remove ? null : SPACE }, dispatch);
      return true;
    };
  }

  isActive(state: EditorState): boolean {
    return findSpacingBlocks(state).some(({ node }) => Boolean(node.attrs[this.attr]));
  }

  canExecute(state: EditorState): boolean {
    return findSpacingBlocks(state, true).length > 0;
  }
}

export default ParagraphSpacing;
