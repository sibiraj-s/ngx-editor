import type { Node } from 'prosemirror-model';
import type { EditorState, Transaction } from 'prosemirror-state';

export interface SpacingBlock {
  node: Node;
  pos: number;
}

// paragraphs and headings in the selection. All the ranges are visited
// so that selections like multiple table cells are fully covered.
export const findSpacingBlocks = (state: EditorState, firstOnly = false): SpacingBlock[] => {
  const { doc, selection, schema } = state;
  const types = [schema.nodes['paragraph'], schema.nodes['heading']];

  const blocks = new Map<number, SpacingBlock>();

  for (const { $from, $to } of selection.ranges) {
    doc.nodesBetween($from.pos, $to.pos, (node, pos) => {
      if (firstOnly && blocks.size) {
        return false;
      }

      if (types.includes(node.type)) {
        blocks.set(pos, { node, pos });
      }

      return true;
    });

    if (firstOnly && blocks.size) {
      break;
    }
  }

  return [...blocks.values()];
};

// sets the attribute of the blocks, keeping the pending marks (ex: bold toggled at the cursor)
export const setSpacingAttr = (
  state: EditorState,
  blocks: SpacingBlock[],
  attrs: Record<string, unknown>,
  dispatch?: (tr: Transaction) => void,
): void => {
  const { tr, storedMarks } = state;

  blocks.forEach(({ node, pos }) => {
    tr.setNodeMarkup(pos, node.type, { ...node.attrs, ...attrs });
  });

  if (!tr.docChanged) {
    return;
  }

  if (storedMarks) {
    tr.setStoredMarks(storedMarks);
  }

  dispatch?.(tr);
};
