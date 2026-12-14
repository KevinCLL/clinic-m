import { h } from 'vue'

export function InlineText({ text }) {
  return text.split(/(\*\*[^*]+\*\*|\n\n)/).map((part) => {
    if (part === '\n\n') return [h('br'), h('br')]
    return part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? h('strong', part.slice(2, -2))
      : part
  })
}

InlineText.props = { text: { type: String, required: true } }
