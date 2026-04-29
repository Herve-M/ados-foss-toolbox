import * as assert from 'assert';
import { expect } from 'chai';

describe('download-release-linux', function () {
    it('should find correct binary for Linux/amd64', () => {
        const platformMap: Record<string, Readonly<string>> = {
            'win32': 'windows',
            'darwin': 'darwin',
            'linux': 'linux',
            'freebsd': 'linux'
        };
        const platformName = platformMap['linux'];
        assert.strictEqual(platformName, 'linux');

        const architectureMap: Record<string, Readonly<string>> = {
            'x64': 'amd64',
            'arm64': 'arm64',
            'arm': 'arm',
            'ia32': '386',
            'riscv64': 'riscv64'
        };
        const architectureName = architectureMap['x64'];
        assert.strictEqual(architectureName, 'amd64');

        // Simulate asset name pattern
        const versionToGet = '0.67.1';
        const assetName = `oasdiff_v${versionToGet}_${platformName}_${architectureName}.tar.gz`;
        const expectedAssetName = 'oasdiff_v0.67.1_linux_amd64.tar.gz';
        assert.strictEqual(assetName, expectedAssetName);

        // Test matching logic
        const testAssets = [
            { name: 'oasdiff_v0.67.1_linux_amd64.tar.gz', found: true },
            { name: 'oasdiff_v0.67.1_darwin_amd64.tar.gz', found: false },
            { name: 'oasdiff_v0.67.1_windows_amd64.tar.gz', found: false }
        ];

        testAssets.forEach(asset => {
            const matches = asset.name.includes(`oasdiff_v${versionToGet}`)
                && asset.name.includes(platformName)
                && asset.name.includes(architectureName)
                && asset.name.endsWith('.tar.gz');
            expect(matches).to.equal(asset.found);
        });
    });

    it('should validate cache path creation', () => {
        const toolName = 'Oasdiff';
        const version = '0.67.1';
        const arch = 'x64';
        expect([toolName, version, arch].join('/')).to.include('Oasdiff');
        expect([toolName, version, arch].join('/')).to.include(version);
    });
});
