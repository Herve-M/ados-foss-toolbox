import * as assert from 'assert';
import * as path from 'path';
import * as ttm from 'azure-pipelines-task-lib/mock-test';

describe('TaskFile suite', function () {
    this.timeout(2500);
    before(() => {
    });

    after(() => {
    });

    context('basic run', function() {
        it('should succeed with basic inputs, with debug, for linux', async function() {
            const tp = path.join(__dirname, 'succeed-run-linux.js');
            const tptask = path.join(__dirname, '..', 'task.json');
    
            process.env['SYSTEM_DEBUG'] = 'true';
            process.env['SYSTEM_COLLECTIONURI'] = 'https://dev.azure.com/fakeorg/';
            process.env['SYSTEM_TEAMPROJECTID'] = '491df45a-5e50-48e3-9d87-b1f51d5186ee';
            process.env['BUILD_REPOSITORY_ID'] = 'c696b69a-95d1-4e28-9219-92ce0ec51f0b';
            process.env['BUILD_REPOSITORY_LOCALPATH'] = '/home/agent/work/1/s';

            const tr: ttm.MockTestRunner = new ttm.MockTestRunner(tp, tptask);
            await tr.runAsync();
    
            assert.equal(tr.succeeded, true, 'should have succeeded');
        });
        

        it('should succeed with basic inputs, with debug, for windows', async function() {
            const tp = path.join(__dirname, 'succeed-run-windows.js');
            const tptask = path.join(__dirname, '..', 'task.json');
    
            process.env['SYSTEM_DEBUG'] = 'true';
            process.env['SYSTEM_COLLECTIONURI'] = 'https://dev.azure.com/fakeorg/';
            process.env['SYSTEM_TEAMPROJECTID'] = '491df45a-5e50-48e3-9d87-b1f51d5186ee';
            process.env['BUILD_REPOSITORY_ID'] = 'c696b69a-95d1-4e28-9219-92ce0ec51f0b';
            process.env['BUILD_REPOSITORY_LOCALPATH'] = 'c:/agent_work/1/s';

            const tr: ttm.MockTestRunner = new ttm.MockTestRunner(tp, tptask);
            await tr.runAsync();
    
            assert.equal(tr.succeeded, true, 'should have succeeded');
        });

        it('should succeed with basic inputs, with debug, for macos', async function() {
            const tp = path.join(__dirname, 'succeed-run-macos.js');
            const tptask = path.join(__dirname, '..', 'task.json');
    
            process.env['SYSTEM_DEBUG'] = 'true';
            process.env['SYSTEM_COLLECTIONURI'] = 'https://dev.azure.com/fakeorg/';
            process.env['SYSTEM_TEAMPROJECTID'] = '491df45a-5e50-48e3-9d87-b1f51d5186ee';
            process.env['BUILD_REPOSITORY_ID'] = 'c696b69a-95d1-4e28-9219-92ce0ec51f0b';
            process.env['BUILD_REPOSITORY_LOCALPATH'] = '/Users/agent/work/1/s';

            const tr: ttm.MockTestRunner = new ttm.MockTestRunner(tp, tptask);
            await tr.runAsync();
    
            assert.equal(tr.succeeded, true, 'should have succeeded');
        });
    });
});