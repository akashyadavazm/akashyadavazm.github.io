/// <reference types="vite/client" />

declare module 'quill' {
  export interface QuillOptions {
    theme?: string;
    placeholder?: string;
    modules?: Record<string, unknown>;
  }

  export default class Quill {
    root: HTMLElement;
    constructor(container: string | Element, options?: QuillOptions);
    setContents(delta: unknown): void;
    setText(text: string): void;
  }
}
