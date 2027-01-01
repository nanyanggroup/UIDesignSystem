#!/usr/bin/env node
// Read-only, anonymous protocol probe. No credentials or project content leave this machine.
const usage = 'node integrations/probe-dinggao.mjs [--help]\nReports HTTP status, JSON-RPC initialization and the current tool list. Exit 1 on protocol/network failure.';
try {
  const args = process.argv.slice(2);
  if (args.length) {
    if (args.length === 1 && args[0] === '--help') { console.log(usage); process.exit(0); }
    throw new Error(usage);
  }
  console.log(`Checked at ${new Date().toISOString()}`);
  async function request(id, method, params) {
    const response = await fetch('https://dinggao.design/api/mcp', {
      method: 'POST', signal: AbortSignal.timeout(30000),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) })
    });
    console.log(`${method}: HTTP ${response.status}`);
    if (!response.ok) throw new Error(`${method}: HTTP ${response.status} ${response.statusText}`);
    const body = await response.text();
    const messages = response.headers.get('content-type')?.includes('text/event-stream')
      ? body.split(/\r?\n\r?\n/).map(block => block.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')).filter(Boolean).map(line => JSON.parse(line))
      : [JSON.parse(body)];
    const message = messages.find(m => m.id === id);
    if (!message || message.error || !message.result) throw new Error(`${method}: JSON-RPC failure ${JSON.stringify(message?.error || message)}`);
    return message.result;
  }
  const init = await request(1, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'ai-design-readonly-probe', version: '1.0.0' } });
  console.log(`Server: ${init.serverInfo?.name} ${init.serverInfo?.version}; protocol ${init.protocolVersion}`);
  const result = await request(2, 'tools/list');
  if (!Array.isArray(result.tools)) throw new Error('tools/list: missing tools array');
  for (const tool of result.tools) console.log(`- ${tool.name}`);
  console.log('This stateless endpoint currently needs no session header; this probe does not install MCP configuration.');
} catch (error) {
  console.error(`${error.name}: ${error.message}${error.cause ? `; cause: ${error.cause.code || error.cause.message}` : ''}`);
  process.exitCode = 1;
}
