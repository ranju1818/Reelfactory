export const process = { env: { RF_HOME: '/projects', RF_BRAIN: 'none' }, pid: 1, cwd: () => '/', platform: 'browser', versions: { node: '22.0.0' }, on() {}, exit() {} };
export const Buffer = { isBuffer: () => false, from: (x) => x, concat: (x) => x.join('') };
