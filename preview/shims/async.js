// One person per tab, so nobody has to be carried along.
export class AsyncLocalStorage { getStore() { return undefined; } run(_, fn) { return fn(); } }
export default { AsyncLocalStorage };
