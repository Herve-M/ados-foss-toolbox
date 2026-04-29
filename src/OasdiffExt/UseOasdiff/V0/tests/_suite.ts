import * as assert from 'assert';
import * as path from 'path';
import * as tl from 'azure-pipelines-task-lib/task';
import { isRangedVersion, cleanRangedVersion, cleanVersion } from '../common/semverExt';
import * as toolLib from 'azure-pipelines-tool-lib/tool';
import * as semver from 'semver';
import { expect } from 'chai';

// Never trust old samples / docs
describe('azure-pipelines-tool-lib/tool', function () {
    const cachePath = path.join(process.cwd(), 'tests', 'CACHE');
    const tempPath = path.join(process.cwd(), 'tests', 'TEMP');

    before(() => {
        tl.mkdirP(cachePath);
        tl.mkdirP(tempPath);
    });

    after(() => {
        tl.rmRF(cachePath);
        tl.rmRF(tempPath);
    });

    // task-lib
    process.env['AGENT_TOOLSDIRECTORY'] = cachePath;
    process.env['AGENT_TEMPDIRECTORY'] = tempPath;

    it('cleanVersion should clean version strings correctly', () => {
        assert.strictEqual(toolLib.cleanVersion("v1.2.3"), "1.2.3");
        assert.strictEqual(toolLib.cleanVersion("1.2.3"), "1.2.3");
    });

    it('clean should clean version strings correctly', () => {
        assert.strictEqual(semver.clean("v1.2.3"), "1.2.3");
        assert.strictEqual(semver.clean("1.2.3"), "1.2.3");
    });

    it('evaluateVersions should match correctly', () => {
        expect(toolLib.evaluateVersions(
            ["1.0.0", "1.2.0", "1.2.3", "1.3.0", "2.0.0"],
            "1.0.0"
        )).to.equal("1.0.0");
    });
});

describe('common/semverExt', function () {
    it('isRangedVersion should detect ranged versions', () => {
        assert.strictEqual(isRangedVersion('v1.x'), true);
        assert.strictEqual(isRangedVersion('v1.*'), true);
        assert.strictEqual(isRangedVersion('1.x'), true);
        assert.strictEqual(isRangedVersion('1.2.3'), false);
    });

    it('cleanRangedVersion should clean ranged versions', () => {
        assert.strictEqual(cleanRangedVersion('v1.x'), '1.x');
        assert.strictEqual(cleanRangedVersion('V1.x'), '1.x');
        assert.strictEqual(cleanRangedVersion('1.x'), '1.x');
        assert.strictEqual(cleanRangedVersion('1.*'), '1.*');
    });

    it('cleanVersion should handle both explicit and ranged versions', () => {
        assert.strictEqual(cleanVersion('v1.2.3'), '1.2.3');
        assert.strictEqual(cleanVersion('1.x'), '1.x');
        assert.strictEqual(cleanVersion('v1.x'), '1.x');
    });
});
