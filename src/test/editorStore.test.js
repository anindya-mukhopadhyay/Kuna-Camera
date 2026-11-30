import { describe, it, expect, beforeEach } from 'vitest';
import { useEditorStore } from '../stores/editorStore';

describe('Editor Store (Undo/Redo/Reset)', () => {
  beforeEach(() => {
    useEditorStore.getState().openPhoto({ id: 'test1', name: 'Test', dataUrl: 'data:image/png;base64,AAA' });
  });

  it('records history and supports undo and redo', () => {
    const store = useEditorStore.getState();
    store.updatePresent((p) => ({ ...p, rotate: 90 }));
    expect(useEditorStore.getState().present.rotate).toBe(90);

    useEditorStore.getState().undo();
    expect(useEditorStore.getState().present.rotate).toBe(0);

    useEditorStore.getState().redo();
    expect(useEditorStore.getState().present.rotate).toBe(90);
  });

  it('resets edits back to default state', () => {
    useEditorStore.getState().updatePresent((p) => ({ ...p, flipH: true, frame: 'polaroid' }));
    expect(useEditorStore.getState().present.flipH).toBe(true);

    useEditorStore.getState().resetEdits();
    expect(useEditorStore.getState().present.flipH).toBe(false);
    expect(useEditorStore.getState().present.frame).toBe('none');
  });
});
