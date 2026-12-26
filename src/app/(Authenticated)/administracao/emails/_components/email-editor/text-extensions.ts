import { mergeAttributes, Node, nodeInputRule } from '@tiptap/core'
import { TextAlign } from '@tiptap/extension-text-align'
import {
  BackgroundColor,
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from '@tiptap/extension-text-style'
import { StarterKit } from '@tiptap/starter-kit'

export const VARIABLE_CLASS = 'email-variable'

interface VariableOptions {
  getLabel: (key: string) => string
}

const Variable = Node.create<VariableOptions>({
  name: 'variable',
  group: 'inline',
  inline: true,
  atom: true,
  addOptions: () => ({ getLabel: (key) => key }),
  addAttributes: () => ({
    key: {
      default: '',
      parseHTML: (element) => element.getAttribute('data-variable'),
      renderHTML: ({ key }) => ({ 'data-variable': key }),
    },
  }),
  parseHTML: () => [{ tag: 'span[data-variable]' }],
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { class: VARIABLE_CLASS }),
      this.options.getLabel(String(node.attrs.key)),
    ]
  },
  renderText: ({ node }) => `{{${node.attrs.key}}}`,
  addInputRules() {
    return [
      nodeInputRule({
        find: /\{\{\s*([\w.]+)\s*\}\}$/,
        type: this.type,
        getAttributes: ([, key]) => ({ key }),
      }),
    ]
  },
})

export const createTextExtensions = (getLabel: (key: string) => string) => [
  StarterKit.configure({
    heading: false,
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    undoRedo: false,
    trailingNode: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: 'https',
      HTMLAttributes: { target: null, rel: null },
    },
  }),
  TextStyle,
  Color,
  BackgroundColor,
  FontFamily,
  FontSize,
  TextAlign.configure({ types: ['paragraph'] }),
  Variable.configure({ getLabel }),
]
