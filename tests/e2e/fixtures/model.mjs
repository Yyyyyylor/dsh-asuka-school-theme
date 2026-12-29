import { createServer } from 'node:http'

const text = [
  '## Local transcript\n',
  'Read the `localValue` inline.',
  '\n> Local quote.\n',
  '```typescript',
  ...Array.from({ length: 32 }, (_, i) =>
    `const sample${i} = colors.map(color => color.name + " — this long line checks horizontal scrolling without moving the language banner or the copy button in a narrow viewport")`),
  '```\n',
  'End of fixture.',
].join('\n')

// Only serve canned text. No upstream requests or tool calls.
export function localModel() {
  return createServer(async (req, res) => {
    if (!req.url.startsWith('/v1/messages')) {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ data: [{ id: 'deepseek-v4-flash', type: 'model', display_name: 'Local fixture' }], has_more: false }))
      return
    }
    let body = ''
    for await (const chunk of req) body += chunk
    const { model, stream } = JSON.parse(body)
    const message = {
      id: 'msg_fixture', type: 'message', role: 'assistant', model, content: [],
      stop_reason: null, stop_sequence: null, usage: { input_tokens: 100, output_tokens: 900 },
    }
    if (!stream) {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ ...message, content: [{ type: 'text', text: 'Local transcript' }], stop_reason: 'end_turn' }))
      return
    }
    res.setHeader('content-type', 'text/event-stream')
    const push = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`)
    push('message_start', { message })
    push('content_block_start', { index: 0, content_block: { type: 'text', text: '' } })
    push('content_block_delta', { index: 0, delta: { type: 'text_delta', text } })
    push('content_block_stop', { index: 0 })
    push('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: message.usage })
    push('message_stop', {})
    res.end()
  })
}
