const phases = {
  'test:e2e': 'P10',
  'db:migrate': 'P02',
  'db:seed': 'P02',
};

const task = process.argv[2];
if (!Object.hasOwn(phases, task)) {
  throw new Error('Unknown deferred command.');
}

process.stdout.write(`${task} becomes available in ${phases[task]}.\n`);
