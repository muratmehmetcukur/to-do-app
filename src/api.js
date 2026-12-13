export async function request(method = 'GET', id, body, signal) {
  const response = await fetch('/api/tasks' + (id == null ? '' : '/' + id), {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body == null ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  if (response.status !== 204) return response.json()
}
