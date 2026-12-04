'use client';
import { useEffect, useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Link2, Heading2, Undo2 } from 'lucide-react';
export function RichEditor({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      editor.current &&
      editor.current.innerHTML !== value &&
      document.activeElement !== editor.current
    )
      editor.current.innerHTML = value;
  }, [value]);
  function command(action: string, argument?: string) {
    editor.current?.focus();
    document.execCommand(action, false, argument);
    if (editor.current) onChange(editor.current.innerHTML);
  }
  const buttons = [
    ['Bold', 'bold', Bold],
    ['Italic', 'italic', Italic],
    ['Bulleted list', 'insertUnorderedList', List],
    ['Numbered list', 'insertOrderedList', ListOrdered],
    ['Heading', 'formatBlock', Heading2],
    ['Undo', 'undo', Undo2],
  ] as const;
  return (
    <div className="rich-editor">
      <div className="rich-toolbar">
        {buttons.map(([name, action, Icon]) => (
          <button
            type="button"
            title={name}
            aria-label={name}
            key={name}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => command(action, action === 'formatBlock' ? 'h2' : undefined)}
          >
            <Icon size={17} />
          </button>
        ))}
        <button
          type="button"
          aria-label="Insert link"
          title="Insert link"
          onClick={() => {
            const url = window.prompt('Enter an HTTPS, school page, phone or email link.');
            if (url && /^(https:\/\/|\/(?!\/)|mailto:|tel:)/.test(url)) command('createLink', url);
          }}
        >
          <Link2 size={17} />
        </button>
      </div>
      <div
        ref={editor}
        className="rich-surface prose"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label={label}
        aria-multiline="true"
        onInput={() => {
          if (editor.current) onChange(editor.current.innerHTML);
        }}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </div>
  );
}
