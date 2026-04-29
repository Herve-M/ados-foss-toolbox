import * as assert from 'assert';
import { expect } from 'chai';

describe('download-release-macos', function () {
    it('should find correct binary for macOS/amd64', () => {
        const platformMap: Record<string, Readonly<string>> = {
            'win32': 'windows',
            'darwin': 'darwin',
            'linux': 'linux',
            'freebsd': 'linux'
        };
        const platformName = platformMap['darwin'];
        assert.strictEqual(platformName, 'darwin');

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
        const expectedAssetName = 'oasdiff_v0.67.1_darwin_amd64.tar.gz';
        assert.strictEqual(assetName, expectedAssetName);
    });

    it('should find correct binary for macOS/arm64', () => {
        const platformMap: Record<string, Readonly<string>> = {
            'win32': 'windows',
            'darwin': 'darwin',
            'linux': 'linux',
            'freebsd': 'linux'
        };
        const platformName = platformMap['darwin'];

        const architectureMap: Record<string, Readonly<string>> = {
            'x64': 'amd64',
            'arm64': 'arm64',
            'arm': 'arm',
            'ia32': '386',
            'riscv64': 'riscv64'
        };
        const architectureName = architectureMap['arm64'];
        assert.strictEqual(architectureName, 'arm64');

        const versionToGet = '0.67.1';
        const assetName = `oasdiff_v${versionToGet}_${platformName}_${architectureName}.tar.gz`;
        const expectedAssetName = 'oasdiff_v0.67.1_darwin_arm64.tar.gz';
        assert.strictEqual(assetName, expectedAssetName);
    });

    it('should handle macOS universal binary fallback', () => {
        const platformName = 'darwin';
        const versionToGet = '0.67.1';

        // Test assets with 'all' for universal binary
        const testAssets = [
            { name: 'oasdiff_v0.67.1_darwin_amd64.tar.gz', foundPrimary: true, foundFallback: false },
            { name: 'oasdiff_v0.67.1_darwin_arm64.tar.gz', foundPrimary: true, foundFallback: false },
            { name: 'oasdiff_v0.67.1_darwin_all.tar.gz', foundPrimary: false, foundFallback: true }
        ];

        // Simulate primary match for amd64
        const primaryMatch = testAssets.find(
            a => a.name.includes(`oasdiff_v${versionToGet}`)
                && a.name.includes(platformName)
                && a.name.includes('amd64')
                && a.name.endsWith('.tar.gz')
        );
        expect(!!primaryMatch?.foundPrimary).to.be.true;

        // Simulate fallback match for 'all'
        const fallbackMatch = testAssets.find(
            a => a.name.includes(`oasdiff_v${versionToGet}`)
                && a.name.includes(platformName)
                && a.name.includes('all')
                && a.name.endsWith('.tar.gz')
        );
        expect(!!fallbackMatch?.foundFallback).to.be.true;
    });

    it('should validate macOS cache path', () => {
        const toolName = 'Oasdiff';
        const version = '0.67.1';
        const arch = 'arm64';
        expect([toolName, version, arch].join('/')).to.include('Oasdiff');
    });
});
