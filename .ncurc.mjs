const noMajorUpdates = new Set([
  '@types/node',
  'typescript',
  'vitest',
])

export default {
  target: name => noMajorUpdates.has(name) ? 'minor' : 'latest',
}
