// Live counter: every running app posts a random id every 2 minutes. Ids are kept in memory for 5 minutes, nothing is stored.
export class Counter {
  seen = new Map();
  async fetch(request) {
    if (request.method === 'POST') {
      const id = await request.text();
      if (/^[0-9a-f-]{36}$/.test(id) && this.seen.size < 100000) this.seen.set(id, Date.now());
    }
    for (const [id, at] of this.seen) if (Date.now() - at > 5 * 60000) this.seen.delete(id);
    return Response.json({ online: this.seen.size });
  }
}
export default { fetch: (request, env) => env.COUNTER.get(env.COUNTER.idFromName('all')).fetch(request) };
