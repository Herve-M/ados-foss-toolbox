import path from 'path';
import * as mtr from 'azure-pipelines-task-lib/mock-toolrunner';
import * as ma from 'azure-pipelines-task-lib/mock-answer';
import * as tmrm from 'azure-pipelines-task-lib/mock-run';

const taskPath = path.join(__dirname, '..', 'oasdiffcli.js');
const tmr: tmrm.TaskMockRunner = new tmrm.TaskMockRunner(taskPath);

tmr.setInput('command', 'diff');
tmr.setInput('baseSpecPath', '/tmp/base-spec.yaml');
tmr.setInput('revisionSpecPath', '/tmp/revision-spec.yaml');
tmr.setInput('outputFormat', 'yaml');

tmr.registerMock('azure-pipelines-task-lib/toolrunner', mtr);

tmr.registerMock('os', {
  platform: () => 'linux',
  arch: () => 'x64',
});

const a: ma.TaskLibAnswers = {
    "which": { 
        "oasdiff": "/usr/bin/oasdiff"
    },
    "checkPath": { 
        "/usr/bin/oasdiff": true
    },
    "exec": {
        "/usr/bin/oasdiff --version": {
            "code": 0,
            "stdout": "oasdiff 1.10.0",
            "stderr": ""
        },
        "/usr/bin/oasdiff diff /tmp/base-spec.yaml /tmp/revision-spec.yaml --format yaml": {
            "code": 0,
            "stdout": "changes:\n  - path: /pets\n    method: GET\n    change: ADDED",
            "stderr": ""
        }
    }
} as ma.TaskLibAnswers;
tmr.setAnswers(a);

tmr.run();
