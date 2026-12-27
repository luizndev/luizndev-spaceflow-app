import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  type CompletionContext,
  completionKeymap,
} from '@codemirror/autocomplete'
import { defaultKeymap, indentWithTab } from '@codemirror/commands'
import { html, htmlLanguage } from '@codemirror/lang-html'
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { EditorState } from '@codemirror/state'
import {
  Decoration,
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
  MatchDecorator,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { toPlaceholder } from '@/utils/placeholders'

const PHRASES = {
  Find: 'Procurar',
  Replace: 'Trocar por',
  next: 'próximo',
  previous: 'anterior',
  all: 'todos',
  'match case': 'maiúsculas',
  regexp: 'regex',
  'by word': 'palavra inteira',
  replace: 'trocar',
  'replace all': 'trocar todos',
  close: 'fechar',
}

const colors = HighlightStyle.define([
  { tag: [tags.tagName, tags.angleBracket], color: 'var(--primary)' },
  { tag: tags.attributeName, color: 'var(--form-roxo)' },
  { tag: [tags.attributeValue, tags.string], color: 'var(--form-verde)' },
  { tag: [tags.propertyName, tags.className], color: 'var(--form-roxo)' },
  { tag: [tags.number, tags.unit, tags.color], color: 'var(--form-rosa)' },
  {
    tag: [tags.comment, tags.documentMeta],
    color: 'var(--muted-foreground)',
  },
])

const theme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '13px',
    color: 'var(--foreground)',
    backgroundColor: 'transparent',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65' },
  '.cm-content': { caretColor: 'var(--foreground)', padding: '12px 0' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--foreground)' },
  '.cm-gutters': {
    backgroundColor: 'var(--card)',
    color: 'var(--muted-foreground)',
    border: 'none',
  },
  '.cm-activeLine, .cm-activeLineGutter': {
    backgroundColor: 'color-mix(in srgb, var(--primary) 7%, transparent)',
  },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
    {
      backgroundColor: 'color-mix(in srgb, var(--primary) 24%, transparent)',
    },
  '.cm-variable': {
    borderRadius: '5px',
    padding: '1px 3px',
    backgroundColor: 'color-mix(in srgb, var(--form-ambar) 18%, transparent)',
  },
  '.cm-variable, .cm-variable *': {
    color: 'var(--foreground)',
    fontWeight: '600',
  },
  '.cm-tooltip, .cm-panels': {
    border: '1px solid var(--border)',
    borderRadius: '10px',
    color: 'var(--popover-foreground)',
    backgroundColor: 'var(--popover)',
    overflow: 'hidden',
  },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    color: 'var(--primary-foreground)',
    backgroundColor: 'var(--primary)',
  },
})

const variableDecorator = new MatchDecorator({
  regexp: /\{\{[^{}]*\}\}/g,
  decoration: Decoration.mark({ class: 'cm-variable' }),
})
const variableHighlight = ViewPlugin.define(
  (view) => ({
    decorations: variableDecorator.createDeco(view),
    update(update: ViewUpdate) {
      this.decorations = variableDecorator.updateDeco(update, this.decorations)
    },
  }),
  { decorations: (plugin) => plugin.decorations },
)

const completeVariables =
  (getGroups: () => VariableGroup[]) => (context: CompletionContext) => {
    const typed = context.matchBefore(/\{\{\s*[\w.]*$/)
    if (!typed) return null
    return {
      from: typed.from,
      filter: false,
      options: getGroups().flatMap(({ label: section, variables }) =>
        variables
          .filter(({ key, label }) =>
            `${key} ${label}`
              .toLowerCase()
              .includes(typed.text.replace(/[{\s]/g, '').toLowerCase()),
          )
          .map(({ key, label }) => ({
            label: toPlaceholder(key),
            detail: label,
            section,
            apply: (view: EditorView, _: unknown, from: number, to: number) => {
              const closing =
                /^\}{0,2}/.exec(view.state.sliceDoc(to, to + 2))?.[0].length ??
                0
              const insert = toPlaceholder(key)
              view.dispatch({
                changes: { from, to: to + closing, insert },
                selection: { anchor: from + insert.length },
              })
            },
          })),
      ),
    }
  }

interface HtmlExtensionOptions {
  label: string
  getGroups: () => VariableGroup[]
  onChange: (code: string) => void
}

export const createHtmlExtensions = ({
  label,
  getGroups,
  onChange,
}: HtmlExtensionOptions) => [
  EditorState.phrases.of(PHRASES),
  EditorView.contentAttributes.of({ 'aria-label': label }),
  lineNumbers(),
  foldGutter(),
  drawSelection(),
  dropCursor(),
  indentOnInput(),
  bracketMatching(),
  closeBrackets(),
  autocompletion(),
  highlightActiveLine(),
  highlightSelectionMatches(),
  EditorView.lineWrapping,
  html(),
  htmlLanguage.data.of({ autocomplete: completeVariables(getGroups) }),
  syntaxHighlighting(colors),
  variableHighlight,
  theme,
  keymap.of([
    ...closeBracketsKeymap,
    ...completionKeymap,
    ...searchKeymap,
    ...foldKeymap,
    ...defaultKeymap,
    indentWithTab,
  ]),
  EditorView.updateListener.of(({ docChanged, transactions, state }) => {
    if (docChanged && !transactions.some((item) => item.isUserEvent('sync')))
      onChange(state.doc.toString())
  }),
]
