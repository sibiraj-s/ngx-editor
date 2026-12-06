import type { EditorState, Transaction, Command } from 'prosemirror-state';

import { findSpacingBlocks, setSpacingAttr } from './spacingBlocks';
import { ToggleCommand } from './types';

class LineHeight implements ToggleCommand {
  lineHeight: number;

  constructor(lineHeight: number) {
    this.lineHeight = lineHeight;
  }

  toggle(): Command {
    return (state: EditorState, dispatch?: (tr: Transaction) => void): boolean => {
      const blocks = findSpacingBlocks(state);

      if (!blocks.length) {
        return false;
      }

      // remove the line height only when every block in the selection has it
      const remove = blocks.every(({ node }) => node.attrs['lineHeight'] === this.lineHeight);

      setSpacingAttr(state, blocks, { lineHeight: remove ? null : this.lineHeight }, dispatch);
      return true;
    };
  }

  isActive(state: EditorState): boolean {
    return findSpacingBlocks(state).some(({ node }) => node.attrs['lineHeight'] === this.lineHeight);
  }

  canExecute(state: EditorState): boolean {
    return findSpacingBlocks(state, true).length > 0;
  }
}

export default LineHeight;
