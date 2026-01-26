import * as assert from 'assert';
import * as path from 'path';
// import * as ttm from 'azure-pipelines-task-lib/mock-test';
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
        // assert.strictEqual(toolLib.cleanVersion("v1.x"), "1.x"); // toolLib.cleanVersion does not handle ranged versions due to semver limitations, see below
    });

    it('clean should clean version strings correctly', () => {
        assert.strictEqual(semver.clean("v1.2.3"), "1.2.3");
        assert.strictEqual(semver.clean("1.2.3"), "1.2.3");
        // assert.strictEqual(semver.clean("v1.x"), "1.x"); // semver.clean does not handle ranged versions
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
        assert.strictEqual(isRangedVersion('1.x'), true);
        assert.strictEqual(isRangedVersion('1.X'), true);
        assert.strictEqual(isRangedVersion('1.*'), true);
        assert.strictEqual(isRangedVersion('v1.X'), true);
        assert.strictEqual(isRangedVersion('1.2.3'), false);
    });

    it('cleanRangedVersion should normalize ranged versions', () => {
        assert.strictEqual(cleanRangedVersion(' v1.X '), '1.x');
        assert.strictEqual(cleanRangedVersion('v1.x '), '1.x');
        assert.strictEqual(cleanRangedVersion('1.*'), '1.*');
        assert.strictEqual(cleanRangedVersion('V2.x'), '2.x');
    });

    it('cleanVersion should use toolLib for explicit versions and fallback for ranges', () => {
        assert.strictEqual(cleanVersion('v1.2.3'), '1.2.3');
        assert.strictEqual(cleanVersion('1.2.3'), '1.2.3');
        assert.strictEqual(cleanVersion('v1.x'), '1.x');
    });
});

//NOTES: see how to handle those error: 
// ##vso[task.issue type=error;source=TaskInternal;]Unhandled: require() of ES Module /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/node_modules/@octokit/rest/dist-src/index.js from /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js not supported.%0AInstead change the require of index.js in /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js to a dynamic import() which is available in all CommonJS modules.
// ##vso[task.complete result=Failed;]Unhandled: require() of ES Module /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/node_modules/@octokit/rest/dist-src/index.js from /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js not supported.%0AInstead change the require of index.js in /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js to a dynamic import() which is available in all CommonJS modules.
// ##vso[task.issue type=error;source=TaskInternal;]Error [ERR_REQUIRE_ESM]: require() of ES Module /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/node_modules/@octokit/rest/dist-src/index.js from /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js not supported.%0AInstead change the require of index.js in /workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js to a dynamic import() which is available in all CommonJS modules.%0A    at Function._hookedLoader [as _load] (/workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/node_modules/azure-pipelines-task-lib/lib-mocker.js:43:12)%0A    at Object.<anonymous> (/workspace/feat-taskfile-use/src/TaskFileExt/UseTaskFile/V0/usetaskfile.js:42:16)

// describe('usetaskfile', function () {
//     this.timeout(2500);

//     const cachePath = path.join(process.cwd(), 'tests', 'CACHE');
//     const tempPath = path.join(process.cwd(), 'tests', 'TEMP');

//     before(() => {
//         tl.mkdirP(cachePath);
//         tl.mkdirP(tempPath);
//     });

//     after(() => {
//         // tl.rmRF(cachePath);
//         // tl.rmRF(tempPath);
//     });

//     context('run function', function() {
//         it('should use tool from cache when CheckLatest=false and version exists', async function() {
//             const tp = path.join(__dirname, 'cache_hit.js');
//             const tptask = path.join(__dirname, '..', 'task.json');

//             // tool-lib
//             process.env['AGENT_TOOLSDIRECTORY'] = cachePath;
//             process.env['AGENT_TEMPDIRECTORY'] = tempPath;

//             // task-lib, used as input requirements
//             process.env['SYSTEM_DEBUG'] = 'True';
//             process.env['SYSTEM_COLLECTIONURI'] = 'https://dev.azure.com/testorg/';
//             process.env['SYSTEM_TEAMPROJECTID'] = '491df45a-5e50-48e3-9d87-b1f51d5186ee';
//             process.env['BUILD_REPOSITORY_ID'] = 'c696b69a-95d1-4e28-9219-92ce0ec51f0b';

//             const tr: ttm.MockTestRunner = new ttm.MockTestRunner(tp, tptask);
//             await tr.runAsync();

//             assert.equal(tr.succeeded, true, 'should have succeeded with cached tool');
//         });
//     });    
// });