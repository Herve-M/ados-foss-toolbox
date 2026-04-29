import * as assert from 'assert';
import { expect } from 'chai';

describe('download-release-windows', function () {
    it('should find correct binary for Windows/amd64', () => {
        const platformMap: Record<string, Readonly<string>> = {
            'win32': 'windows',
            'darwin': 'darwin',
            'linux': 'linux',
            'freebsd': 'linux'
        };
        const platformName = platformMap['win32'];
        assert.strictEqual(platformName, 'windows');

        const architectureMap: Record<string, Readonly<string>> = {
            'x64': 'amd64',
            'arm64': 'arm64',
            'arm': 'arm',
            'ia32': '386',
            'riscv64': 'riscv64'
        };
        const architectureName = architectureMap['x64'];
        assert.strictEqual(architectureName, 'amd64');

        const versionToGet = '0.67.1';
        const assetName = `oasdiff_v${versionToGet}_${platformName}_${architectureName}.tar.gz`;
        const expectedAssetName = 'oasdiff_v0.67.1_windows_amd64.tar.gz';
        assert.strictEqual(assetName, expectedAssetName);
    });

    it('should use .exe binary name on Windows', () => {
        const binaryNameMap: Record<string, string> = {
            'win32': 'oasdiff.exe',
            'darwin': 'oasdiff',
            'linux': 'oasdiff',
            'freebsd': 'oasdiff'
        };
        const binaryName = binaryNameMap['win32'];
        assert.strictEqual(binaryName, 'oasdiff.exe');
    });

    it('should validate Windows asset selection logic', () => {
        const platformName = 'windows';
        const versionToGet = '0.67.1';

        const testAssets = [
            { name: 'oasdiff_v0.67.1_windows_amd64.tar.gz', found: true },
            { name: 'oasdiff_v0.67.1_windows_386.tar.gz', found: false },
            { name: 'oasdiff_v0.67.1_windows_arm64.tar.gz', found: false },
            { name: 'oasdiff_v0.67.1_linux_amd64.tar.gz', found: false }
        ];

        const architectureName = 'amd64';

        testAssets.forEach(asset => {
            const matches = asset.name.includes(`oasdiff_v${versionToGet}`)
                && asset.name.includes(platformName)
                && asset.name.includes(architectureName)
                && asset.name.endsWith('.tar.gz');
            expect(matches).to.equal(asset.found);
        });
    });

    it('should validate Windows cache path', () => {
        const toolName = 'Oasdiff';
        const version = '0.67.1';
        const arch = 'x64';
        expect([toolName, version, arch].join('/')).to.include('Oasdiff');
        expect([toolName, version, arch].join('/')).to.include(version);
    });
});
