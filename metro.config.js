const path = require('path');

module.exports = {
    resolver: {
        blockList: [
            // Exclude stale Claude Code worktrees from bundling
            new RegExp(path.resolve(__dirname, '.claude').replace(/\\/g, '\\\\') + '/.*'),
        ],
    },
    transformer: {
        getTransformOptions: async () => ({
            transform: {
                experimentalImportSupport: false,
                inlineRequires: true,
            },
        }),
    },
};
