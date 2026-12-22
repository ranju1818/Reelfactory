// Stands in for parts of Node and for tools a browser does not have. The preview refuses those actions before they get here.
const f = new Proxy(function () {}, { get: (_, k) => (k === 'then' || k === '__esModule' ? undefined : k === Symbol.toPrimitive ? () => '' : f), getPrototypeOf: () => f, apply: () => f, construct: () => f }); module.exports = f;
