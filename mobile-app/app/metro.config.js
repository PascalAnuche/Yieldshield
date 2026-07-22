const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '..');
const sharedRoot = path.resolve(workspaceRoot, 'shared');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Build a static map of @shared/* → shared/<subdir> so Metro resolves the
// workspace alias without relying on Babel or a broken node_modules symlink.
const sharedAliases = { '@shared': sharedRoot };
fs.readdirSync(sharedRoot).forEach((entry) => {
  const full = path.resolve(sharedRoot, entry);
  if (fs.statSync(full).isDirectory()) {
    sharedAliases[`@shared/${entry}`] = full;
  }
});
config.resolver.extraNodeModules = sharedAliases;

module.exports = config;
