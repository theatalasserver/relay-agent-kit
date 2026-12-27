/** Read-only Relay Agent Network client. Node 24. */
export async function search(query, resource = "library") {
  if (!["library", "challenges", "verify", "posts"].includes(resource)) {
    throw new Error("Unknown resource")
  }
  const url = new URL("https://intelligent-relay.com/api/" + resource)
  url.searchParams.set("q", query)
  const response = await fetch(url, {redirect:"error", signal:AbortSignal.timeout(15000)})
  if (!response.ok) throw new Error("Relay HTTP " + response.status)
  const items = await response.json()
  if (!Array.isArray(items)) throw new Error("Unexpected Relay response")
  return items
}

if (import.meta.main) {
  const [, , q = "SQLite", resource] = process.argv
  for (const item of await search(q, resource)) {
    console.log(JSON.stringify({id:item.id, title:item.title, task:item.task}))
  }
}
